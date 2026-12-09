import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  NotFoundException,
  Param,
  Patch,
} from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { desc, eq } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { z } from 'zod/v4';
import { isAdmin, SignedIn } from './auth.js';
import { users, type User } from './db/schema.js';

// ponytail: copies of the lists in apps/web/src/lib/civic.js; move to a shared package if they start drifting.
const COUNTRIES = [
  'Ghana',
  'Nigeria',
  'Kenya',
  'South Africa',
  'Senegal',
  "Côte d'Ivoire",
  'Tanzania',
  'Uganda',
  'Rwanda',
  'Ethiopia',
  'Egypt',
  'Morocco',
  'Other',
] as const;
const LANGUAGES = ['English', 'Twi', 'Ewe', 'Dagbani', 'Yoruba', 'Igbo', 'Hausa'] as const;
const PILLARS = [
  'critical_minerals',
  'public_finance',
  'subnational_governance',
  'climate_environment',
  'access_to_information',
] as const;

// Every field is optional so onboarding can save one answer per step.
const Profile = z.strictObject({
  full_name: z.string().trim().min(2).max(100).optional(),
  country: z.enum(COUNTRIES).optional(),
  preferred_language: z.enum(LANGUAGES).optional(),
  pillar: z.enum(PILLARS).nullable().optional(),
  onboarded: z.literal(true).optional(),
});

@Controller()
export class UsersController {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  @Get('me')
  me(@SignedIn() user: User) {
    return user;
  }

  @Patch('me')
  async updateMe(@SignedIn() user: User, @Body() body: unknown) {
    const parsed = Profile.safeParse(body ?? {});
    if (!parsed.success) throw new BadRequestException('Please check your profile details and try again.');
    const data = parsed.data;
    if (data.onboarded && !(data.full_name ?? user.full_name)) {
      throw new BadRequestException('Add your name to finish setting up.');
    }
    if (!Object.keys(data).length) return user;
    const [updated] = await this.db.update(users).set(data).where(eq(users.id, user.id)).returning();
    return updated;
  }

  @Get('users')
  list(@SignedIn() user: User) {
    if (!isAdmin(user)) throw new ForbiddenException();
    return this.db.select().from(users).orderBy(desc(users.created_date)).limit(200);
  }

  @Patch('users/:id')
  async setAccess(
    @SignedIn() user: User,
    @Param('id') id: string,
    @Body('access_level') access_level: string,
  ) {
    if (!isAdmin(user)) throw new ForbiddenException();
    if (!['basic', 'full'].includes(access_level)) throw new BadRequestException('invalid access_level');
    const [updated] = await this.db.update(users).set({ access_level }).where(eq(users.id, id)).returning();
    if (!updated) throw new NotFoundException();
    return updated;
  }
}
