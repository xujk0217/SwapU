import { Controller, Get } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { Test } from "@nestjs/testing";
import { INestApplication } from "@nestjs/common";
import request from "supertest";
import { Verified } from "../src/common/decorators/verified.decorator";
import { DevMailService } from "../src/console/dev-mail.service";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/prisma/prisma.service";

@Controller("protected")
class ProtectedController {
  @Verified()
  @Get("verified")
  verifiedOnly() {
    return { ok: true };
  }
}

type UserRow = {
  id: string;
  email: string;
  passwordHash: string;
  nickname: string;
  schoolId: string;
  year?: number;
  department?: string;
  avatarUrl: string | null;
  isVerified: boolean;
  isAdmin: boolean;
  isBlocked: boolean;
  createdAt: Date;
  updatedAt: Date;
};

function createPrismaMock() {
  let ids = 0;
  const schools = [{ id: "school-ntpu", name: "NTPU", coordinate_lat: null, coordinate_lng: null, createdAt: new Date() }];
  const domains = [
    { id: "domain-ntpu", schoolId: "school-ntpu", domain: "ntpu.edu.tw", isActive: true, createdAt: new Date(), school: schools[0] },
    { id: "domain-disabled", schoolId: "school-ntpu", domain: "disabled.edu.tw", isActive: false, createdAt: new Date(), school: schools[0] }
  ];
  const users: UserRow[] = [];
  const codes: Array<{ id: string; userId: string; code: string; expiresAt: Date; usedAt: Date | null; createdAt: Date }> = [];
  const refreshTokens: Array<{ id: string; userId: string; tokenHash: string; expiresAt: Date; isRevoked: boolean; createdAt: Date }> = [];

  const matchesWhere = <T extends Record<string, unknown>>(row: T, where: Record<string, unknown>) =>
    Object.entries(where).every(([key, value]) => value === undefined || row[key] === value);

  return {
    data: { users, codes, refreshTokens, domains },
    $connect: jest.fn(),
    $disconnect: jest.fn(),
    schoolDomain: {
      findMany: jest.fn(async () => domains)
    },
    user: {
      findUnique: jest.fn(async ({ where, select }: { where: Partial<UserRow>; select?: Record<string, boolean> }) => {
        const user = users.find((entry) => matchesWhere(entry, where as Record<string, unknown>)) ?? null;
        if (!user || !select) return user;
        return Object.fromEntries(Object.entries(select).filter(([, enabled]) => enabled).map(([key]) => [key, user[key as keyof UserRow]]));
      }),
      create: jest.fn(async ({ data }: { data: Partial<UserRow> }) => {
        const user: UserRow = {
          id: `user-${++ids}`,
          email: data.email!,
          passwordHash: data.passwordHash!,
          nickname: data.nickname!,
          avatarUrl: null,
          schoolId: data.schoolId!,
          year: data.year,
          department: data.department,
          isVerified: false,
          isAdmin: false,
          isBlocked: false,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        users.push(user);
        return user;
      }),
      update: jest.fn(async ({ where, data }: { where: Partial<UserRow>; data: Partial<UserRow> }) => {
        const user = users.find((entry) => matchesWhere(entry, where as Record<string, unknown>));
        if (!user) throw new Error("user not found");
        Object.assign(user, data, { updatedAt: new Date() });
        return user;
      })
    },
    emailVerificationCode: {
      create: jest.fn(async ({ data }: { data: { userId: string; code: string; expiresAt: Date } }) => {
        const row = { id: `code-${++ids}`, usedAt: null, createdAt: new Date(), ...data };
        codes.push(row);
        return row;
      }),
      findMany: jest.fn(async ({ where }: { where: { userId: string; usedAt: null } }) =>
        codes.filter((code) => code.userId === where.userId && code.usedAt === null).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      ),
      update: jest.fn(async ({ where, data }: { where: { id: string }; data: { usedAt: Date } }) => {
        const row = codes.find((code) => code.id === where.id);
        if (!row) throw new Error("code not found");
        row.usedAt = data.usedAt;
        return row;
      })
    },
    refreshToken: {
      create: jest.fn(async ({ data }: { data: { userId: string; tokenHash: string; expiresAt: Date } }) => {
        const row = { id: `refresh-${++ids}`, isRevoked: false, createdAt: new Date(), ...data };
        refreshTokens.push(row);
        return row;
      }),
      findFirst: jest.fn(async ({ where, include }: { where: { tokenHash: string }; include?: { user: boolean } }) => {
        const row = refreshTokens.find((token) => token.tokenHash === where.tokenHash) ?? null;
        if (!row || !include?.user) return row;
        return { ...row, user: users.find((user) => user.id === row.userId)! };
      }),
      update: jest.fn(async ({ where, data }: { where: { id: string }; data: { isRevoked: boolean } }) => {
        const row = refreshTokens.find((token) => token.id === where.id);
        if (!row) throw new Error("refresh token not found");
        row.isRevoked = data.isRevoked;
        return row;
      }),
      updateMany: jest.fn(async ({ where, data }: { where: { userId?: string; tokenHash?: string }; data: { isRevoked: boolean } }) => {
        const rows = refreshTokens.filter((token) => matchesWhere(token, where as Record<string, unknown>));
        rows.forEach((token) => (token.isRevoked = data.isRevoked));
        return { count: rows.length };
      })
    }
  };
}

describe("Auth e2e", () => {
  let app: INestApplication;
  let prisma: ReturnType<typeof createPrismaMock>;
  const sentCodes = new Map<string, string>();

  beforeEach(async () => {
    process.env.JWT_SECRET = "test-secret";
    prisma = createPrismaMock();
    sentCodes.clear();
    const moduleRef = await Test.createTestingModule({ imports: [AppModule, JwtModule.register({})], controllers: [ProtectedController] })
      .overrideProvider(PrismaService)
      .useValue(prisma)
      .overrideProvider(DevMailService)
      .useValue({ sendVerificationCode: jest.fn(async (email: string, code: string) => sentCodes.set(email, code)) })
      .compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    if (app) await app.close();
  });

  it("registers, verifies, logs in, refreshes, logs out, and returns me", async () => {
    const email = "student@mail.ntpu.edu.tw";
    await request(app.getHttpServer()).post("/auth/register").send({ email, password: "password123", nickname: "Student" }).expect(201);
    expect(sentCodes.get(email)).toMatch(/^\d{6}$/);
    expect(prisma.data.codes[0].code).not.toBe(sentCodes.get(email));

    await request(app.getHttpServer()).get("/protected/verified").expect(401);
    const loginBeforeVerify = await request(app.getHttpServer()).post("/auth/login").send({ email, password: "password123" }).expect(201);
    await request(app.getHttpServer()).get("/protected/verified").set("Authorization", `Bearer ${loginBeforeVerify.body.accessToken}`).expect(403);

    await request(app.getHttpServer()).post("/auth/verify-email").send({ email, code: sentCodes.get(email) }).expect(201);
    const login = await request(app.getHttpServer()).post("/auth/login").send({ email, password: "password123" }).expect(201);
    await request(app.getHttpServer()).get("/auth/me").set("Authorization", `Bearer ${login.body.accessToken}`).expect(200);
    await request(app.getHttpServer()).get("/protected/verified").set("Authorization", `Bearer ${login.body.accessToken}`).expect(200);

    const refreshed = await request(app.getHttpServer()).post("/auth/refresh").send({ refreshToken: login.body.refreshToken }).expect(201);
    expect(refreshed.body.refreshToken).not.toBe(login.body.refreshToken);
    await request(app.getHttpServer()).post("/auth/logout").send({ refreshToken: refreshed.body.refreshToken }).expect(201);
    await request(app.getHttpServer()).post("/auth/refresh").send({ refreshToken: refreshed.body.refreshToken }).expect(401);
  });

  it("rejects invalid and disabled domains plus duplicate email", async () => {
    await request(app.getHttpServer()).post("/auth/register").send({ email: "a@example.com", password: "password123", nickname: "A" }).expect(400);
    await request(app.getHttpServer()).post("/auth/register").send({ email: "a@disabled.edu.tw", password: "password123", nickname: "A" }).expect(403);
    await request(app.getHttpServer()).post("/auth/register").send({ email: "a@ntpu.edu.tw", password: "password123", nickname: "A" }).expect(201);
    await request(app.getHttpServer()).post("/auth/register").send({ email: "a@ntpu.edu.tw", password: "password123", nickname: "A" }).expect(409);
  });

  it("rejects expired code, replayed code, invalid credentials, and refresh reuse", async () => {
    const email = "student@gm.ntpu.edu.tw";
    await request(app.getHttpServer()).post("/auth/register").send({ email, password: "password123", nickname: "Student" }).expect(201);
    prisma.data.codes[0].expiresAt = new Date(Date.now() - 1_000);
    await request(app.getHttpServer()).post("/auth/verify-email").send({ email, code: sentCodes.get(email) }).expect(400);

    await request(app.getHttpServer()).post("/auth/register").send({ email: "other@ntpu.edu.tw", password: "password123", nickname: "Other" }).expect(201);
    const otherCode = sentCodes.get("other@ntpu.edu.tw");
    await request(app.getHttpServer()).post("/auth/verify-email").send({ email: "other@ntpu.edu.tw", code: otherCode }).expect(201);
    await request(app.getHttpServer()).post("/auth/verify-email").send({ email: "other@ntpu.edu.tw", code: otherCode }).expect(400);
    await request(app.getHttpServer()).post("/auth/login").send({ email: "other@ntpu.edu.tw", password: "bad-password" }).expect(401);

    const login = await request(app.getHttpServer()).post("/auth/login").send({ email: "other@ntpu.edu.tw", password: "password123" }).expect(201);
    await request(app.getHttpServer()).post("/auth/refresh").send({ refreshToken: login.body.refreshToken }).expect(201);
    await request(app.getHttpServer()).post("/auth/refresh").send({ refreshToken: login.body.refreshToken }).expect(401);
    expect(prisma.data.refreshTokens.every((token) => token.isRevoked)).toBe(true);
  });
});
