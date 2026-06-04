import { Injectable } from "@nestjs/common";
import { createClient } from "redis";
import { PrismaService } from "../../prisma/prisma.service";

export type HealthResponse = {
  status: "ok";
  db: boolean;
  redis: boolean;
};

@Injectable()
export class HealthService {
  constructor(private readonly prisma: PrismaService) {}

  async check(): Promise<HealthResponse> {
    const [db, redis] = await Promise.all([this.checkDatabase(), this.checkRedis()]);
    return { status: "ok", db, redis };
  }

  private async checkDatabase(): Promise<boolean> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }

  private async checkRedis(): Promise<boolean> {
    const url = process.env.REDIS_URL;
    if (!url) {
      return false;
    }

    const client = createClient({ url });
    client.on("error", () => undefined);

    try {
      await client.connect();
      await client.ping();
      return true;
    } catch {
      return false;
    } finally {
      if (client.isOpen) {
        await client.quit();
      }
    }
  }
}
