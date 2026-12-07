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
import { isAdmin, SignedIn } from './auth.js';
import { users, type User } from './db/schema.js';

@Controller()
export class UsersController {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  @Get('me')
  me(@SignedIn() user: User) {
    return user;
  }

  @Patch('me')
  async updateMe(@SignedIn() user: User, @Body() body: Partial<User>) {
    const { country, preferred_language, onboarded, full_name } = body ?? {};
    const data = Object.fromEntries(
      Object.entries({ country, preferred_language, onboarded, full_name }).filter(
        ([, v]) => v !== undefined,
      ),
    );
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
