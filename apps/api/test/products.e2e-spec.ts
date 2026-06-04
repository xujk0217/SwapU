import { CanActivate, ExecutionContext, INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { ProductCategory, ProductStatus } from "@prisma/client";
import request from "supertest";
import { AdminGuard } from "../src/common/guards/admin.guard";
import { JwtAuthGuard } from "../src/common/guards/jwt-auth.guard";
import { VerifiedGuard } from "../src/common/guards/verified.guard";
import { ProductsModule } from "../src/modules/products/products.module";
import { PrismaService } from "../src/prisma/prisma.service";

type Row = Record<string, any>;

class TestAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    const token = request.headers.authorization?.replace("Bearer ", "") ?? "seller";
    request.user = token === "admin" ? { id: "admin", schoolId: "school-a", isAdmin: true, isVerified: true } : token === "other" ? { id: "other", schoolId: "school-b", isAdmin: false, isVerified: true } : { id: "seller", schoolId: "school-a", isAdmin: false, isVerified: true };
    return true;
  }
}

function createPrismaMock() {
  let ids = 0;
  const schools: Row[] = [
    { id: "school-a", name: "A", coordinate_lat: 25.0, coordinate_lng: 121.0 },
    { id: "school-b", name: "B", coordinate_lat: 25.004, coordinate_lng: 121.0 },
    { id: "school-c", name: "C", coordinate_lat: 25.04, coordinate_lng: 121.0 }
  ];
  const users: Row[] = [
    { id: "seller", nickname: "Seller", avatarUrl: null },
    { id: "other", nickname: "Other", avatarUrl: null }
  ];
  const products: Row[] = [];
  const images: Row[] = [];
  const uploads: Row[] = [{ key: "k1", url: "https://cdn/item.png" }, { key: "k2", url: "https://cdn/item2.png" }];
  const decorate = (product: Row) => ({ ...product, school: schools.find((school) => school.id === product.schoolId), user: users.find((user) => user.id === product.userId), images: images.filter((image) => image.productId === product.id).sort((a, b) => a.order - b.order) });
  const matches = (product: Row, where: Row = {}) => {
    if (where.id && product.id !== where.id) return false;
    if (where.schoolId && product.schoolId !== where.schoolId) return false;
    if (where.category && product.category !== where.category) return false;
    if (typeof where.status === "string" && product.status !== where.status) return false;
    if (where.status?.in && !where.status.in.includes(product.status)) return false;
    if (where.price?.gte !== undefined && Number(product.price) < where.price.gte) return false;
    if (where.price?.lte !== undefined && Number(product.price) > where.price.lte) return false;
    if (where.OR) {
      const term = where.OR[0].title.contains.toLowerCase();
      if (!product.title.toLowerCase().includes(term) && !product.description.toLowerCase().includes(term)) return false;
    }
    return true;
  };
  return {
    data: { products, images, uploads },
    $connect: jest.fn(),
    $disconnect: jest.fn(),
    school: { findUnique: jest.fn(async ({ where }: { where: Row }) => schools.find((school) => school.id === where.id) ?? null) },
    upload: { findMany: jest.fn(async ({ where }: { where: Row }) => uploads.filter((upload) => where.key.in.includes(upload.key))), updateMany: jest.fn(async () => ({ count: 1 })) },
    productImage: {
      count: jest.fn(async ({ where }: { where: Row }) => images.filter((image) => image.productId === where.productId).length),
      createMany: jest.fn(async ({ data }: { data: Row[] }) => {
        images.push(...data.map((image) => ({ id: `image-${++ids}`, ...image })));
        return { count: data.length };
      })
    },
    product: {
      create: jest.fn(async ({ data }: { data: Row }) => {
        const product = { id: `product-${++ids}`, status: ProductStatus.active, createdAt: new Date(Date.now() + ids), updatedAt: new Date(), ...data };
        products.push(product);
        images.push(...(data.images?.create ?? []).map((image: Row) => ({ id: `image-${++ids}`, productId: product.id, ...image })));
        return decorate(product);
      }),
      findUnique: jest.fn(async ({ where }: { where: Row }) => products.find((product) => product.id === where.id) ?? null),
      findFirst: jest.fn(async ({ where }: { where: Row }) => {
        const product = products.find((entry) => matches(entry, where));
        return product ? decorate(product) : null;
      }),
      findMany: jest.fn(async ({ where, orderBy }: { where: Row; orderBy: Row[] }) => {
        const rows = products.filter((product) => matches(product, where));
        if (orderBy?.[0]?.price === "asc") rows.sort((a, b) => Number(a.price) - Number(b.price));
        else rows.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        return rows.map(decorate);
      }),
      update: jest.fn(async ({ where, data }: { where: Row; data: Row }) => {
        const product = products.find((entry) => entry.id === where.id);
        if (!product) throw new Error("missing");
        Object.assign(product, Object.fromEntries(Object.entries(data).filter(([, value]) => value !== undefined)), { updatedAt: new Date() });
        return decorate(product);
      })
    },
    adminAuditLog: { create: jest.fn(async ({ data }: { data: Row }) => data) }
  };
}

