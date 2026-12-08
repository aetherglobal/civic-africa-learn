import { randomBytes, randomInt } from 'node:crypto';
import {
  BadGatewayException,
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  Post,
} from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, asc, eq, isNull, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { isAdmin, SignedIn } from './auth.js';
import { courseRead } from './entities.controller.js';
import { gradeOpenAnswers, type OpenResult } from './grade.js';
import * as s from './db/schema.js';
import type { User } from './db/schema.js';

type Question = {
  type?: 'multiple_choice' | 'open_ended';
  question: string;
  options?: string[];
  correct_index?: number;
  answer?: string;
  explanation?: string;
};

const QUESTIONS_PER_ATTEMPT = 5;
const fullAccess = (user: User) => isAdmin(user) || user.access_level === 'full';
const verificationCode = () =>
  `ACC-${randomBytes(6).toString('hex').toUpperCase().match(/.{4}/g)!.join('-')}`;

@Controller()
export class LearningController {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  @Post('courses/:id/enroll')
  @HttpCode(200)
  async enroll(@SignedIn() user: User, @Param('id') courseId: string) {
    await this.course(courseId, user);
    await this.db
      .insert(s.enrollments)
      .values({ course_id: courseId, created_by_id: user.id })
      .onConflictDoNothing();
    return this.enrollment(courseId, user);
  }

  @Post('lessons/:id/complete')
  @HttpCode(200)
  async completeLesson(@SignedIn() user: User, @Param('id') lessonId: string) {
    const [lesson] = await this.db.select().from(s.lessons).where(eq(s.lessons.id, lessonId));
    if (!lesson) throw new NotFoundException();
    await this.course(lesson.course_id, user);
    const enrollment = await this.enrollment(lesson.course_id, user);
    if (!enrollment) throw new ForbiddenException('Enroll in this course first');

    const order = await this.lessonIds(lesson.course_id);
    const done = new Set(enrollment.completed_lesson_ids);
    const idx = order.indexOf(lessonId);
    if (idx > 0 && !done.has(order[idx - 1]) && !done.has(lessonId)) {
      throw new ForbiddenException('Complete the previous lesson first');
    }
    done.add(lessonId);
    const [updated] = await this.db
      .update(s.enrollments)
      .set({
        completed_lesson_ids: [...done],
        last_lesson_id: lessonId,
        status: order.every((id) => done.has(id)) ? 'completed' : 'active',
      })
      .where(eq(s.enrollments.id, enrollment.id))
      .returning();
    return updated;
  }

  @Post('courses/:id/quiz/attempts')
  async startQuiz(@SignedIn() user: User, @Param('id') courseId: string) {
    if (!fullAccess(user)) throw new ForbiddenException('Quizzes are part of full access');
    const course = await this.course(courseId, user);
    const enrollment = await this.enrollment(courseId, user);
    const done = new Set(enrollment?.completed_lesson_ids);
    if (!enrollment || !(await this.lessonIds(courseId)).every((id) => done.has(id))) {
      throw new ForbiddenException('Finish all lessons to unlock the final quiz');
    }
    const quiz = await this.quiz(courseId);
    const pool = quiz.questions as Question[];
    if (!pool.length) throw new NotFoundException('This course has no quiz yet');

    const order = pool.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [order[i], order[j]] = [order[j], order[i]];
    }
    const question_indexes = order.slice(0, QUESTIONS_PER_ATTEMPT);
    const [attempt] = await this.db
      .insert(s.quizAttempts)
      .values({ course_id: courseId, quiz_id: quiz.id, question_indexes, created_by_id: user.id })
      .returning();

