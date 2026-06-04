import { CanActivate, ExecutionContext, INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { ProductCategory, ProductStatus, TransactionStatus } from "@prisma/client";
import request from "supertest";
import { JwtAuthGuard } from "../src/common/guards/jwt-auth.guard";
import { VerifiedGuard } from "../src/common/guards/verified.guard";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/prisma/prisma.service";

type Row = Record<string, any>;

class TestAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    context.switchToHttp().getRequest().user = { id: "buyer", email: "buyer@ntpu.edu.tw", schoolId: "school-a", isVerified: true, isAdmin: false, isBlocked: false };
    return true;
  }
}

function createPrismaMock() {
  let ids = 0;
  const school = { id: "school-a", name: "NTPU" };
  const users: Row[] = [
    { id: "buyer", email: "buyer@ntpu.edu.tw", passwordHash: "hash", nickname: "Buyer", avatarUrl: null, schoolId: school.id, school, year: 2, department: "CS", isVerified: true, isAdmin: false, isBlocked: false, createdAt: new Date("2026-01-01"), updatedAt: new Date("2026-01-02") },
    { id: "seller", email: "seller@ntpu.edu.tw", passwordHash: "hash", nickname: "Seller", avatarUrl: null, schoolId: school.id, school, year: 3, department: "Math", isVerified: true, isAdmin: false, isBlocked: false, createdAt: new Date("2026-01-03"), updatedAt: new Date("2026-01-04") }
  ];
  const products: Row[] = [
    { id: "active-product", userId: "seller", title: "Book", description: "Good", price: 100, category: ProductCategory.textbooks, status: ProductStatus.active, schoolId: school.id, school, user: users[1], images: [], createdAt: new Date("2026-01-05"), updatedAt: new Date("2026-01-06") },
    { id: "delisted-product", userId: "seller", title: "Hidden", description: "No", price: 20, category: ProductCategory.other, status: ProductStatus.delisted, schoolId: school.id, school, user: users[1], images: [], createdAt: new Date(), updatedAt: new Date() }
  ];
  const favorites: Row[] = [];
  const reviews: Row[] = [
    { id: "review-1", revieweeId: "seller", score: 5 },
    { id: "review-2", revieweeId: "seller", score: 3 }
  ];
  const transactions: Row[] = [
    { id: "tx-1", sellerId: "seller", status: TransactionStatus.completed },
    { id: "tx-2", sellerId: "seller", status: TransactionStatus.completed },
    { id: "tx-3", sellerId: "seller", status: TransactionStatus.cancelled }
  ];
  const pick = (row: Row | null, select?: Row): Row | null => {
    if (!row || !select) return row;
    return Object.fromEntries(Object.entries(select).filter(([, enabled]) => Boolean(enabled)).map(([key, enabled]) => [key, typeof enabled === "object" && row[key] ? { id: row[key].id, name: row[key].name } : row[key]]));
  };
  const decorateFavorite = (favorite: Row) => ({ ...favorite, product: products.find((product) => product.id === favorite.productId), seller: users.find((user) => user.id === favorite.sellerId) });
  return {
    $connect: jest.fn(),
    $disconnect: jest.fn(),
    schoolDomain: { findMany: jest.fn(async () => []) },
    upload: { updateMany: jest.fn(async ({ where }: { where: Row }) => ({ count: where.url === "https://cdn/avatar.png" ? 1 : 0 })) },
    user: {
      findUnique: jest.fn(async ({ where, select }: { where: Row; select?: Row }) => pick(users.find((user) => user.id === where.id || user.email === where.email) ?? null, select)),
      update: jest.fn(async ({ where, data, select }: { where: Row; data: Row; select?: Row }) => {
        const user = users.find((entry) => entry.id === where.id)!;
        Object.assign(user, data, { updatedAt: new Date("2026-02-01") });
        return pick(user, select);
      })
    },
    review: {
      aggregate: jest.fn(async ({ where }: { where: Row }) => {
        const rows = reviews.filter((review) => review.revieweeId === where.revieweeId);
        return { _avg: { score: rows.length ? rows.reduce((sum, review) => sum + review.score, 0) / rows.length : null }, _count: { score: rows.length } };
      })
    },
    transaction: { count: jest.fn(async ({ where }: { where: Row }) => transactions.filter((tx) => tx.sellerId === where.sellerId && tx.status === where.status).length) },
    product: { findUnique: jest.fn(async ({ where, select }: { where: Row; select?: Row }) => pick(products.find((product) => product.id === where.id) ?? null, select)) },
    favorite: {
      findFirst: jest.fn(async ({ where }: { where: Row }) => {
        const favorite = favorites.find((row) => row.userId === where.userId && (row.productId === where.productId || row.sellerId === where.sellerId));
        return favorite ? decorateFavorite(favorite) : null;
      }),
      create: jest.fn(async ({ data }: { data: Row }) => {
        const favorite = { id: `favorite-${++ids}`, createdAt: new Date("2026-03-01"), ...data };
        favorites.push(favorite);
        return decorateFavorite(favorite);
      }),
      deleteMany: jest.fn(async ({ where }: { where: Row }) => {
        const before = favorites.length;
        for (let index = favorites.length - 1; index >= 0; index--) if (favorites[index].userId === where.userId && (favorites[index].productId === where.productId || favorites[index].sellerId === where.sellerId)) favorites.splice(index, 1);
        return { count: before - favorites.length };
      }),
      findMany: jest.fn(async ({ where }: { where: Row }) => favorites.filter((favorite) => favorite.userId === where.userId).map(decorateFavorite))
    }
  };
}

