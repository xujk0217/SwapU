import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PrismaModule } from "../../prisma/prisma.module";
import { NotificationsModule } from "../notifications/notifications.module";
import { UploadModule } from "../upload/upload.module";
import { ChatAuthGuard } from "./chat-auth.guard";
import { ChatController } from "./chat.controller";
import { ChatGateway } from "./chat.gateway";
import { ChatService } from "./chat.service";

@Module({ imports: [PrismaModule, UploadModule, NotificationsModule, JwtModule.register({})], controllers: [ChatController], providers: [ChatService, ChatGateway, ChatAuthGuard], exports: [ChatService] })
export class ChatModule {}
