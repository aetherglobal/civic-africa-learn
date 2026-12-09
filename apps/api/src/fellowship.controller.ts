import {
  BadRequestException,
  Body,
  Controller,
  type OnApplicationBootstrap,
  ForbiddenException,
  HttpCode,
  Logger,
  NotFoundException,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { Throttle } from '@nestjs/throttler';
import { and, eq, lt, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { z } from 'zod/v4';
import { isAdmin, SignedIn } from './auth.js';
import { fellowshipApplications, type User } from './db/schema.js';
import { sendEmail, teamInbox, webUrl } from './email.js';

// Keep in sync with STATUSES in apps/web/src/views/AdminFellowship.jsx.
const STATUSES = ['new', 'reviewing', 'shortlisted', 'declined'] as const;

const Application = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.email().max(254),
  country: z.string().trim().min(1).max(80),
  organisation: z.string().trim().max(200).optional(),
  motivation: z.string().trim().min(1).max(5000),
  website: z.string().max(0).optional(), // honeypot: real people leave it empty
});

/** Public fellowship applications. Admins read them through the entity API (FellowshipApplication). */
@Controller('fellowship/applications')
export class FellowshipController implements OnApplicationBootstrap {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  /** Declined applicants never agreed to our terms, so their data goes 12 months after the decision (see Legal.jsx). */
  onApplicationBootstrap() {
    const t = fellowshipApplications;
    const purge = () =>
      this.db
        .delete(t)
        .where(and(eq(t.status, 'declined'), lt(t.updated_date, sql`now() - interval '12 months'`)))
        .catch((e) => new Logger('Retention').warn(`Purge failed: ${e}`));
    void purge();
    setInterval(purge, 24 * 60 * 60 * 1000).unref();
  }

  @Post()
  @Throttle({ default: { limit: 5, ttl: 60 * 60 * 1000 } })
  @HttpCode(204)
  async apply(@Body() body: unknown) {
    const parsed = Application.safeParse(body);
    if (!parsed.success) throw new BadRequestException('Please check the form and try again.');
    const { name, email, country, organisation, motivation } = parsed.data;
    await this.db
      .insert(fellowshipApplications)
      .values({ name, email, country, organisation: organisation || null, motivation });
    void sendEmail({
      to: teamInbox(),
      replyTo: email,
      subject: `Fellowship application from ${name} (${country})`,
      text: `${motivation}\n\n---\nName: ${name}\nEmail: ${email}\nCountry: ${country}\nOrganisation: ${organisation || '—'}\n\nReview it: ${webUrl('/admin/fellowship')}`,
    });
  }

  @Patch(':id')
  async setStatus(@SignedIn() user: User, @Param('id') id: string, @Body('status') status: unknown) {
    if (!isAdmin(user)) throw new ForbiddenException('Stewards only');
    const parsed = z.enum(STATUSES).safeParse(status);
    if (!parsed.success) throw new BadRequestException('Unknown status');
    const [saved] = await this.db
      .update(fellowshipApplications)
      .set({ status: parsed.data })
      .where(eq(fellowshipApplications.id, id))
      .returning();
    if (!saved) throw new NotFoundException();
    return saved;
  }
}
