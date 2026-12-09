import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  NotFoundException,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { asc, desc, eq, getTableColumns, inArray, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { z } from 'zod/v4';
import { isAdmin, SignedIn } from './auth.js';
import * as s from './db/schema.js';
import type { User } from './db/schema.js';

const text = z.string().nullish();
const passMark = 'Pass mark must be 0–100';
// The columns an admin may set; unknown keys are dropped and absent ones left untouched.
const CourseIn = z
  .object({
    title: z.string().trim().min(1, 'Course title is required'),
    pillar: z.string().trim().min(1, 'Pillar is required'),
    code: text,
    summary: text,
    objective: text,
    cover_image: text,
    language: z.string().optional(),
    status: z
      .enum(['draft', 'pending_review', 'published', 'rejected'], { error: 'Invalid status' })
      .optional(),
    review_feedback: text,
    is_starter: z.boolean().optional(),
    pass_mark: z.coerce
      .number({ error: passMark })
      .int(passMark)
      .min(0, passMark)
      .max(100, passMark)
      .optional(),
    scope: z.enum(['general', 'country_specific'], { error: 'Invalid scope' }).optional(),
    country: text,
  })
  .refine(
    (c) => c.scope !== 'country_specific' || c.country?.trim(),
    'Pick a country for a country-specific course',
  );

type LessonIn = {
  id?: string;
  title: string;
  video_url?: string;
  audio_url?: string;
  content?: string;
  duration_minutes?: number;
};
type ModuleIn = { id?: string; title: string; description?: string; lessons: LessonIn[] };
type CourseTree = { course: Record<string, unknown>; modules: ModuleIn[]; questions?: unknown[] };

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

/** Validates the editor payload and returns only the columns an admin may set. */
function parseTree(body: any): CourseTree {
  const parsed = CourseIn.safeParse(body?.course ?? {});
  if (!parsed.success) throw new BadRequestException(parsed.error.issues[0].message);
  const course: Record<string, unknown> = parsed.data;
  if (course.scope === 'general') course.country = null;

  if (!Array.isArray(body?.modules)) throw new BadRequestException('modules must be an array');
  const modules: ModuleIn[] = body.modules
    .filter((m: any) => str(m?.title))
    .map((m: any) => ({
      id: typeof m.id === 'string' ? m.id : undefined,
      title: str(m.title),
      description: str(m.description) || undefined,
      lessons: (Array.isArray(m.lessons) ? m.lessons : [])
        .filter((l: any) => str(l?.title))
        .map((l: any) => ({
          id: typeof l.id === 'string' ? l.id : undefined,
          title: str(l.title),
          video_url: str(l.video_url) || undefined,
          audio_url: str(l.audio_url) || undefined,
          content: typeof l.content === 'string' ? l.content : undefined,
          duration_minutes: Math.max(1, Math.round(Number(l.duration_minutes) || 8)),
        })),
    }));
  if (course.status === 'published' && !modules.some((m) => m.lessons.length))
    throw new BadRequestException('A published course needs at least one lesson');

  const questions = Array.isArray(body?.questions) ? body.questions : undefined;
  return { course, modules, questions };
}

@Controller('admin/courses')
export class AdminCoursesController {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  @Get()
  async list(@SignedIn() user: User) {
    this.assertAdmin(user);
    const c = s.courses;
    // Table-qualified by hand: Drizzle leaves columns unqualified in a single-table select,
    // which would make `course_id = id` compare the subquery's own columns.
    return this.db
      .select({
        ...getTableColumns(c),
        module_count: sql<number>`(select count(*)::int from ${s.modules} where ${s.modules}.course_id = ${c}.id)`,
        lesson_count: sql<number>`(select count(*)::int from ${s.lessons} where ${s.lessons}.course_id = ${c}.id)`,
        learner_count: sql<number>`(select count(*)::int from ${s.enrollments} where ${s.enrollments}.course_id = ${c}.id)`,
      })
      .from(c)
      .orderBy(desc(c.updated_date))
      .limit(500);
  }

  @Get(':id')
  async get(@SignedIn() user: User, @Param('id') id: string) {
    this.assertAdmin(user);
    const [course] = await this.db.select().from(s.courses).where(eq(s.courses.id, id));
    if (!course) throw new NotFoundException();
    const [modules, lessons, [quiz]] = await Promise.all([
      this.db.select().from(s.modules).where(eq(s.modules.course_id, id)).orderBy(asc(s.modules.order)),
      this.db.select().from(s.lessons).where(eq(s.lessons.course_id, id)).orderBy(asc(s.lessons.order)),
      this.db.select().from(s.quizzes).where(eq(s.quizzes.course_id, id)).limit(1),
    ]);
    return {
      course,
      modules: modules.map((m) => ({ ...m, lessons: lessons.filter((l) => l.module_id === m.id) })),
      questions: quiz?.questions ?? [],
    };
  }

  @Post()
  async create(@SignedIn() user: User, @Body() body: unknown) {
    this.assertAdmin(user);
    const tree = parseTree(body);
    const id = await this.db.transaction(async (tx) => {
      const [course] = await tx
        .insert(s.courses)
        .values({
          ...(tree.course as typeof s.courses.$inferInsert),
          created_by_id: user.id,
          created_by: user.email,
        })
        .returning({ id: s.courses.id });
      await this.saveChildren(tx, course.id, tree, user);
      return course.id;
    });
    return this.get(user, id);
  }

  @Put(':id')
  async update(@SignedIn() user: User, @Param('id') id: string, @Body() body: unknown) {
    this.assertAdmin(user);
    const tree = parseTree(body);
    await this.db.transaction(async (tx) => {
      const [course] = await tx
        .update(s.courses)
        .set(tree.course)
        .where(eq(s.courses.id, id))
        .returning({ id: s.courses.id });
      if (!course) throw new NotFoundException();
      await this.saveChildren(tx, id, tree, user);
    });
    return this.get(user, id);
  }

  @Delete(':id')
  async remove(@SignedIn() user: User, @Param('id') id: string) {
    this.assertAdmin(user);
    // Children cascade in the database. Certificates stay: they carry the course title and must keep verifying.
    const [course] = await this.db
      .delete(s.courses)
      .where(eq(s.courses.id, id))
      .returning({ id: s.courses.id });
    if (!course) throw new NotFoundException();
    return { ok: true };
  }

  /**
   * Upserts modules and lessons by id so existing lesson ids (and learners' progress) survive edits,
   * deletes the ones the editor dropped, and recomputes the course duration from its lessons.
   */
  private async saveChildren(tx: any, courseId: string, tree: CourseTree, user: User) {
    const [oldModules, oldLessons] = await Promise.all([
      tx.select({ id: s.modules.id }).from(s.modules).where(eq(s.modules.course_id, courseId)),
      tx.select({ id: s.lessons.id }).from(s.lessons).where(eq(s.lessons.course_id, courseId)),
    ]);
    const known = (rows: { id: string }[]) => new Set(rows.map((r) => r.id));
    const moduleIds = known(oldModules);
    const lessonIds = known(oldLessons);
    const keptModules = new Set<string>();
    const keptLessons = new Set<string>();
    let lessonOrder = 1;
    let minutes = 0;

    for (const [mi, m] of tree.modules.entries()) {
      const mData = { title: m.title, description: m.description ?? null, order: mi + 1 };
      let moduleId = m.id && moduleIds.has(m.id) ? m.id : undefined;
      if (moduleId) await tx.update(s.modules).set(mData).where(eq(s.modules.id, moduleId));
      else
        [{ id: moduleId }] = await tx
          .insert(s.modules)
          .values({ ...mData, course_id: courseId, created_by_id: user.id })
          .returning({ id: s.modules.id });
      keptModules.add(moduleId!);

      for (const l of m.lessons) {
        const lData = {
          title: l.title,
          video_url: l.video_url ?? null,
          audio_url: l.audio_url ?? null,
          content: l.content ?? null,
          duration_minutes: l.duration_minutes ?? 8,
          module_id: moduleId!,
          order: lessonOrder++,
        };
        minutes += lData.duration_minutes;
        if (l.id && lessonIds.has(l.id)) {
          await tx.update(s.lessons).set(lData).where(eq(s.lessons.id, l.id));
          keptLessons.add(l.id);
        } else {
          await tx.insert(s.lessons).values({ ...lData, course_id: courseId, created_by_id: user.id });
        }
      }
    }

    const dropped = (all: Set<string>, kept: Set<string>) => [...all].filter((id) => !kept.has(id));
    const goneLessons = dropped(lessonIds, keptLessons);
    const goneModules = dropped(moduleIds, keptModules);
    if (goneLessons.length) await tx.delete(s.lessons).where(inArray(s.lessons.id, goneLessons));
    if (goneModules.length) await tx.delete(s.modules).where(inArray(s.modules.id, goneModules));
    await tx.update(s.courses).set({ duration_minutes: minutes }).where(eq(s.courses.id, courseId));

    if (tree.questions) {
      const [quiz] = await tx
        .select({ id: s.quizzes.id })
        .from(s.quizzes)
        .where(eq(s.quizzes.course_id, courseId));
      if (quiz)
        await tx.update(s.quizzes).set({ questions: tree.questions }).where(eq(s.quizzes.id, quiz.id));
      else if (tree.questions.length)
        await tx.insert(s.quizzes).values({
          course_id: courseId,
          title: `${tree.course.title} Final Quiz`,
          questions: tree.questions,
          created_by_id: user.id,
        });
    }
  }

  private assertAdmin(user: User) {
    if (!isAdmin(user)) throw new ForbiddenException('Stewards only');
  }
}
