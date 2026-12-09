import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { Throttle } from '@nestjs/throttler';
import { and, asc, desc, eq, getTableColumns, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { isAdmin, SignedIn } from './auth.js';
import { courseRead } from './entities.controller.js';
import * as s from './db/schema.js';
import type { User } from './db/schema.js';
import { sendEmail, teamInbox, webUrl } from './email.js';

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/**
 * The private course discussion, its moderation, and the staff view of who is enrolled.
 * Moderators are admins and the course's author; everyone else must be enrolled and not blocked.
 */
@Controller()
export class DiscussionController {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  @Get('courses/:id/discussion')
  async list(@SignedIn() user: User, @Param('id') courseId: string) {
    const { moderator } = await this.access(courseId, user);
    const p = s.discussionPosts;
    const r = s.postReports;
    const posts = await this.db
      .select({
        ...getTableColumns(p),
        // Qualified by hand: Drizzle leaves columns unqualified in a single-table select.
        open_reports: moderator
          ? sql<number>`(select count(*)::int from ${r} where ${r}.post_id = ${p}.id and not ${r}.resolved)`
          : sql<number>`0`,
      })
      .from(p)
      .where(and(eq(p.course_id, courseId), moderator ? undefined : eq(p.hidden, false)))
      .orderBy(asc(p.created_date))
      .limit(2000);
    return { moderator, posts };
  }

  @Post('courses/:id/discussion')
  @Throttle({ default: { limit: 30, ttl: 60 * 60 * 1000 } })
  async post(
    @SignedIn() user: User,
    @Param('id') courseId: string,
    @Body() b: { body?: unknown; parent_id?: unknown },
  ) {
    const { moderator } = await this.access(courseId, user);
    const body = text(b?.body, 5000);
    if (!body) throw new BadRequestException('Write something first');

    let parent_id: string | null = null;
    if (typeof b?.parent_id === 'string') {
      const p = s.discussionPosts;
      const [parent] = await this.db
        .select()
        .from(p)
        .where(and(eq(p.id, b.parent_id), eq(p.course_id, courseId)));
      if (!parent || (parent.hidden && !moderator)) throw new NotFoundException('That post is gone');
      parent_id = parent.parent_id ?? parent.id;
    }
    const [saved] = await this.db
      .insert(s.discussionPosts)
      .values({
        course_id: courseId,
        parent_id,
        body,
        author_name: user.full_name || 'Learner',
        created_by_id: user.id,
      })
      .returning();
    return saved;
  }

  @Post('discussion/posts/:id/report')
  @Throttle({ default: { limit: 20, ttl: 60 * 60 * 1000 } })
  @HttpCode(204)
  async report(@SignedIn() user: User, @Param('id') postId: string, @Body('reason') reason: unknown) {
    const post = await this.findPost(postId);
    const { course } = await this.access(post.course_id, user);
    if (post.created_by_id === user.id) throw new BadRequestException('You can’t report your own post');
    const why = text(reason, 1000) || null;
    const [added] = await this.db
      .insert(s.postReports)
      .values({ post_id: post.id, course_id: post.course_id, reason: why, created_by_id: user.id })
      .onConflictDoNothing()
      .returning({ id: s.postReports.id });
    if (!added) return;

    // Alert the course author and the team. Fire and forget: the reporter shouldn't wait on email.
    const [author] = course.created_by_id
      ? await this.db
          .select({ email: s.users.email })
          .from(s.users)
          .where(eq(s.users.id, course.created_by_id))
      : [];
    void sendEmail({
      to: [...teamInbox(), author?.email ?? ''],
      subject: `Post reported in “${course.title}”`,
      text: `${user.full_name || 'A learner'} reported a post by ${post.author_name || 'a learner'}.\n\nReason: ${why ?? '(none given)'}\n\nPost:\n${post.body.slice(0, 1000)}\n\nReview it: ${webUrl('/moderation')}`,
    });
  }

  /** Open reports on the courses this user moderates (every course for admins), newest first, one row per post. */
  @Get('moderation/reports')
  async openReports(@SignedIn() user: User) {
    const r = s.postReports;
    const p = s.discussionPosts;
    const c = s.courses;
    const rows = await this.db
      .select({
        post_id: p.id,
        body: p.body,
        author_name: p.author_name,
        post_date: p.created_date,
        course_id: c.id,
        course_title: c.title,
        reason: r.reason,
        reported_date: r.created_date,
      })
      .from(r)
      .innerJoin(p, eq(p.id, r.post_id))
      .innerJoin(c, eq(c.id, r.course_id))
      .where(and(eq(r.resolved, false), isAdmin(user) ? undefined : eq(c.created_by_id, user.id)))
      .orderBy(desc(r.created_date))
      .limit(500);
    const byPost = new Map<string, any>();
    for (const { reason, reported_date, ...post } of rows) {
      const item = byPost.get(post.post_id) ?? { ...post, reported_date, reasons: [], count: 0 };
      item.count++;
      if (reason) item.reasons.push(reason);
      byPost.set(post.post_id, item);
    }
    return [...byPost.values()];
  }

  /** Authors edit their own text; moderators hide or restore. */
  @Patch('discussion/posts/:id')
  async update(
    @SignedIn() user: User,
    @Param('id') postId: string,
    @Body() b: { hidden?: unknown; body?: unknown },
  ) {
    const post = await this.findPost(postId);
    if (b?.body !== undefined) {
      await this.access(post.course_id, user);
      if (post.created_by_id !== user.id) throw new ForbiddenException('You can only edit your own posts');
      if (post.hidden) throw new ForbiddenException('A moderator has hidden this post');
      const body = text(b.body, 5000);
      if (!body) throw new BadRequestException('Write something first');
      const [saved] = await this.db
        .update(s.discussionPosts)
        .set({ body, edited_date: new Date() })
        .where(eq(s.discussionPosts.id, post.id))
        .returning();
      return saved;
    }
    return this.moderate(user, post, b?.hidden);
  }

  /** Authors and moderators can delete a post; its replies go with it. */
  @Delete('discussion/posts/:id')
  @HttpCode(204)
  async remove(@SignedIn() user: User, @Param('id') postId: string) {
    const post = await this.findPost(postId);
    const { moderator } = await this.access(post.course_id, user);
    if (post.created_by_id !== user.id && !moderator)
      throw new ForbiddenException('You can only delete your own posts');
    await this.db.delete(s.discussionPosts).where(eq(s.discussionPosts.id, post.id));
  }

  /** Hide or restore a post. Either way the moderator has looked at it, so its reports are closed. */
  private async moderate(user: User, post: typeof s.discussionPosts.$inferSelect, hidden: unknown) {
    if (typeof hidden !== 'boolean') throw new BadRequestException('hidden must be true or false');
    await this.assertModerator(post.course_id, user);
    return this.db.transaction(async (tx) => {
      await tx.update(s.postReports).set({ resolved: true }).where(eq(s.postReports.post_id, post.id));
      const [saved] = await tx
        .update(s.discussionPosts)
        .set({ hidden })
        .where(eq(s.discussionPosts.id, post.id))
        .returning();
      return { ...saved, open_reports: 0 };
    });
  }

  @Get('courses/:id/learners')
  async learners(@SignedIn() user: User, @Param('id') courseId: string) {
    const course = await this.assertModerator(courseId, user);
    const e = s.enrollments;
    const qa = s.quizAttempts;
    const c = s.certificates;
    const r = s.postReports;
    const [learners, lesson_count, open_reports] = await Promise.all([
      this.db
        .select({
          id: e.id,
          user_id: e.created_by_id,
          full_name: s.users.full_name,
          email: s.users.email,
          country: s.users.country,
          status: e.status,
          completed: sql<number>`cardinality(${e.completed_lesson_ids})`,
          enrolled_date: e.created_date,
          last_active: e.updated_date,
          discussion_blocked: e.discussion_blocked,
          best_score: sql<
            number | null
          >`(select max(${qa}.score) from ${qa} where ${qa}.course_id = ${e}.course_id and ${qa}.created_by_id = ${e}.created_by_id)`,
          certificate_id: sql<
            string | null
          >`(select ${c}.id from ${c} where ${c}.course_id = ${e}.course_id and ${c}.created_by_id = ${e}.created_by_id)`,
        })
        .from(e)
        .leftJoin(s.users, eq(s.users.id, e.created_by_id))
        .where(eq(e.course_id, courseId))
        .orderBy(desc(e.updated_date))
        .limit(2000),
      this.db.$count(s.lessons, eq(s.lessons.course_id, courseId)),
      this.db.$count(r, and(eq(r.course_id, courseId), eq(r.resolved, false))),
    ]);
    return { course: { id: course.id, title: course.title }, lesson_count, open_reports, learners };
  }

  /** Staff enrol someone who already has an account. Enrolling twice is a no-op. */
  @Post('courses/:id/learners')
  async enrollByEmail(@SignedIn() user: User, @Param('id') courseId: string, @Body('email') raw: unknown) {
    await this.assertModerator(courseId, user);
    const email = text(raw, 254).toLowerCase();
    if (!email.includes('@')) throw new BadRequestException('Enter an email address');
    const [learner] = await this.db
      .select({ id: s.users.id })
      .from(s.users)
      .where(sql`lower(${s.users.email}) = ${email}`);
    if (!learner)
      throw new NotFoundException('No account uses that email yet. Ask them to sign up, then add them.');
    const [added] = await this.db
      .insert(s.enrollments)
      .values({ course_id: courseId, created_by_id: learner.id })
      .onConflictDoNothing()
      .returning({ id: s.enrollments.id });
    return { added: !!added };
  }

  @Patch('courses/:id/learners/:enrollmentId')
  async setAccess(
    @SignedIn() user: User,
    @Param('id') courseId: string,
    @Param('enrollmentId') enrollmentId: string,
    @Body('discussion_blocked') blocked: unknown,
  ) {
    if (typeof blocked !== 'boolean')
      throw new BadRequestException('discussion_blocked must be true or false');
    await this.assertModerator(courseId, user);
    const [saved] = await this.db
      .update(s.enrollments)
      .set({ discussion_blocked: blocked })
      .where(and(eq(s.enrollments.id, enrollmentId), eq(s.enrollments.course_id, courseId)))
      .returning({ id: s.enrollments.id, discussion_blocked: s.enrollments.discussion_blocked });
    if (!saved) throw new NotFoundException();
    return saved;
  }

  /** Unenrol a learner. Their progress goes; an issued certificate stays valid. */
  @Delete('courses/:id/learners/:enrollmentId')
  @HttpCode(204)
  async unenroll(
    @SignedIn() user: User,
    @Param('id') courseId: string,
    @Param('enrollmentId') enrollmentId: string,
  ) {
    await this.assertModerator(courseId, user);
    const [gone] = await this.db
      .delete(s.enrollments)
      .where(and(eq(s.enrollments.id, enrollmentId), eq(s.enrollments.course_id, courseId)))
      .returning({ id: s.enrollments.id });
    if (!gone) throw new NotFoundException();
  }

  private async access(courseId: string, user: User) {
    const [course] = await this.db
      .select()
      .from(s.courses)
      .where(and(eq(s.courses.id, courseId), courseRead(user)));
    if (!course) throw new NotFoundException('Course not found');
    const moderator = isAdmin(user) || course.created_by_id === user.id;
    if (!moderator) {
      const [enrollment] = await this.db
        .select({ blocked: s.enrollments.discussion_blocked })
        .from(s.enrollments)
        .where(and(eq(s.enrollments.course_id, courseId), eq(s.enrollments.created_by_id, user.id)));
      if (!enrollment) throw new ForbiddenException('Enroll in this course to join its discussion');
      if (enrollment.blocked)
        throw new ForbiddenException('A moderator has removed you from this discussion');
    }
    return { course, moderator };
  }

  private async assertModerator(courseId: string, user: User) {
    const { course, moderator } = await this.access(courseId, user);
    if (!moderator) throw new ForbiddenException('Only moderators can do that');
    return course;
  }

  private async findPost(id: string) {
    const [post] = await this.db.select().from(s.discussionPosts).where(eq(s.discussionPosts.id, id));
    if (!post) throw new NotFoundException('That post is gone');
    return post;
  }
}