    return {
      id: attempt.id,
      title: quiz.title,
      pass_mark: course.pass_mark,
      pool_size: pool.length,
      questions: question_indexes.map((i) => ({
        type: pool[i].type ?? 'multiple_choice',
        question: pool[i].question,
        options: pool[i].type === 'open_ended' ? undefined : (pool[i].options ?? []),
      })),
    };
  }

  @Post('quiz-attempts/:id/submit')
  @HttpCode(200)
  async submitQuiz(@SignedIn() user: User, @Param('id') attemptId: string, @Body('answers') raw: unknown) {
    const [attempt] = await this.db
      .select()
      .from(s.quizAttempts)
      .where(and(eq(s.quizAttempts.id, attemptId), eq(s.quizAttempts.created_by_id, user.id)));
    if (!attempt) throw new NotFoundException();
    if (attempt.submitted_date) throw new ConflictException('This attempt was already submitted');

    const course = await this.course(attempt.course_id, user);
    const quiz = await this.quiz(attempt.course_id);
    const pool = quiz.questions as Question[];
    const questions = attempt.question_indexes.map((i) => pool[i]).filter(Boolean);
    const answers = Array.isArray(raw) ? raw : [];

    const open = questions.flatMap((q, i) =>
      q.type === 'open_ended' && q.answer
        ? [
            {
              i,
              item: {
                question: q.question,
                model_answer: q.answer,
                answer: String(answers[i] ?? '').slice(0, 4000),
              },
            },
          ]
        : [],
    );
    let graded: OpenResult[];
    try {
      graded = await gradeOpenAnswers(open.map((o) => o.item));
    } catch {
      throw new BadGatewayException('We could not grade your written answers. Please try submitting again.');
    }
    const openResults = new Map(open.map((o, k) => [o.i, graded[k]]));

    const breakdown = questions.map((q, i) => {
      if (q.type === 'open_ended') {
        const r = openResults.get(i);
        return {
          type: 'open_ended',
          question: q.question,
          given: String(answers[i] ?? ''),
          correct: !!r?.correct,
          feedback: r?.feedback ?? '',
          answer: q.answer ?? '',
          explanation: q.explanation,
        };
      }
      return {
        type: 'multiple_choice',
        question: q.question,
        given: answers[i],
        correct: answers[i] === q.correct_index,
        answer: q.options?.[q.correct_index ?? -1] ?? '',
        explanation: q.explanation,
      };
    });
    const total = breakdown.length;
    const correct = breakdown.filter((b) => b.correct).length;
    const score = total ? Math.round((correct / total) * 100) : 0;
    const passed = score >= course.pass_mark;

    const [saved] = await this.db
      .update(s.quizAttempts)
      .set({ score, correct, total, passed, breakdown, submitted_date: new Date() })
      .where(and(eq(s.quizAttempts.id, attempt.id), isNull(s.quizAttempts.submitted_date)))
      .returning();
    if (!saved) throw new ConflictException('This attempt was already submitted');

    let certificate_id: string | null = null;
    if (passed) {
      await this.db
        .insert(s.certificates)
        .values({
          course_id: course.id,
          course_title: course.title,
          learner_name: user.full_name || user.email,
          issued_on: new Date().toISOString().slice(0, 10),
          verification_code: verificationCode(),
          score,
          created_by_id: user.id,
        })
        .onConflictDoNothing({ target: [s.certificates.created_by_id, s.certificates.course_id] });
      const [cert] = await this.db
        .select({ id: s.certificates.id })
        .from(s.certificates)
        .where(and(eq(s.certificates.course_id, course.id), eq(s.certificates.created_by_id, user.id)));
      certificate_id = cert.id;
    }
    return {
      score,
      correct,
      total,
      passed,
      pass_mark: course.pass_mark,
      pool_size: pool.length,
      certificate_id,
      breakdown,
    };
  }

  @Post('courses/:id/rating')
  @HttpCode(200)
  async rate(
    @SignedIn() user: User,
    @Param('id') courseId: string,
    @Body() body: { rating?: unknown; review?: unknown },
  ) {
    const rating = Number(body?.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5)
      throw new BadRequestException('Rating must be a whole number from 1 to 5');
    const review = typeof body?.review === 'string' ? body.review.trim().slice(0, 2000) || null : null;
    await this.course(courseId, user);
    if (!(await this.enrollment(courseId, user))) throw new ForbiddenException('Enroll in this course first');

    const r = s.courseRatings;
    return this.db.transaction(async (tx) => {
      const [saved] = await tx
        .insert(r)
        .values({
          course_id: courseId,
          rating,
          review,
          learner_name: user.full_name || user.email.split('@')[0],
          created_by_id: user.id,
        })
        .onConflictDoUpdate({ target: [r.created_by_id, r.course_id], set: { rating, review } })
        .returning();
      await tx
        .update(s.courses)
        .set({
          rating_total: sql`(select coalesce(sum(${r.rating}), 0)::int from ${r} where ${r.course_id} = ${courseId})`,
          rating_count: sql`(select count(*)::int from ${r} where ${r.course_id} = ${courseId})`,
        })
        .where(eq(s.courses.id, courseId));
      return saved;
    });
  }

  @Get('courses/:id/rating')
  async myRating(@SignedIn() user: User, @Param('id') courseId: string) {
    const [row] = await this.db
      .select()
      .from(s.courseRatings)
      .where(and(eq(s.courseRatings.course_id, courseId), eq(s.courseRatings.created_by_id, user.id)));
    return row ?? null;
  }

  @Get('certificates/verify/:code')
  async verify(@Param('code') code: string) {
    const [cert] = await this.db
      .select({
        course_title: s.certificates.course_title,
        learner_name: s.certificates.learner_name,
        issued_on: s.certificates.issued_on,
        verification_code: s.certificates.verification_code,
      })
      .from(s.certificates)
      .where(eq(s.certificates.verification_code, code.trim().toUpperCase()));
    if (!cert) throw new NotFoundException('No certificate with that code');
    return cert;
  }

  private async course(id: string, user: User) {
    const [course] = await this.db
      .select()
      .from(s.courses)
      .where(and(eq(s.courses.id, id), courseRead(user)));
    if (!course) throw new NotFoundException('Course not found');
    return course;
  }

  private async enrollment(courseId: string, user: User) {
    const [row] = await this.db
      .select()
      .from(s.enrollments)
      .where(and(eq(s.enrollments.course_id, courseId), eq(s.enrollments.created_by_id, user.id)));
    return row ?? null;
  }

  private async lessonIds(courseId: string) {
    const rows = await this.db
      .select({ id: s.lessons.id })
      .from(s.lessons)
      .where(eq(s.lessons.course_id, courseId))
      .orderBy(asc(s.lessons.order), asc(s.lessons.created_date));
    return rows.map((r) => r.id);
  }

  private async quiz(courseId: string) {
    const [quiz] = await this.db.select().from(s.quizzes).where(eq(s.quizzes.course_id, courseId)).limit(1);
    if (!quiz) throw new NotFoundException('This course has no quiz yet');
    return quiz;
  }
}
