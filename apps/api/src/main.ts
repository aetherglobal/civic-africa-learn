import { assertEnv } from './env.js';
import { NestFactory } from '@nestjs/core';
import { NodeAdapter } from '@nestjs/platform-node';
import { AppModule } from './app.module.js';

assertEnv();
// ponytail: trusts every proxy so req.ip is the client from X-Forwarded-For (Vercel -> Fly);
// list the proxy ranges instead if the API is ever reachable directly.
const app = await NestFactory.create(AppModule, new NodeAdapter({ trustProxy: true }), {
  rawBody: true, // the Clerk webhook verifies its signature against the exact bytes
});
app.setGlobalPrefix('api');
app.enableShutdownHooks();
await app.listen(process.env.PORT ?? 8000);
