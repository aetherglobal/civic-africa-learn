import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { DrizzleModule } from '@nestjs/drizzle';
import { StorageModule } from '@nestjs/storage';
import { drizzle } from 'drizzle-orm/node-postgres';
import { AdminCoursesController } from './admin-courses.controller.js';
import { AuthGuard } from './auth.js';
import { ContactController } from './contact.controller.js';
import { EntitiesController } from './entities.controller.js';
import { LearningController } from './learning.controller.js';
import { mediaDisk, UploadsController } from './uploads.controller.js';
import { UsersController } from './users.controller.js';

@Module({
  imports: [
    DrizzleModule.forRoot({ drizzle, connection: process.env.DATABASE_URL! }),
    StorageModule.forRootAsync({ useFactory: () => ({ disks: { media: mediaDisk() } }) }),
  ],
  controllers: [
    AdminCoursesController,
    ContactController,
    EntitiesController,
    UsersController,
    LearningController,
    UploadsController,
  ],
  providers: [{ provide: APP_GUARD, useClass: AuthGuard }],
})
export class AppModule {}
