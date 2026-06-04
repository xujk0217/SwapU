import { CanActivate, ExecutionContext, INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AppModule } from "../src/app.module";
import { JwtAuthGuard } from "../src/common/guards/jwt-auth.guard";
import { NotificationsService } from "../src/modules/notifications/notifications.service";
import { PrismaService } from "../src/prisma/prisma.service";

type Row = Record<string, any>;

class HeaderAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest();
    const id = req.header("x-user-id") ?? "user-1";
    req.user = { id, email: `${id}@ntpu.edu.tw`, schoolId: "school-a", isVerified: true, isAdmin: false, isBlocked: false };
    return true;
  }
}

function createPrismaMock() {
  let notificationIds = 0;
  let deviceTokenIds = 0;
  const notifications: Row[] = [];
  const deviceTokens: Row[] = [];
  return {
    $connect: jest.fn(),
    $disconnect: jest.fn(),
    schoolDomain: { findMany: jest.fn(async () => []) },
    notification: {
      create: jest.fn(async ({ data }: { data: Row }) => {
        const row = { id: `notification-${++notificationIds}`, isRead: false, createdAt: new Date(`2026-07-0${notificationIds}`), ...data };
        notifications.push(row);
        return row;
      }),
      findMany: jest.fn(async ({ where, take }: { where: Row; take: number }) => notifications.filter((row) => row.userId === where.userId).sort((a, b) => Number(b.createdAt) - Number(a.createdAt)).slice(0, take)),
      count: jest.fn(async ({ where }: { where: Row }) => notifications.filter((row) => row.userId === where.userId && row.isRead === where.isRead).length),
      findFirst: jest.fn(async ({ where }: { where: Row }) => notifications.find((row) => row.id === where.id && row.userId === where.userId) ?? null),
      update: jest.fn(async ({ where, data }: { where: Row; data: Row }) => {
        const row = notifications.find((entry) => entry.id === where.id)!;
        Object.assign(row, data);
        return row;
      })
    },
    deviceToken: {
      upsert: jest.fn(async ({ where, update, create }: { where: Row; update: Row; create: Row }) => {
        let row = deviceTokens.find((entry) => entry.token === where.token);
        if (row) Object.assign(row, update, { updatedAt: new Date("2026-08-02") });
        else {
          row = { id: `device-${++deviceTokenIds}`, createdAt: new Date("2026-08-01"), updatedAt: new Date("2026-08-01"), ...create };
          deviceTokens.push(row);
        }
        return row;
      }),
      findMany: jest.fn(async ({ where }: { where: Row }) => deviceTokens.filter((row) => row.userId === where.userId).map((row) => ({ token: row.token, platform: row.platform })))
    }
  };
}

describe("Notifications e2e", () => {
  let app: INestApplication;
  let logSpy: jest.SpyInstance;

  beforeEach(async () => {
    logSpy = jest.spyOn(console, "log").mockImplementation(() => undefined);
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).overrideProvider(PrismaService).useValue(createPrismaMock()).overrideGuard(JwtAuthGuard).useClass(HeaderAuthGuard).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    logSpy.mockRestore();
    await app.close();
  });

  it("registers device tokens, creates notifications, lists unread, marks read, and fake-pushes", async () => {
    await request(app.getHttpServer()).post("/notifications/register-device").set("x-user-id", "user-1").send({ platform: "ios", token: "expo-token-1" }).expect(201);
    await request(app.getHttpServer()).post("/notifications/register-device").set("x-user-id", "user-1").send({ platform: "ios", token: "expo-token-1" }).expect(201);
    await request(app.getHttpServer()).post("/notifications/register-device").set("x-user-id", "user-1").send({ platform: "web", token: "bad" }).expect(400);

    const notifications = app.get(NotificationsService);
    await notifications.notifyChatMessage({ recipientId: "user-1", chatId: "chat-1", messageId: "message-1", senderId: "user-2", productId: "product-1", preview: "hi" });
    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining("[fake-push] user=user-1 platform=ios token=expo-token-1"));

    const listed = await request(app.getHttpServer()).get("/notifications").set("x-user-id", "user-1").expect(200);
    expect(listed.body.unreadCount).toBe(1);
    expect(listed.body.data[0]).toMatchObject({ type: "chat_message", isRead: false, title: "New message" });

    await request(app.getHttpServer()).patch(`/notifications/${listed.body.data[0].id}/read`).set("x-user-id", "user-1").expect(200).expect((res) => expect(res.body.isRead).toBe(true));
    await request(app.getHttpServer()).get("/notifications").set("x-user-id", "user-1").expect(200).expect((res) => expect(res.body.unreadCount).toBe(0));
    await request(app.getHttpServer()).patch(`/notifications/${listed.body.data[0].id}/read`).set("x-user-id", "user-2").expect(404);
  });
});