describe("Products e2e", () => {
  let app: INestApplication;
  let prisma: ReturnType<typeof createPrismaMock>;

  beforeEach(async () => {
    prisma = createPrismaMock();
    const moduleRef = await Test.createTestingModule({ imports: [ProductsModule] })
      .overrideProvider(PrismaService)
      .useValue(prisma)
      .overrideGuard(JwtAuthGuard)
      .useClass(TestAuthGuard)
      .overrideGuard(VerifiedGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(AdminGuard)
      .useClass(TestAuthGuard)
      .compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(async () => app.close());

  it("creates, reads, edits, links images, and delists seller products without GPS fields", async () => {
    const created = await request(app.getHttpServer()).post("/products").send({ title: "Calculus Book", description: "Textbook", price: 100, category: ProductCategory.textbooks, imageKeys: ["k1"] }).expect(201);
    expect(created.body.schoolId).toBe("school-a");
    expect(JSON.stringify(created.body)).not.toMatch(/coordinate_|address|latitude|longitude/);
    await request(app.getHttpServer()).post(`/products/${created.body.id}/images`).send({ imageKeys: ["k2"] }).expect(201).expect({ count: 2 });
    await request(app.getHttpServer()).patch(`/products/${created.body.id}`).send({ price: 80 }).expect(200).expect((res) => expect(res.body.price).toBe(80));
    await request(app.getHttpServer()).get(`/products/${created.body.id}`).expect(200);
    await request(app.getHttpServer()).delete(`/products/${created.body.id}`).expect(200).expect((res) => expect(res.body.status).toBe(ProductStatus.delisted));
    await request(app.getHttpServer()).get(`/products/${created.body.id}`).expect(404);
  });

  it("searches active listings with filters, sorts, distance bands, and hidden status defaults", async () => {
    prisma.data.products.push(
      { id: "near", userId: "seller", schoolId: "school-b", title: "iPad", description: "electronics tablet", price: 200, category: ProductCategory.electronics, status: ProductStatus.active, createdAt: new Date(3), updatedAt: new Date() },
      { id: "far", userId: "other", schoolId: "school-c", title: "iPad Pro", description: "tablet", price: 100, category: ProductCategory.electronics, status: ProductStatus.active, createdAt: new Date(2), updatedAt: new Date() },
      { id: "sold", userId: "seller", schoolId: "school-a", title: "iPad sold", description: "tablet", price: 50, category: ProductCategory.electronics, status: ProductStatus.sold, createdAt: new Date(1), updatedAt: new Date() }
    );
    const filtered = await request(app.getHttpServer()).get("/products").query({ query: "ipad", category: "electronics", minPrice: 50, maxPrice: 250, schoolId: "school-a", distanceBand: "1km", sortBy: "school-distance" }).expect(200);
    expect(filtered.body.data.map((item: Row) => item.id)).toEqual(["near"]);
    expect(JSON.stringify(filtered.body)).not.toMatch(/coordinate_|address|latitude|longitude/);
    const cheapest = await request(app.getHttpServer()).get("/products").query({ query: "ipad", sortBy: "cheapest", status: "sold" }).expect(200);
    expect(cheapest.body.data.map((item: Row) => item.id)).toEqual(["sold"]);
  });

  it("rejects invalid transitions and non-seller writes, while admin can takedown", async () => {
    const created = await request(app.getHttpServer()).post("/products").send({ title: "Chair", description: "Furniture", price: 300, category: ProductCategory.furniture }).expect(201);
    await request(app.getHttpServer()).patch(`/products/${created.body.id}`).set("Authorization", "Bearer other").send({ price: 1 }).expect(403);
    await request(app.getHttpServer()).patch(`/products/${created.body.id}`).send({ status: ProductStatus.sold }).expect(409);
    await request(app.getHttpServer()).patch(`/products/${created.body.id}`).send({ status: ProductStatus.reserved }).expect(200);
    await request(app.getHttpServer()).patch(`/products/${created.body.id}`).send({ status: ProductStatus.active }).expect(200);
    await request(app.getHttpServer()).patch(`/products/${created.body.id}/takedown`).set("Authorization", "Bearer admin").send({ reason: "policy" }).expect(200).expect((res) => expect(res.body.status).toBe(ProductStatus.delisted));
  });
});
