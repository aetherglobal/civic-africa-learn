import { BadRequestException, Body, Controller, HttpCode, Logger, Post } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { Throttle } from '@nestjs/throttler';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { z } from 'zod/v4';
import { contactMessages } from './db/schema.js';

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

type Data = { name: string; email: string; topic: string; role: string; message: string };

const log = new Logger('Contact');

// Emails the team via Resend. Skipped (with a warning) when not configured; the message is saved either way.
async function notify(d: Data) {
  const env = process.env;
  const to = (env.CONTACT_EMAIL || env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim())
    .filter(Boolean);
  if (!env.RESEND_API_KEY || !to.length) {
    log.warn('RESEND_API_KEY or CONTACT_EMAIL not set; contact email not sent');
    return;
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.CONTACT_FROM || 'Africa Civic Commons <onboarding@resend.dev>',
      to,
      reply_to: [d.email],
      subject: `New message from ${d.name.replace(/\s+/g, ' ')}: ${d.topic}`,
      text: `${d.message}\n\n---\nName: ${d.name}\nEmail: ${d.email}\nTopic: ${d.topic}\nThey are: ${d.role}`,
    }),
  });
  if (!res.ok) log.error(`Resend failed (${res.status}): ${await res.text()}`);
}

@Controller('contact')
export class ContactController {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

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
    notify(data).catch((err) => log.error(err));
  }
}
