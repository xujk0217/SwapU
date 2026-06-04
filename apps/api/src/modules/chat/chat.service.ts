import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { MessageStatus, MessageType } from "@prisma/client";
import type { AuthUser } from "../../common/auth.types";
import { PrismaService } from "../../prisma/prisma.service";
import { NotificationsService } from "../notifications/notifications.service";
import { UploadService } from "../upload/upload.service";
import { QUICK_REPLIES, type CreateChatBody, type MessagePageQuery, type SendMessageBody } from "./chat.dto";

type ChatActor = Pick<AuthUser, "id" | "isBlocked">;
const chatInclude = { product: { include: { images: { orderBy: { order: "asc" as const } } } }, buyer: true, seller: true };
const messageInclude = { sender: true };

@Injectable()
export class ChatService {
  constructor(private readonly prisma: PrismaService, private readonly uploads: UploadService, private readonly notifications: NotificationsService) {}

  async createChat(body: CreateChatBody, actor: ChatActor) {
    if (actor.isBlocked) throw new ForbiddenException("Blocked users cannot start chats");
    const product = await this.prisma.product.findUnique({ where: { id: body.productId }, include: { images: { orderBy: { order: "asc" as const } } } });
    if (!product) throw new NotFoundException("Product not found");
    const buyerId = body.buyerId ?? actor.id;
    if (buyerId !== actor.id) throw new ForbiddenException("Cannot create chats for another buyer");
    if (product.userId === buyerId) throw new BadRequestException("Seller cannot create a buyer chat for their own product");
    const chat = await this.prisma.chat.upsert({
      where: { productId_buyerId_sellerId: { productId: product.id, buyerId, sellerId: product.userId } },
      update: {},
      create: { productId: product.id, buyerId, sellerId: product.userId },
      include: chatInclude
    });
    return this.toChatResponse(chat);
  }

  async listChats(actor: ChatActor) {
    const chats = await this.prisma.chat.findMany({ where: { OR: [{ buyerId: actor.id }, { sellerId: actor.id }] }, orderBy: { createdAt: "desc" }, include: { ...chatInclude, messages: { orderBy: { createdAt: "desc" }, take: 1 } } });
    return chats.map((chat: any) => ({ ...this.toChatResponse(chat), lastMessage: chat.messages?.[0] ? this.toMessageResponse(chat.messages[0]) : null }));
  }

  async listMessages(chatId: string, actor: ChatActor, query: MessagePageQuery = {}) {
    await this.assertParticipant(chatId, actor.id);
    const take = Math.min(Math.max(Number(query.limit ?? 30) || 30, 1), 100);
    const rows = await this.prisma.message.findMany({
      where: { chatId },
      orderBy: { createdAt: "desc" },
      take: take + 1,
      ...(query.cursor ? { cursor: { id: query.cursor }, skip: 1 } : {}),
      include: messageInclude
    });
    return { data: rows.slice(0, take).map((message: any) => this.toMessageResponse(message)), nextCursor: rows.length > take ? rows[take]!.id : null };
  }

  async sendMessage(chatId: string, actor: ChatActor, body: SendMessageBody) {
    if (actor.isBlocked) throw new ForbiddenException("Blocked users cannot send messages");
    const chat = await this.assertParticipant(chatId, actor.id);
    const imageKeys = body.imageKeys ?? [];
    try {
      const type = this.normalizeMessageType(body.type);
      if (type === MessageType.image && imageKeys.length !== 1) throw new BadRequestException("Image messages must have exactly one image");
      if (type !== MessageType.image && imageKeys.length > 0) throw new BadRequestException("Only image messages may include imageKeys");
      if (type === MessageType.text && !body.content?.trim()) throw new BadRequestException("Text message content is required");
      if (type === MessageType.quick_reply && !QUICK_REPLIES.includes(body.content as any)) throw new BadRequestException("Unsupported quick reply");
      if (type === MessageType.system) throw new ForbiddenException("System messages are server-generated");
      const upload = imageKeys.length === 1 ? await this.prisma.upload.findUnique({ where: { key: imageKeys[0] } }) : null;
      if (type === MessageType.image && !upload) throw new BadRequestException("Image message must reference an upload");
      const productSnapshot = type === MessageType.product_card ? this.productSnapshot(chat.product) : undefined;
      const message = await this.prisma.message.create({
        data: { chatId, senderId: actor.id, type, content: this.messageContent(type, body.content), imageUrl: upload?.url, productSnapshot, status: MessageStatus.sent },
        include: messageInclude
      });
      await this.uploads.markUsedByKeys(imageKeys);
      const recipientId = chat.buyerId === actor.id ? chat.sellerId : chat.buyerId;
      await this.notifications.notifyChatMessage({ recipientId, chatId, messageId: message.id, senderId: actor.id, productId: chat.productId, preview: this.messageContent(type, body.content) });
      return this.toMessageResponse(message);
    } catch (error) {
      await this.uploads.cleanupKeys(imageKeys);
      throw error;
    }
  }

  async markRead(chatId: string, actor: ChatActor) {
    await this.assertParticipant(chatId, actor.id);
    const result = await this.prisma.message.updateMany({ where: { chatId, senderId: { not: actor.id }, status: MessageStatus.sent }, data: { status: MessageStatus.read } });
    return { chatId, status: MessageStatus.read, count: result.count };
  }

  async assertParticipant(chatId: string, userId: string) {
    const chat = await this.prisma.chat.findFirst({ where: { id: chatId, OR: [{ buyerId: userId }, { sellerId: userId }] }, include: chatInclude });
    if (!chat) throw new ForbiddenException("Chat room access denied");
    return chat;
  }

  private normalizeMessageType(type: SendMessageBody["type"]): MessageType {
    if (!Object.values(MessageType).includes(type as MessageType)) throw new BadRequestException("Unsupported message type");
    return type as MessageType;
  }

  private messageContent(type: MessageType, content?: string): string {
    if (type === MessageType.image) return content?.trim() ?? "";
    if (type === MessageType.product_card) return content?.trim() ?? "product_card";
    return content?.trim() ?? "";
  }

  private productSnapshot(product: any) {
    return { id: product.id, title: product.title, price: Number(product.price), firstImageUrl: product.images?.[0]?.imageUrl ?? null };
  }

  private toChatResponse(chat: any) {
    return { id: chat.id, productId: chat.productId, buyerId: chat.buyerId, sellerId: chat.sellerId, status: chat.status, createdAt: chat.createdAt, product: chat.product ? this.productSnapshot(chat.product) : undefined };
  }

  private toMessageResponse(message: any) {
    return { id: message.id, chatId: message.chatId, senderId: message.senderId, type: message.type, content: message.content, imageUrl: message.imageUrl ?? null, productSnapshot: message.productSnapshot ?? null, status: message.status, createdAt: message.createdAt };
  }
}
