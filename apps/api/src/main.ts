import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { RedisIoAdapter } from "./modules/chat/redis-io.adapter";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  if (process.env.REDIS_URL) {
    const redisAdapter = new RedisIoAdapter(app);
    await redisAdapter.connectToRedis(process.env.REDIS_URL);
    app.useWebSocketAdapter(redisAdapter);
  }
  const express = require("express") as { static(root: string): unknown };
  app.use("/uploads", express.static(process.env.UPLOAD_LOCAL_ROOT ?? "/tmp/swapu-uploads"));
  const port = process.env.PORT ?? 3001;
  await app.listen(port);
}

void bootstrap();
