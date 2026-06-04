import { Logger } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { ConnectedSocket, MessageBody, SubscribeMessage, WebSocketGateway, WebSocketServer } from "@nestjs/websockets";
import type { Server, Socket } from "socket.io";
import type { AuthUser } from "../../common/auth.types";
import { PrismaService } from "../../prisma/prisma.service";
import type { SendMessageBody } from "./chat.dto";
import { ChatService } from "./chat.service";

type ChatSocket = Socket & { data: { user?: AuthUser } };

@WebSocketGateway({ namespace: "/chat", cors: true })
export class ChatGateway {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(ChatGateway.name);

  constructor(private readonly chats: ChatService, private readonly jwtService: JwtService, private readonly prisma: PrismaService) {}

  async handleConnection(client: ChatSocket): Promise<void> {
    try {
      const token = this.extractToken(client);
      if (!token) throw new Error("Missing token");
      const payload = await this.jwtService.verifyAsync<{ sub: string; email: string }>(token, { secret: process.env.JWT_SECRET ?? "dev-secret" });
      const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });
      if (!user) throw new Error("Missing user");
      client.data.user = { id: user.id, email: user.email, schoolId: user.schoolId, isVerified: user.isVerified, isAdmin: user.isAdmin, isBlocked: user.isBlocked };
    } catch (error) {
      this.logger.warn(`Rejecting chat socket: ${(error as Error).message}`);
      client.disconnect(true);
    }
  }

  @SubscribeMessage("join_room")
  async joinRoom(@ConnectedSocket() client: ChatSocket, @MessageBody() body: { chatId: string }) {
    const user = this.requireUser(client);
    await this.chats.assertParticipant(body.chatId, user.id);
    await client.join(this.room(body.chatId));
    return { ok: true, chatId: body.chatId };
  }

  @SubscribeMessage("leave_room")
  async leaveRoom(@ConnectedSocket() client: ChatSocket, @MessageBody() body: { chatId: string }) {
    await client.leave(this.room(body.chatId));
    return { ok: true, chatId: body.chatId };
  }

  @SubscribeMessage("send_message")
  async sendMessage(@ConnectedSocket() client: ChatSocket, @MessageBody() body: { chatId: string } & SendMessageBody) {
    const user = this.requireUser(client);
    const message = await this.chats.sendMessage(body.chatId, user, body);
    this.server.to(this.room(body.chatId)).emit("message", message);
    return message;
  }

  @SubscribeMessage("mark_read")
  async markRead(@ConnectedSocket() client: ChatSocket, @MessageBody() body: { chatId: string }) {
    const user = this.requireUser(client);
    const receipt = await this.chats.markRead(body.chatId, user);
    this.server.to(this.room(body.chatId)).emit("read_receipt", receipt);
    return receipt;
  }

  private extractToken(client: Socket): string | undefined {
    const authToken = client.handshake.auth?.token;
    if (typeof authToken === "string") return authToken;
    const header = client.handshake.headers.authorization;
    const value = Array.isArray(header) ? header[0] : header;
    const [scheme, token] = value?.split(" ") ?? [];
    return scheme === "Bearer" ? token : undefined;
  }

  private requireUser(client: ChatSocket): AuthUser {
    if (!client.data.user) {
      client.disconnect(true);
      throw new Error("Unauthenticated socket");
    }
    return client.data.user;
  }

  private room(chatId: string): string {
    return `chat:${chatId}`;
  }
}
