import { BadRequestException, Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { UploadService } from "../upload/upload.service";

type CreateMessageBody = { senderId: string; type: "text" | "image"; content?: string; imageKeys?: string[] };

@Injectable()
export class ChatsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly uploads: UploadService
  ) {}

  async createMessage(chatId: string, body: CreateMessageBody) {
    const imageKeys = body.imageKeys ?? [];
    try {
      if (body.type === "image" && imageKeys.length !== 1) throw new BadRequestException("Image messages must have exactly one image");
      if (body.type !== "image" && imageKeys.length > 0) throw new BadRequestException("Only image messages may include imageKeys");
      const upload = imageKeys.length === 1 ? await this.prisma.upload.findUnique({ where: { key: imageKeys[0] } }) : null;
      if (body.type === "image" && !upload) throw new BadRequestException("Image message must reference an upload");
      const message = await this.prisma.message.create({
        data: {
          chatId,
          senderId: body.senderId,
          type: body.type,
          content: body.content ?? "",
          imageUrl: upload?.url
        }
      });
      await this.uploads.markUsedByKeys(imageKeys);
      return message;
    } catch (error) {
      await this.uploads.cleanupKeys(imageKeys);
      throw error;
    }
  }
}
