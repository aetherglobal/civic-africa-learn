import { randomUUID } from 'node:crypto';
import {
  BadRequestException,
  Controller,
  Get,
  Param,
  Post,
  Req,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-node';
import { S3Disk, serveFile, StorageDisk, uploadToDisk, type StoredUpload } from '@nestjs/storage';
import { SignedIn } from './auth.js';
import type { User } from './db/schema.js';

const EXT: Record<string, string> = {
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
};

function detectVideo(bytes: Buffer) {
  if (bytes.subarray(4, 8).toString('latin1') === 'ftyp') {
    return bytes.subarray(8, 12).toString('latin1') === 'qt  ' ? 'video/quicktime' : 'video/mp4';
  }
  if (bytes.readUInt32BE(0) === 0x1a45dfa3) return 'video/webm';
  return undefined;
}

// Cloudflare R2 (S3-compatible). Files are served through GET /api/uploads/:key on the web origin.
export function mediaDisk() {
  const env = process.env;
  const origin = (env.WEB_ORIGIN ?? 'http://localhost:3000').split(',')[0].trim();
  return new S3Disk({
    bucket: env.R2_BUCKET!,
    endpoint: `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    region: 'auto',
    credentials: { accessKeyId: env.R2_ACCESS_KEY_ID!, secretAccessKey: env.R2_SECRET_ACCESS_KEY! },
    publicUrl: `${origin}/api/uploads`,
  });
}

@Controller('uploads')
export class UploadsController {
  constructor(private readonly disk: StorageDisk) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      storage: uploadToDisk({
        contentTypes: Object.keys(EXT),
        detectContentType: detectVideo,
        key: (file) => `${randomUUID()}.${EXT[file.contentType!]}`,
        cacheControl: 'public, max-age=31536000, immutable',
      }),
      limits: { fileSize: 500 * 1024 * 1024, files: 1 },
    }),
  )
  upload(@SignedIn() _user: User, @UploadedFile() file: StoredUpload | undefined) {
    if (!file) throw new BadRequestException('Attach the file as the "file" field');
    return { file_url: this.disk.url(file.key) };
  }

  @Get(':key')
  serve(@Param('key') key: string, @Req() req, @Res({ passthrough: true }) res) {
    return serveFile(this.disk, key, { req, res, disposition: 'inline' });
  }
}
