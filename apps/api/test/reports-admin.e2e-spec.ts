import { INestApplication } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Test } from "@nestjs/testing";
import { MessageStatus, MessageType, ProductCategory, ProductStatus, ReportReason, ReportStatus, ReportTargetType } from "@prisma/client";
import request from "supertest";
import { AdminModule } from "../src/modules/admin/admin.module";
import { ChatModule } from "../src/modules/chat/chat.module";
import { FavoritesModule } from "../src/modules/favorites/favorites.module";
import { ProductsModule } from "../src/modules/products/products.module";
import { ReportsModule } from "../src/modules/reports/reports.module";
import { TransactionsModule } from "../src/modules/transactions/transactions.module";
import { PrismaService } from "../src/prisma/prisma.service";

type Row = Record<string, any>;

function createPrismaMock() {
  let ids = 0;
  const users: Row[] = [
    { id: "admin", email: "admin@ntu.edu.tw", nickname: "Admin", passwordHash: "", schoolId: "school", isVerified: true, isAdmin: true, isBlocked: false, createdAt: new Date(1), updatedAt: new Date(1) },
    { id: "user", email: "user@ntu.edu.tw", nickname: "User", passwordHash: "", schoolId: "school", isVerified: true, isAdmin: false, isBlocked: false, createdAt: new Date(1), updatedAt: new Date(1) },
    { id: "seller", email: "seller@ntu.edu.tw", nickname: "Seller", passwordHash: "", schoolId: "school", isVerified: true, isAdmin: false, isBlocked: false, createdAt: new Date(1), updatedAt: new Date(1) },
    { id: "blocked", email: "blocked@ntu.edu.tw", nickname: "Blocked", passwordHash: "", schoolId: "school", isVerified: true, isAdmin: false, isBlocked: true, createdAt: new Date(1), updatedAt: new Date(1) }
  ];
  const schools: Row[] = [{ id: "school", name: "School" }];
  const domains: Row[] = [{ id: "domain", schoolId: "school", domain: "ntu.edu.tw", isActive: true, createdAt: new Date(1) }];
  const products: Row[] = [{ id: "product", userId: "seller", schoolId: "school", title: "Bike", description: "Bike", price: 100, category: ProductCategory.sports, status: ProductStatus.active, createdAt: new Date(1), updatedAt: new Date(1) }];
  const chats: Row[] = [{ id: "chat", productId: "product", buyerId: "blocked", sellerId: "seller", status: "active", createdAt: new Date(1) }];
  const messages: Row[] = [{ id: "message", chatId: "chat", senderId: "seller", type: MessageType.text, content: "history", status: MessageStatus.sent, createdAt: new Date(1) }];
  const reports: Row[] = [];
  const auditLogs: Row[] = [];
  const decorateProduct = (product: Row) => ({ ...product, images: [], school: schools.find((school) => school.id === product.schoolId), user: users.find((user) => user.id === product.userId) });
  const decorateChat = (chat: Row) => ({ ...chat, product: { ...products.find((product) => product.id === chat.productId), images: [] }, buyer: users.find((user) => user.id === chat.buyerId), seller: users.find((user) => user.id === chat.sellerId) });
  const prisma: Row = {
    data: { users, products, messages, reports, auditLogs, domains },
    $connect: jest.fn(),
    $disconnect: jest.fn(),
    $transaction: jest.fn(async (fn: (tx: Row) => Promise<unknown>) => fn(prisma)),
    user: {
      findUnique: jest.fn(async ({ where }: { where: Row }) => users.find((user) => user.id === where.id) ?? null),
      update: jest.fn(async ({ where, data }: { where: Row; data: Row }) => Object.assign(users.find((user) => user.id === where.id)!, data, { updatedAt: new Date() }))
    },
    schoolDomain: {
      findUnique: jest.fn(async ({ where }: { where: Row }) => domains.find((domain) => domain.id === where.id) ?? null),
      update: jest.fn(async ({ where, data }: { where: Row; data: Row }) => Object.assign(domains.find((domain) => domain.id === where.id)!, data))
    },
    product: {
      create: jest.fn(async ({ data }: { data: Row }) => {
        const product = { id: `product-${++ids}`, status: ProductStatus.active, createdAt: new Date(), updatedAt: new Date(), ...data };
        products.push(product);
        return decorateProduct(product);
      }),
      findUnique: jest.fn(async ({ where }: { where: Row }) => products.find((product) => product.id === where.id) ?? null),
      findFirst: jest.fn(async ({ where }: { where: Row }) => {
        const product = products.find((row) => row.id === where.id && (!where.status || row.status === where.status));
        return product ? decorateProduct(product) : null;
      }),
      findMany: jest.fn(async () => products.map(decorateProduct)),
      update: jest.fn(async ({ where, data }: { where: Row; data: Row }) => Object.assign(products.find((product) => product.id === where.id)!, data, { updatedAt: new Date() }))
    },
    productImage: { count: jest.fn(async () => 0), createMany: jest.fn(async () => ({ count: 0 })) },
    upload: { findMany: jest.fn(async () => []), findUnique: jest.fn(async () => null), updateMany: jest.fn(async () => ({ count: 0 })) },
    favorite: { findFirst: jest.fn(async () => null), create: jest.fn(async ({ data }: { data: Row }) => ({ id: `favorite-${++ids}`, createdAt: new Date(), ...data })), deleteMany: jest.fn(async () => ({ count: 0 })), findMany: jest.fn(async () => []) },
    transaction: { create: jest.fn(async ({ data }: { data: Row }) => ({ id: `tx-${++ids}`, createdAt: new Date(), updatedAt: new Date(), ...data })), findMany: jest.fn(async () => []), findUnique: jest.fn(async () => null), update: jest.fn(async ({ data }: { data: Row }) => data) },
    chat: {
      upsert: jest.fn(async () => decorateChat(chats[0]!)),
      findMany: jest.fn(async ({ where }: { where: Row }) => chats.filter((chat) => where.OR.some((cond: Row) => chat.buyerId === cond.buyerId || chat.sellerId === cond.sellerId)).map((chat) => ({ ...decorateChat(chat), messages: messages.filter((message) => message.chatId === chat.id) }))),
      findFirst: jest.fn(async ({ where }: { where: Row }) => {
        const chat = chats.find((row) => row.id === where.id && where.OR.some((cond: Row) => row.buyerId === cond.buyerId || row.sellerId === cond.sellerId));
        return chat ? decorateChat(chat) : null;
      })
    },
    message: {
      findUnique: jest.fn(async ({ where }: { where: Row }) => messages.find((message) => message.id === where.id) ?? null),
      findMany: jest.fn(async ({ where }: { where: Row }) => messages.filter((message) => message.chatId === where.chatId)),
      create: jest.fn(async ({ data }: { data: Row }) => ({ id: `message-${++ids}`, createdAt: new Date(), ...data })),
      updateMany: jest.fn(async () => ({ count: 0 }))
    },
    report: {
      create: jest.fn(async ({ data }: { data: Row }) => {
        const report = { id: `report-${++ids}`, status: ReportStatus.pending, createdAt: new Date(), resolvedById: null, resolvedAt: null, ...data };
        reports.push(report);
        return report;
      }),
      findMany: jest.fn(async ({ where }: { where?: Row }) => reports.filter((report) => !where?.status || report.status === where.status)),
      findUnique: jest.fn(async ({ where }: { where: Row }) => reports.find((report) => report.id === where.id) ?? null),
      update: jest.fn(async ({ where, data }: { where: Row; data: Row }) => Object.assign(reports.find((report) => report.id === where.id)!, data))
    },
    adminAuditLog: {
      create: jest.fn(async ({ data }: { data: Row }) => {
        const log = { id: `audit-${++ids}`, createdAt: new Date(), ...data };
        auditLogs.push(log);
        return log;
      }),
      findMany: jest.fn(async () => [...auditLogs].reverse())
    }
  };
  return prisma;
}

