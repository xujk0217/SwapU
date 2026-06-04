import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { extname } from "node:path";
import { PrismaService } from "../../prisma/prisma.service";
import { IMAGE_EXTENSIONS, IMAGE_MIME_TYPES, STORAGE_ADAPTER, StorageAdapter, UploadPurpose } from "./storage.adapter";

type MultipartFile = { buffer: Buffer; originalname: string; mimetype: string; size: number };

@Injectable()
export class UploadService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(STORAGE_ADAPTER) private readonly storage: StorageAdapter
  ) {}

  async saveImage(file: MultipartFile, purpose: UploadPurpose = "products") {
    const extension = this.assertExtension(file.originalname);
    this.assertMime(file.mimetype);
    const key = `${purpose}/${randomUUID()}${extension}`;
    const stored = await this.storage.save({ key, buffer: file.buffer, mimeType: file.mimetype });
    return this.prisma.upload.create({
      data: { key: stored.key, url: stored.url, originalName: file.originalname, mimeType: file.mimetype, size: file.size }
    });
  }

  async markUsedByKeys(keys: string[]): Promise<void> {
    if (keys.length === 0) return;
    const result = await this.prisma.upload.updateMany({ where: { key: { in: keys }, isUsed: false }, data: { isUsed: true, usedAt: new Date() } });
    if (result.count !== keys.length) throw new BadRequestException("Every image key must reference an unused upload");
  }

  async markUsedByUrl(url: string): Promise<void> {
    const result = await this.prisma.upload.updateMany({ where: { url, isUsed: false }, data: { isUsed: true, usedAt: new Date() } });
    if (result.count !== 1) throw new BadRequestException("Avatar URL must reference an unused upload");
  }

  async deleteByKey(key: string): Promise<void> {
    const upload = await this.prisma.upload.findUnique({ where: { key } });
    if (!upload) throw new NotFoundException("Upload not found");
    await this.storage.delete(upload.key);
    await this.prisma.upload.delete({ where: { key } });
  }

  async cleanupOrphans(ttlMs = Number(process.env.UPLOAD_ORPHAN_TTL_MS ?? 86_400_000)): Promise<{ deleted: number }> {
    const expiresBefore = new Date(Date.now() - ttlMs);
    const stale = await this.prisma.upload.findMany({ where: { isUsed: false, createdAt: { lt: expiresBefore } }, select: { key: true } });
    let deleted = 0;
    for (const upload of stale) {
      await this.storage.delete(upload.key);
      await this.prisma.upload.delete({ where: { key: upload.key } });
      deleted += 1;
    }
    return { deleted };
  }

  async cleanupKeys(keys: string[]): Promise<void> {
    for (const key of keys) await this.deleteByKey(key);
  }

  private assertExtension(name: string): string {
    const extension = extname(name).toLowerCase();
    if (!IMAGE_EXTENSIONS.includes(extension as (typeof IMAGE_EXTENSIONS)[number])) throw new BadRequestException("Unsupported image extension");
    return extension === ".jpeg" ? ".jpg" : extension;
  }

  private assertMime(mimeType: string): void {
    if (!IMAGE_MIME_TYPES.includes(mimeType as (typeof IMAGE_MIME_TYPES)[number])) throw new BadRequestException("Unsupported image MIME type");
  }
}
