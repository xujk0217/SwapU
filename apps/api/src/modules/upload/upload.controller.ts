import { BadRequestException, Body, Controller, Delete, HttpCode, HttpStatus, Param, Post, Query, UploadedFile, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ParseFilePipeBuilder } from "@nestjs/common";
import { MAX_IMAGE_SIZE_BYTES, UploadPurpose } from "./storage.adapter";
import { UploadService } from "./upload.service";

type UploadedImage = { buffer: Buffer; originalname: string; mimetype: string; size: number };

@Controller()
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post("upload/image")
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FileInterceptor("file"))
  async uploadImage(
    @UploadedFile(
      new ParseFilePipeBuilder()
        .addFileTypeValidator({ fileType: "image/jpeg|image/png|image/webp", skipMagicNumbersValidation: true })
        .addMaxSizeValidator({ maxSize: MAX_IMAGE_SIZE_BYTES })
        .build({ fileIsRequired: true })
    )
    file: UploadedImage,
    @Query("purpose") purpose?: UploadPurpose
  ) {
    const resolvedPurpose = purpose ?? "products";
    if (!["products", "chats"].includes(resolvedPurpose)) throw new BadRequestException("Invalid upload purpose");
    const upload = await this.uploadService.saveImage(file, resolvedPurpose);
    return { url: upload.url, key: upload.key };
  }

  @Delete("upload/:key")
  async deleteUpload(@Param("key") key: string, @Body("prefix") prefix?: UploadPurpose) {
    const resolvedKey = prefix ? `${prefix}/${key}` : key;
    await this.uploadService.deleteByKey(resolvedKey);
    return { ok: true };
  }

  @Post("upload/cleanup-orphans")
  @HttpCode(HttpStatus.OK)
  cleanupOrphans(@Body("ttlMs") ttlMs?: number) {
    return this.uploadService.cleanupOrphans(ttlMs);
  }
}