describe("Reports and admin e2e", () => {
  let app: INestApplication;
  let jwt: JwtService;
  let prisma: ReturnType<typeof createPrismaMock>;

  beforeEach(async () => {
    process.env.JWT_SECRET = "reports-admin-secret";
    prisma = createPrismaMock();
    const moduleRef = await Test.createTestingModule({ imports: [ReportsModule, AdminModule, ProductsModule, FavoritesModule, TransactionsModule, ChatModule] }).overrideProvider(PrismaService).useValue(prisma).compile();
    app = moduleRef.createNestApplication();
    await app.init();
    jwt = app.get(JwtService);
  });

  afterEach(async () => app.close());

  const token = (sub: string) => jwt.signAsync({ sub, email: `${sub}@ntu.edu.tw` }, { secret: process.env.JWT_SECRET, algorithm: "HS256" });

  it("creates reports and allows admins to resolve with immutable audit logs", async () => {
    const userToken = await token("user");
    const adminToken = await token("admin");
    const created = await request(app.getHttpServer()).post("/reports").set("Authorization", `Bearer ${userToken}`).send({ targetType: ReportTargetType.product, targetId: "product", reason: ReportReason.scam, description: "suspicious" }).expect(201);
    await request(app.getHttpServer()).get("/admin/reports").set("Authorization", `Bearer ${adminToken}`).expect(200).expect((res) => expect(res.body[0].id).toBe(created.body.id));
    await request(app.getHttpServer()).patch(`/admin/reports/${created.body.id}/resolve`).set("Authorization", `Bearer ${adminToken}`).send({ resolution: "resolved", reason: "confirmed" }).expect(200).expect((res) => expect(res.body.status).toBe(ReportStatus.resolved));
    await request(app.getHttpServer()).get("/admin/audit-logs").set("Authorization", `Bearer ${adminToken}`).expect(200).expect((res) => expect(res.body[0]).toMatchObject({ actor: "admin", action: "report_resolve", targetType: "report", targetId: created.body.id, reason: "confirmed" }));
  });

  it("denies admin endpoints to non-admin verified users", async () => {
    await request(app.getHttpServer()).get("/admin/reports").set("Authorization", `Bearer ${await token("user")}`).expect(403);
  });

  it("blocks and unblocks users, takedowns and restores products, and toggles domains with audit rows", async () => {
    const adminToken = await token("admin");
    await request(app.getHttpServer()).post("/admin/users/user/block").set("Authorization", `Bearer ${adminToken}`).send({ reason: "abuse" }).expect(201).expect((res) => expect(res.body.isBlocked).toBe(true));
    await request(app.getHttpServer()).post("/admin/users/user/unblock").set("Authorization", `Bearer ${adminToken}`).send({ reason: "appeal" }).expect(201).expect((res) => expect(res.body.isBlocked).toBe(false));
    await request(app.getHttpServer()).post("/admin/products/product/takedown").set("Authorization", `Bearer ${adminToken}`).send({ reason: "fake" }).expect(201).expect((res) => expect(res.body.status).toBe(ProductStatus.delisted));
    await request(app.getHttpServer()).post("/admin/products/product/restore").set("Authorization", `Bearer ${adminToken}`).send({ reason: "fixed" }).expect(201).expect((res) => expect(res.body.status).toBe(ProductStatus.active));
    await request(app.getHttpServer()).post("/admin/domains/domain/disable").set("Authorization", `Bearer ${adminToken}`).send({ reason: "closed" }).expect(201).expect((res) => expect(res.body.isActive).toBe(false));
    await request(app.getHttpServer()).post("/admin/domains/domain/enable").set("Authorization", `Bearer ${adminToken}`).send({ reason: "reopened" }).expect(201).expect((res) => expect(res.body.isActive).toBe(true));
    expect(prisma.data.auditLogs).toHaveLength(6);
  });

  it("prevents blocked users from writes while keeping old chat history readable", async () => {
    const blockedToken = await token("blocked");
    await request(app.getHttpServer()).post("/products").set("Authorization", `Bearer ${blockedToken}`).send({ title: "Blocked listing", description: "No", price: 1, category: ProductCategory.other }).expect(401);
    await request(app.getHttpServer()).post("/favorites/products/product").set("Authorization", `Bearer ${blockedToken}`).expect(401);
    await request(app.getHttpServer()).post("/products/product/reserve").set("Authorization", `Bearer ${blockedToken}`).send({ buyerId: "user" }).expect(401);
    await request(app.getHttpServer()).get("/chats/chat/messages").set("Authorization", `Bearer ${blockedToken}`).expect(200).expect((res) => expect(res.body.data[0].content).toBe("history"));
    await request(app.getHttpServer()).post("/chats/chat/messages").set("Authorization", `Bearer ${blockedToken}`).send({ type: MessageType.text, content: "new" }).expect(403);
  });
});
