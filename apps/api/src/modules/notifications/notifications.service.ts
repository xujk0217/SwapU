import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import type { Prisma } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { FakePushService } from "./fake-push.service";
import type { CreateNotificationInput, RegisterDeviceBody } from "./notifications.types";

type PageQuery = { cursor?: string; limit?: string | number };

@Injectable()
export class NotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly fakePush: FakePushService
  ) {}

  async list(userId: string, query: PageQuery = {}) {
    const take = Math.min(Math.max(Number(query.limit ?? 20) || 20, 1), 100);
    const rows = await this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: take + 1,
      ...(query.cursor ? { cursor: { id: query.cursor }, skip: 1 } : {})
    });
    const unreadCount = await this.prisma.notification.count({ where: { userId, isRead: false } });
    return { data: rows.slice(0, take).map((row: any) => this.toResponse(row)), nextCursor: rows.length > take ? rows[take]!.id : null, unreadCount };
  }

  async markRead(userId: string, notificationId: string) {
    const existing = await this.prisma.notification.findFirst({ where: { id: notificationId, userId } });
    if (!existing) throw new NotFoundException("Notification not found");
    const updated = await this.prisma.notification.update({ where: { id: notificationId }, data: { isRead: true } });
    return this.toResponse(updated);
  }

  async registerDevice(userId: string, body: RegisterDeviceBody) {
    if (body.platform !== "ios" && body.platform !== "android") throw new BadRequestException("Device platform must be ios or android");
    const token = body.token?.trim();
    if (!token) throw new BadRequestException("Device token is required");
    const row = await this.prisma.deviceToken.upsert({ where: { token }, update: { userId, platform: body.platform }, create: { userId, platform: body.platform, token } });
    return { id: row.id, userId: row.userId, platform: row.platform, token: row.token, createdAt: row.createdAt, updatedAt: row.updatedAt };
  }

  async create(input: CreateNotificationInput) {
    if (!(this.prisma as any).notification?.create || !(this.prisma as any).deviceToken?.findMany) return null;
    const notification = await this.prisma.notification.create({ data: { userId: input.userId, type: input.type as any, title: input.title, body: input.body, data: (input.data ?? undefined) as Prisma.InputJsonValue | undefined } });
    const devices = await this.prisma.deviceToken.findMany({ where: { userId: input.userId }, select: { token: true, platform: true } });
    await this.fakePush.send(input.userId, devices, { title: input.title, body: input.body, data: input.data ?? null });
    return this.toResponse(notification);
  }

  async notifyChatMessage(input: { recipientId: string; chatId: string; messageId: string; senderId: string; productId: string; preview: string }) {
    return this.create({ userId: input.recipientId, type: "chat_message", title: "New message", body: input.preview || "You received a new message", data: input });
  }

  async notifyProductSold(input: { buyerId: string; sellerId: string; transactionId: string; productId: string; productTitle: string }) {
    return this.create({ userId: input.buyerId, type: "product_sold", title: "Product sold", body: `${input.productTitle} was marked sold to you`, data: input });
  }

  async notifyTransactionComplete(input: { userId: string; transactionId: string; productId: string; productTitle: string }) {
    return this.create({ userId: input.userId, type: "transaction_complete", title: "Transaction completed", body: `${input.productTitle} transaction is complete`, data: input });
  }

  async notifyReviewReceived(input: { revieweeId: string; reviewerId: string; reviewId: string; transactionId: string; score: number }) {
    return this.create({ userId: input.revieweeId, type: "review_received", title: "New review received", body: `You received a ${input.score}-star review`, data: input });
  }

  async notifyReportResolved(input: { reporterId: string; reportId: string; status: string }) {
    return this.create({ userId: input.reporterId, type: "report_update", title: "Report updated", body: `Your report was ${input.status}`, data: input });
  }

  async notifyPriceDrop(input: { userId: string; productId: string; productTitle: string; oldPrice: number; newPrice: number }) {
    return this.create({ userId: input.userId, type: "price_drop", title: "Price drop", body: `${input.productTitle} dropped from ${input.oldPrice} to ${input.newPrice}`, data: input });
  }

  private toResponse(row: any) {
    return { id: row.id, userId: row.userId, type: row.type, title: row.title, body: row.body, data: row.data ?? null, isRead: row.isRead, createdAt: row.createdAt };
  }
}
