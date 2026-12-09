import { eq, inArray, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import type { PgColumn } from 'drizzle-orm/pg-core';
import * as s from './db/schema.js';

/** @public used by test/access.test.mjs via dist/, which knip cannot follow */
export const DELETED_POST = 'This post was removed when its author deleted their account.';

/**
 * Removes a member's personal data, as the privacy policy promises. Courses they wrote stay up without
 * an owner, and their discussion posts are blanked rather than deleted, so other people's replies survive.
 * Idempotent: the user.deleted webhook repeats what DELETE /api/me has already done.
 */
export async function purgeUser(db: NodePgDatabase, clerkId: string) {
  await db.transaction(async (tx) => {
    const [user] = await tx.select({ id: s.users.id }).from(s.users).where(eq(s.users.clerk_id, clerkId));
    if (!user) return;
    const mine = (t: { created_by_id: PgColumn }) => eq(t.created_by_id, user.id);

    const rated = await tx
      .delete(s.courseRatings)
      .where(mine(s.courseRatings))
      .returning({ id: s.courseRatings.course_id });
    if (rated.length) {
      const r = s.courseRatings;
      await tx
        .update(s.courses)
        .set({
          rating_total: sql`(select coalesce(sum(${r.rating}), 0)::int from ${r} where ${r.course_id} = ${s.courses.id})`,
          rating_count: sql`(select count(*)::int from ${r} where ${r.course_id} = ${s.courses.id})`,
        })
        .where(
          inArray(
            s.courses.id,
            rated.map((c) => c.id),
          ),
        );
    }
    for (const t of [s.enrollments, s.quizAttempts, s.certificates, s.postReports]) {
      await tx.delete(t).where(mine(t));
    }
    await tx
      .update(s.discussionPosts)
      .set({ author_name: 'Deleted account', body: DELETED_POST, created_by_id: null, edited_date: null })
      .where(mine(s.discussionPosts));
    await tx.update(s.courses).set({ created_by_id: null, created_by: null }).where(mine(s.courses));
    for (const t of [s.modules, s.lessons, s.quizzes]) {
      await tx.update(t).set({ created_by_id: null }).where(mine(t));
    }
    await tx.delete(s.users).where(eq(s.users.id, user.id));
  });
}
