import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { NestExpressApplication } from "@nestjs/platform-express";
import { AppModule } from "./app.module";
import { RedisIoAdapter } from "./modules/chat/redis-io.adapter";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  if (process.env.REDIS_URL) {
    const redisAdapter = new RedisIoAdapter(app);
    await redisAdapter.connectToRedis(process.env.REDIS_URL);
    app.useWebSocketAdapter(redisAdapter);
  }
  app.useStaticAssets(process.env.UPLOAD_LOCAL_ROOT ?? "/tmp/swapu-uploads", { prefix: "/uploads" });
  const port = process.env.PORT ?? 3001;
  await app.listen(port);
}

void bootstrap();
