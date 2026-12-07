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
import { LocalDisk, S3Disk, serveFile, StorageDisk, uploadToDisk, type StoredUpload } from '@nestjs/storage';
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

export function mediaDisk() {
  const env = process.env;
  if (env.STORAGE_DRIVER === 's3') {
    return new S3Disk({
      bucket: env.S3_BUCKET!,
      endpoint: env.S3_ENDPOINT,
      region: 'auto',
      publicUrl: env.MEDIA_PUBLIC_URL!,
    });
  }
  return new LocalDisk({
    root: 'storage/media',
    publicUrl: env.MEDIA_PUBLIC_URL ?? 'http://localhost:3000/api/uploads',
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
