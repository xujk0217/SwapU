import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const express = require("express") as { static(root: string): unknown };
  app.use("/uploads", express.static(process.env.UPLOAD_LOCAL_ROOT ?? "/tmp/swapu-uploads"));
  const port = process.env.PORT ?? 3001;
  await app.listen(port);
}

void bootstrap();
