import { Body, Controller, Param, Post } from "@nestjs/common";
import { ChatsService } from "./chats.service";

@Controller("chats")
export class ChatsController {
  constructor(private readonly chats: ChatsService) {}

  @Post(":id/messages")
  createMessage(@Param("id") id: string, @Body() body: Parameters<ChatsService["createMessage"]>[1]) {
    return this.chats.createMessage(id, body);
  }
}
