import { CanActivate, ExecutionContext, INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { ProductCategory, ProductStatus, TransactionStatus } from "@prisma/client";
import request from "supertest";
import { AppModule } from "../src/app.module";
import { JwtAuthGuard } from "../src/common/guards/jwt-auth.guard";
import { VerifiedGuard } from "../src/common/guards/verified.guard";
import { PrismaService } from "../src/prisma/prisma.service";

type Row = Record<string, any>;

class HeaderAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest();
    const id = req.header("x-user-id") ?? "seller";
    req.user = { id, email: `${id}@ntpu.edu.tw`, schoolId: "school-a", isVerified: true, isAdmin: false, isBlocked: false };
    return true;
  }
}

const pick = (row: Row | null, select?: Row): Row | null => {
  if (!row || !select) return row;
  return Object.fromEntries(Object.entries(select).filter(([, enabled]) => Boolean(enabled)).map(([key]) => [key, row[key]]));
};

function createPrismaMock() {
  let transactionIds = 0;
  let reviewIds = 0;
  const school = { id: "school-a", name: "NTPU" };
  const users: Row[] = [
    { id: "seller", email: "seller@ntpu.edu.tw", passwordHash: "hash", nickname: "Seller", avatarUrl: null, schoolId: school.id, school, isBlocked: false, createdAt: new Date("2026-01-01") },
    { id: "buyer", email: "buyer@ntpu.edu.tw", passwordHash: "hash", nickname: "Buyer", avatarUrl: null, schoolId: school.id, school, isBlocked: false, createdAt: new Date("2026-01-02") },
    { id: "other", email: "other@ntpu.edu.tw", passwordHash: "hash", nickname: "Other", avatarUrl: null, schoolId: school.id, school, isBlocked: false, createdAt: new Date("2026-01-03") }
  ];
  const products: Row[] = [
    { id: "product-1", userId: "seller", title: "Bike", description: "Campus bike", price: 1200, category: ProductCategory.sports, status: ProductStatus.active, schoolId: school.id, school, user: users[0], images: [], createdAt: new Date("2026-02-01"), updatedAt: new Date("2026-02-01") }
  ];
  const transactions: Row[] = [];
  const reviews: Row[] = [];

  const decorateTransaction = (row: Row) => ({ ...row, product: products.find((product) => product.id === row.productId), buyer: users.find((user) => user.id === row.buyerId), seller: users.find((user) => user.id === row.sellerId) });
  const decorateReview = (row: Row) => ({ ...row, transaction: transactions.find((tx) => tx.id === row.transactionId), reviewer: users.find((user) => user.id === row.reviewerId), reviewee: users.find((user) => user.id === row.revieweeId) });
  const prisma: Row = {
    $connect: jest.fn(),
    $disconnect: jest.fn(),
    $transaction: jest.fn(async (callback: (tx: Row) => Promise<unknown>) => callback(prisma)),
    schoolDomain: { findMany: jest.fn(async () => []) },
    upload: { updateMany: jest.fn(async () => ({ count: 0 })) },
    user: { findUnique: jest.fn(async ({ where, select }: { where: Row; select?: Row }) => pick(users.find((user) => user.id === where.id || user.email === where.email) ?? null, select)) },
    product: {
      findUnique: jest.fn(async ({ where }: { where: Row }) => products.find((product) => product.id === where.id) ?? null),
      update: jest.fn(async ({ where, data }: { where: Row; data: Row }) => {
        const product = products.find((entry) => entry.id === where.id)!;
        Object.assign(product, data, { updatedAt: new Date("2026-03-01") });
        return product;
      })
    },
    transaction: {
      create: jest.fn(async ({ data }: { data: Row }) => {
        const row = { id: `tx-${++transactionIds}`, createdAt: new Date("2026-04-01"), updatedAt: new Date("2026-04-01"), ...data };
        transactions.push(row);
        return decorateTransaction(row);
      }),
      findMany: jest.fn(async ({ where }: { where: Row }) =>
        transactions
          .filter((tx) => tx.productId === where.productId && (!where.status?.in || where.status.in.includes(tx.status)))
          .sort((a, b) => Number(b.createdAt) - Number(a.createdAt))
      ),
      findUnique: jest.fn(async ({ where }: { where: Row }) => transactions.find((tx) => tx.id === where.id) ?? null),
      update: jest.fn(async ({ where, data }: { where: Row; data: Row }) => {
        const tx = transactions.find((entry) => entry.id === where.id)!;
        Object.assign(tx, data, { updatedAt: new Date("2026-05-01") });
        return decorateTransaction(tx);
      }),
      count: jest.fn(async ({ where }: { where: Row }) => transactions.filter((tx) => tx.sellerId === where.sellerId && tx.status === where.status).length)
    },
    review: {
      findFirst: jest.fn(async ({ where }: { where: Row }) => reviews.find((review) => review.transactionId === where.transactionId && review.reviewerId === where.reviewerId) ?? null),
      create: jest.fn(async ({ data }: { data: Row }) => {
        const row = { id: `review-${++reviewIds}`, createdAt: new Date("2026-06-01"), ...data };
        reviews.push(row);
        return decorateReview(row);
      }),
      findMany: jest.fn(async ({ where }: { where: Row }) => reviews.filter((review) => review.revieweeId === where.revieweeId).map(decorateReview)),
      aggregate: jest.fn(async ({ where }: { where: Row }) => {
        const rows = reviews.filter((review) => review.revieweeId === where.revieweeId);
        return { _avg: { score: rows.length ? rows.reduce((sum, review) => sum + review.score, 0) / rows.length : null }, _count: { score: rows.length } };
      })
    }
  };
  return prisma;
}

