import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  Logger,
  type OnApplicationBootstrap,
  Post,
} from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { Throttle } from '@nestjs/throttler';
import { lt, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { z } from 'zod/v4';
import { contactMessages } from './db/schema.js';
import { sendEmail, teamInbox } from './email.js';

const TOPICS = ['Taking courses', 'Creating a course', 'Partnering with us', 'Something else'] as const;
const ROLES = ['Learner', 'Educator or course creator', 'Organisation or NGO', 'Other'] as const;

const Message = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.email().max(254),
  topic: z.enum(TOPICS),
  role: z.enum(ROLES),
  message: z.string().trim().min(1).max(5000),
  website: z.string().max(0).optional(), // honeypot: real people leave it empty
});

@Controller('contact')
export class ContactController implements OnApplicationBootstrap {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  /** Messages are answered by email, so the stored copy goes after 12 months (see Legal.jsx). */
  onApplicationBootstrap() {
    const t = contactMessages;
    const purge = () =>
      this.db
        .delete(t)
        .where(lt(t.created_date, sql`now() - interval '12 months'`))
        .catch((e) => new Logger('Retention').warn(`Purge failed: ${e}`));
    void purge();
    setInterval(purge, 24 * 60 * 60 * 1000).unref();
  }

  @Post()
  @Throttle({ default: { limit: 5, ttl: 60 * 60 * 1000 } })
  @HttpCode(204)
  async create(@Body() body: unknown) {
    const parsed = Message.safeParse(body);
    if (!parsed.success) throw new BadRequestException('Please check the form and try again.');
    const { name, email, topic, role, message } = parsed.data;
    const data = { name, email, topic, role, message };
    await this.db.insert(contactMessages).values(data);
    // Don't make the sender wait on, or fail because of, the email provider.
    void sendEmail({
      to: teamInbox(),
      replyTo: email,
      subject: `New message from ${name}: ${topic}`,
      text: `${message}\n\n---\nName: ${name}\nEmail: ${email}\nTopic: ${topic}\nThey are: ${role}`,
    });
  }
}
