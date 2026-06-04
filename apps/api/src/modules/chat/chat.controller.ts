import { Body, Controller, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
import type { AuthUser } from "../../common/auth.types";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { ChatAuthGuard } from "./chat-auth.guard";
import type { CreateChatBody, MessagePageQuery, SendMessageBody } from "./chat.dto";
import { ChatService } from "./chat.service";

@UseGuards(ChatAuthGuard)
@Controller("chats")
export class ChatController {
  constructor(private readonly chats: ChatService) {}

  @Post()
  create(@Body() body: CreateChatBody, @CurrentUser() user: AuthUser) {
    return this.chats.createChat(body, user);
  }

  @Get()
  list(@CurrentUser() user: AuthUser) {
    return this.chats.listChats(user);
  }

  @Get(":id/messages")
  messages(@Param("id") id: string, @Query() query: MessagePageQuery, @CurrentUser() user: AuthUser) {
    return this.chats.listMessages(id, user, query);
  }

  @Post(":id/messages")
  send(@Param("id") id: string, @Body() body: SendMessageBody, @CurrentUser() user: AuthUser) {
    return this.chats.sendMessage(id, user, body);
  }
}