describe("Transactions and reviews e2e", () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue(createPrismaMock())
      .overrideGuard(JwtAuthGuard)
      .useClass(HeaderAuthGuard)
      .overrideGuard(VerifiedGuard)
      .useValue({ canActivate: () => true })
      .compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(async () => app.close());

  it("reserves, sells, completes, and lets each party review once", async () => {
    const reserved = await request(app.getHttpServer()).post("/products/product-1/reserve").set("x-user-id", "seller").send({ buyerId: "buyer" }).expect(201);
    expect(reserved.body.status).toBe(TransactionStatus.reserved);
    await request(app.getHttpServer()).post("/products/product-1/sell").set("x-user-id", "seller").send({ buyerId: "buyer" }).expect(201).expect((res) => expect(res.body.status).toBe(TransactionStatus.sold));
    await request(app.getHttpServer()).post(`/transactions/${reserved.body.id}/complete`).set("x-user-id", "buyer").expect(201).expect((res) => expect(res.body.status).toBe(TransactionStatus.completed));
    await request(app.getHttpServer()).post(`/transactions/${reserved.body.id}/reviews`).set("x-user-id", "buyer").send({ score: 5, comment: "Great seller" }).expect(201).expect((res) => expect(res.body.revieweeId).toBe("seller"));
    await request(app.getHttpServer()).post(`/transactions/${reserved.body.id}/reviews`).set("x-user-id", "seller").send({ score: 4 }).expect(201).expect((res) => expect(res.body.revieweeId).toBe("buyer"));
    await request(app.getHttpServer()).get("/users/seller/reviews").expect(200).expect((res) => {
      expect(res.body.data).toHaveLength(1);
      expect(res.body.reputation).toEqual({ rating: 5, reviewCount: 1, tradeCount: 1, completionRate: 1 });
    });
  });

  it("returns stable 409 codes for invalid transitions", async () => {
    await request(app.getHttpServer()).post("/products/product-1/sell").set("x-user-id", "seller").send({ buyerId: "buyer" }).expect(409).expect((res) => expect(res.body.code).toBe("INVALID_PRODUCT_TRANSITION"));
    await request(app.getHttpServer()).post("/products/product-1/reserve").set("x-user-id", "seller").send({ buyerId: "buyer" }).expect(201);
    await request(app.getHttpServer()).post("/products/product-1/unreserve").set("x-user-id", "seller").expect(201).expect((res) => expect(res.body.status).toBe(TransactionStatus.cancelled));
    await request(app.getHttpServer()).post("/products/product-1/unreserve").set("x-user-id", "seller").expect(409).expect((res) => expect(res.body.code).toBe("INVALID_PRODUCT_TRANSITION"));
  });

  it("blocks non-selected completion/review, premature review, and duplicate review", async () => {
    const reserved = await request(app.getHttpServer()).post("/products/product-1/reserve").set("x-user-id", "seller").send({ buyerId: "buyer" }).expect(201);
    await request(app.getHttpServer()).post(`/transactions/${reserved.body.id}/complete`).set("x-user-id", "other").expect(403);
    await request(app.getHttpServer()).post(`/transactions/${reserved.body.id}/reviews`).set("x-user-id", "buyer").send({ score: 5 }).expect(409).expect((res) => expect(res.body.code).toBe("TRANSACTION_NOT_COMPLETED"));
    await request(app.getHttpServer()).post("/products/product-1/sell").set("x-user-id", "seller").send({ buyerId: "buyer" }).expect(201);
    await request(app.getHttpServer()).post(`/transactions/${reserved.body.id}/complete`).set("x-user-id", "buyer").expect(201);
    await request(app.getHttpServer()).post(`/transactions/${reserved.body.id}/reviews`).set("x-user-id", "other").send({ score: 5 }).expect(403);
    await request(app.getHttpServer()).post(`/transactions/${reserved.body.id}/reviews`).set("x-user-id", "buyer").send({ score: 5 }).expect(201);
    await request(app.getHttpServer()).post(`/transactions/${reserved.body.id}/reviews`).set("x-user-id", "buyer").send({ score: 4 }).expect(409).expect((res) => expect(res.body.code).toBe("DUPLICATE_REVIEW"));
  });
});
