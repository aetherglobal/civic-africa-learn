import { verifyWebhook } from '@clerk/backend/webhooks';
import {
  BadRequestException,
  Controller,
  HttpCode,
  Logger,
  Post,
  Req,
  type RawBodyRequest,
} from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { SkipThrottle } from '@nestjs/throttler';
import { eq } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { purgeUser } from './account.js';
import { users } from './db/schema.js';

const log = new Logger('ClerkWebhook');

/**
 * Clerk → our users table. Rows are still created lazily by AuthGuard, so this only handles changes:
 * a new primary email, and accounts deleted from the Clerk dashboard. Signed with CLERK_WEBHOOK_SIGNING_SECRET.
 */
@Controller('webhooks/clerk')
@SkipThrottle()
export class ClerkWebhookController {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  @Post()
  @HttpCode(200)
  async receive(@Req() req: RawBodyRequest<{ headers: Record<string, string | string[] | undefined> }>) {
    const headers = new Headers();
    for (const k of ['svix-id', 'svix-timestamp', 'svix-signature']) {
      const v = req.headers[k];
      if (typeof v === 'string') headers.set(k, v);
    }
    const evt = await verifyWebhook(
      new Request('http://localhost/api/webhooks/clerk', {
        method: 'POST',
        headers,
        body: req.rawBody?.toString(),
      }),
    ).catch((err: Error) => {
      log.warn(`Rejected webhook: ${err.message}`);
      throw new BadRequestException('Invalid webhook signature');
    });

    if (evt.type === 'user.updated') {
      const d = evt.data;
      const email = d.email_addresses.find((e) => e.id === d.primary_email_address_id)?.email_address;
      if (email) await this.db.update(users).set({ email }).where(eq(users.clerk_id, d.id));
    } else if (evt.type === 'user.deleted' && evt.data.id) {
      await purgeUser(this.db, evt.data.id);
      log.log(`Purged data for deleted Clerk user ${evt.data.id}`);
    }
    return { received: true };
  }
}
