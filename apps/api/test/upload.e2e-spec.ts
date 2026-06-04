import { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { access, rm } from "node:fs/promises";
import { join } from "node:path";
import request from "supertest";
import { JwtAuthGuard } from "../src/common/guards/jwt-auth.guard";
import { ChatAuthGuard } from "../src/modules/chat/chat-auth.guard";
import { VerifiedGuard } from "../src/common/guards/verified.guard";
import { ChatModule } from "../src/modules/chat/chat.module";
import { ProductsModule } from "../src/modules/products/products.module";
import { UploadModule } from "../src/modules/upload/upload.module";
import { PrismaService } from "../src/prisma/prisma.service";

type UploadRow = { id: string; key: string; originalName: string; mimeType: string; size: number; url: string; isUsed: boolean; createdAt: Date; usedAt: Date | null };

function createPrismaMock() {
  let ids = 0;
  const uploads: UploadRow[] = [];
  const productImages = Array.from({ length: 10 }, (_, order) => ({ id: `image-${order}`, productId: "product-full", imageUrl: `url-${order}`, order }));

  return {
    data: { uploads, productImages },
    $connect: jest.fn(),
    $disconnect: jest.fn(),
    upload: {
      create: jest.fn(async ({ data }: { data: Omit<UploadRow, "id" | "createdAt" | "isUsed" | "usedAt"> }) => {
        const row = { id: `upload-${++ids}`, isUsed: false, createdAt: new Date(), usedAt: null, ...data };
        uploads.push(row);
        return row;
      }),
      findUnique: jest.fn(async ({ where }: { where: { key: string } }) => uploads.find((upload) => upload.key === where.key) ?? null),
      findMany: jest.fn(async ({ where, select }: { where: any; select?: Record<string, boolean> }) => {
        const rows = uploads.filter((upload) => {
          const keyMatches = where?.key?.in ? where.key.in.includes(upload.key) : true;
          const usedMatches = typeof where?.isUsed === "boolean" ? upload.isUsed === where.isUsed : true;
          const createdMatches = where?.createdAt?.lt ? upload.createdAt < where.createdAt.lt : true;
          return keyMatches && usedMatches && createdMatches;
        });
        if (!select) return rows;
        return rows.map((row) => Object.fromEntries(Object.keys(select).map((key) => [key, row[key as keyof UploadRow]])));
      }),
      updateMany: jest.fn(async ({ where, data }: { where: { key: { in: string[] }; isUsed: boolean }; data: Partial<UploadRow> }) => {
        const rows = uploads.filter((upload) => where.key.in.includes(upload.key) && upload.isUsed === where.isUsed);
        rows.forEach((upload) => Object.assign(upload, data));
        return { count: rows.length };
      }),
      delete: jest.fn(async ({ where }: { where: { key: string } }) => {
        const index = uploads.findIndex((upload) => upload.key === where.key);
        if (index >= 0) uploads.splice(index, 1);
      })
    },
    product: {
      create: jest.fn(async ({ data }: { data: any }) => ({ id: "product-created", ...data, images: data.images.create })),
      findUnique: jest.fn(async ({ where }: { where: { id: string } }) => (where.id === "product-full" ? { id: "product-full", userId: "seller", status: "active" } : null))
    },
    productImage: {
      count: jest.fn(async ({ where }: { where: { productId: string } }) => productImages.filter((image) => image.productId === where.productId).length),
      createMany: jest.fn(async ({ data }: { data: typeof productImages }) => {
        productImages.push(...data);
        return { count: data.length };
      })
    },
    message: {
      create: jest.fn(async ({ data }: { data: any }) => ({ id: "message-created", ...data }))
    },
    chat: {
      findFirst: jest.fn(async () => ({ id: "chat-1", buyerId: "seller", sellerId: "other", product: { id: "product-1", title: "P", price: 1, images: [] } }))
    }
  };
}

const pngFile = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
const webpFile = Buffer.from("UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA", "base64");

describe("Upload e2e", () => {
  let app: INestApplication;
  let prisma: ReturnType<typeof createPrismaMock>;
  const root = "/tmp/swapu-uploads";

  beforeEach(async () => {
    process.env.UPLOAD_STORAGE = "local";
    process.env.UPLOAD_LOCAL_ROOT = root;
    process.env.UPLOAD_PUBLIC_BASE_URL = "http://localhost:3001/uploads";
    await rm(root, { recursive: true, force: true });
    prisma = createPrismaMock();
    const moduleRef = await Test.createTestingModule({ imports: [UploadModule, ProductsModule, ChatModule] })
      .overrideProvider(PrismaService)
      .useValue(prisma)
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: (context: any) => ((context.switchToHttp().getRequest().user = { id: "seller", schoolId: "school-1", isVerified: true, isAdmin: false }), true) })
      .overrideGuard(ChatAuthGuard)
      .useValue({ canActivate: (context: any) => ((context.switchToHttp().getRequest().user = { id: "seller", schoolId: "school-1", isVerified: true, isAdmin: false, isBlocked: false }), true) })
      .overrideGuard(VerifiedGuard)
      .useValue({ canActivate: () => true })
      .compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    if (app) await app.close();
    await rm(root, { recursive: true, force: true });
  });

  it("uploads a valid image to local storage", async () => {
    const response = await request(app.getHttpServer()).post("/upload/image").attach("file", pngFile, { filename: "item.png", contentType: "image/png" }).expect(201);
    expect(response.body.key).toMatch(/^products\/[0-9a-f-]+\.png$/);
    expect(response.body.url).toBe(`http://localhost:3001/uploads/${response.body.key}`);
    await expect(access(join(root, response.body.key))).resolves.toBeUndefined();
  });

  it("rejects unsupported and oversized files", async () => {
    await request(app.getHttpServer()).post("/upload/image").attach("file", Buffer.from("gif"), { filename: "bad.gif", contentType: "image/gif" }).expect(400);
    await request(app.getHttpServer()).post("/upload/image").attach("file", Buffer.concat([pngFile, Buffer.alloc(5 * 1024 * 1024 + 1)]), { filename: "huge.png", contentType: "image/png" }).expect(400);
  });

  it("rejects an 11th product image and deletes the failed upload", async () => {
    const uploaded = await request(app.getHttpServer()).post("/upload/image").attach("file", pngFile, { filename: "extra.png", contentType: "image/png" }).expect(201);
    await request(app.getHttpServer()).post("/products/product-full/images").send({ imageKeys: [uploaded.body.key] }).expect(400);
    expect(prisma.data.uploads).toHaveLength(0);
    await expect(access(join(root, uploaded.body.key))).rejects.toThrow();
  });

  it("rejects chat image messages with more than one image", async () => {
    const first = await request(app.getHttpServer()).post("/upload/image?purpose=chats").attach("file", webpFile, { filename: "a.webp", contentType: "image/webp" }).expect(201);
    const second = await request(app.getHttpServer()).post("/upload/image?purpose=chats").attach("file", webpFile, { filename: "b.webp", contentType: "image/webp" }).expect(201);
    await request(app.getHttpServer()).post("/chats/chat-1/messages").send({ senderId: "user-1", type: "image", imageKeys: [first.body.key, second.body.key] }).expect(400);
    expect(prisma.data.uploads).toHaveLength(0);
  });

  it("cleans up stale orphan uploads", async () => {
    const uploaded = await request(app.getHttpServer()).post("/upload/image").attach("file", pngFile, { filename: "old.png", contentType: "image/png" }).expect(201);
    prisma.data.uploads[0].createdAt = new Date(Date.now() - 10_000);
    await request(app.getHttpServer()).post("/upload/cleanup-orphans").send({ ttlMs: 1 }).expect(200).expect({ deleted: 1 });
    expect(prisma.data.uploads).toHaveLength(0);
    await expect(access(join(root, uploaded.body.key))).rejects.toThrow();
  });
});