describe("Profiles and favorites e2e", () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue(createPrismaMock())
      .overrideGuard(JwtAuthGuard)
      .useClass(TestAuthGuard)
      .overrideGuard(VerifiedGuard)
      .useValue({ canActivate: () => true })
      .compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(async () => app.close());

  it("returns and updates authenticated profile via upload-backed avatar URL", async () => {
    await request(app.getHttpServer()).get("/auth/me").expect(200).expect((res) => expect(res.body.user.email).toBe("buyer@ntpu.edu.tw"));
    await request(app.getHttpServer()).patch("/auth/me").send({ nickname: "New Buyer", year: 4, department: "EE", avatarUrl: "https://cdn/avatar.png" }).expect(200).expect((res) => {
      expect(res.body.user.nickname).toBe("New Buyer");
      expect(res.body.user.avatarUrl).toBe("https://cdn/avatar.png");
      expect(res.body.user.passwordHash).toBeUndefined();
    });
    await request(app.getHttpServer()).patch("/auth/me").send({ avatarUrl: "https://example.com/not-uploaded.png" }).expect(400);
  });

  it("returns public profile without private auth fields and with reputation", async () => {
    await request(app.getHttpServer()).get("/users/seller").expect(200).expect((res) => {
      expect(res.body.user.email).toBeUndefined();
      expect(res.body.user.passwordHash).toBeUndefined();
      expect(res.body.user.reputation).toEqual({ rating: 4, reviewCount: 2, tradeCount: 2, completionRate: 0.67 });
    });
  });

  it("favorites products and sellers idempotently, lists them, and rejects delisted products", async () => {
    const first = await request(app.getHttpServer()).post("/favorites/products/active-product").expect(201);
    const second = await request(app.getHttpServer()).post("/favorites/products/active-product").expect(201);
    expect(second.body.id).toBe(first.body.id);
    await request(app.getHttpServer()).post("/favorites/products/delisted-product").expect(400);
    await request(app.getHttpServer()).post("/favorites/sellers/seller").expect(201);
    await request(app.getHttpServer()).get("/favorites").expect(200).expect((res) => expect(res.body.data.map((item: Row) => item.type).sort()).toEqual(["product", "seller"]));
    await request(app.getHttpServer()).delete("/favorites/products/active-product").expect(200).expect({ ok: true });
    await request(app.getHttpServer()).delete("/favorites/products/active-product").expect(200).expect({ ok: true });
    await request(app.getHttpServer()).delete("/favorites/sellers/seller").expect(200).expect({ ok: true });
  });
});
