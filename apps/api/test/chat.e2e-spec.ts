import { INestApplication } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Test } from "@nestjs/testing";
import { MessageStatus, MessageType } from "@prisma/client";
import { io, Socket } from "socket.io-client";
import request from "supertest";
import { ChatModule } from "../src/modules/chat/chat.module";
import { PrismaService } from "../src/prisma/prisma.service";

type Row = Record<string, any>;

function createPrismaMock() {
  let ids = 0;
  const users: Row[] = [
    { id: "buyer", email: "buyer@ntu.edu.tw", schoolId: "school", isVerified: true, isAdmin: false, isBlocked: false },
    { id: "seller", email: "seller@ntu.edu.tw", schoolId: "school", isVerified: true, isAdmin: false, isBlocked: false },
    { id: "stranger", email: "stranger@ntu.edu.tw", schoolId: "school", isVerified: true, isAdmin: false, isBlocked: false },
    { id: "blocked", email: "blocked@ntu.edu.tw", schoolId: "school", isVerified: true, isAdmin: false, isBlocked: true }
  ];
  const products: Row[] = [{ id: "product", userId: "seller", title: "Bike", price: 1200, images: [{ imageUrl: "https://cdn/bike.png", order: 0 }] }];
  const chats: Row[] = [{ id: "blocked-chat", productId: "product", buyerId: "blocked", sellerId: "seller", status: "active", createdAt: new Date(1) }];
  const messages: Row[] = [{ id: "old", chatId: "blocked-chat", senderId: "seller", type: MessageType.text, content: "old", status: MessageStatus.sent, createdAt: new Date(1) }];
  const decorateChat = (chat: Row) => ({ ...chat, product: products.find((product) => product.id === chat.productId), buyer: users.find((user) => user.id === chat.buyerId), seller: users.find((user) => user.id === chat.sellerId) });
  return {
    data: { users, products, chats, messages },
    $connect: jest.fn(),
    $disconnect: jest.fn(),
    user: { findUnique: jest.fn(async ({ where }: { where: Row }) => users.find((user) => user.id === where.id) ?? null) },
    product: { findUnique: jest.fn(async ({ where }: { where: Row }) => products.find((product) => product.id === where.id) ?? null) },
    upload: { findUnique: jest.fn(async () => null), findMany: jest.fn(async () => []), updateMany: jest.fn(async () => ({ count: 0 })) },
    chat: {
      upsert: jest.fn(async ({ where, create }: { where: Row; create: Row }) => {
        const key = where.productId_buyerId_sellerId;
        let chat = chats.find((row) => row.productId === key.productId && row.buyerId === key.buyerId && row.sellerId === key.sellerId);
        if (!chat) {
          chat = { id: `chat-${++ids}`, status: "active", createdAt: new Date(Date.now() + ids), ...create };
          chats.push(chat);
        }
        return decorateChat(chat);
      }),
      findMany: jest.fn(async ({ where }: { where: Row }) => chats.filter((chat) => where.OR.some((cond: Row) => chat.buyerId === cond.buyerId || chat.sellerId === cond.sellerId)).map((chat) => ({ ...decorateChat(chat), messages: messages.filter((message) => message.chatId === chat.id).slice(-1) }))),
      findFirst: jest.fn(async ({ where }: { where: Row }) => {
        const chat = chats.find((row) => row.id === where.id && where.OR.some((cond: Row) => row.buyerId === cond.buyerId || row.sellerId === cond.sellerId));
        return chat ? decorateChat(chat) : null;
      })
    },
    message: {
      create: jest.fn(async ({ data }: { data: Row }) => {
        const row = { id: `message-${++ids}`, createdAt: new Date(Date.now() + ids), imageUrl: null, productSnapshot: null, ...data };
        messages.push(row);
        return { ...row, sender: users.find((user) => user.id === row.senderId) };
      }),
      findMany: jest.fn(async ({ where, take }: { where: Row; take: number }) => messages.filter((message) => message.chatId === where.chatId).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, take)),
      updateMany: jest.fn(async ({ where, data }: { where: Row; data: Row }) => {
        const rows = messages.filter((message) => message.chatId === where.chatId && message.senderId !== where.senderId.not && message.status === where.status);
        rows.forEach((message) => Object.assign(message, data));
        return { count: rows.length };
      })
    }
  };
}

describe("Chat e2e", () => {
  let app: INestApplication;
  let prisma: ReturnType<typeof createPrismaMock>;
  let jwt: JwtService;

  beforeEach(async () => {
    process.env.JWT_SECRET = "chat-test-secret";
    prisma = createPrismaMock();
    const moduleRef = await Test.createTestingModule({ imports: [ChatModule] }).overrideProvider(PrismaService).useValue(prisma).compile();
    app = moduleRef.createNestApplication();
    await app.init();
    jwt = app.get(JwtService);
  });

  afterEach(async () => app.close());

  const token = async (sub: string) => jwt.signAsync({ sub, email: `${sub}@ntu.edu.tw` }, { secret: process.env.JWT_SECRET, algorithm: "HS256" });

  it("creates a chat, sends realtime text, lists messages, and marks read", async () => {
    const buyerToken = await token("buyer");
    const sellerToken = await token("seller");
    const created = await request(app.getHttpServer()).post("/chats").set("Authorization", `Bearer ${buyerToken}`).send({ productId: "product" }).expect(201);
    await request(app.getHttpServer()).post(`/chats/${created.body.id}/messages`).set("Authorization", `Bearer ${buyerToken}`).send({ type: "quick_reply", content: "還在嗎？" }).expect(201);

    await app.listen(0);
    const url = await app.getUrl();
    const buyerSocket = io(`${url}/chat`, { auth: { token: buyerToken }, transports: ["websocket"] });
    const sellerSocket = io(`${url}/chat`, { auth: { token: sellerToken }, transports: ["websocket"] });
    await Promise.all([onceConnect(buyerSocket), onceConnect(sellerSocket)]);
    await Promise.all([emitAck(buyerSocket, "join_room", { chatId: created.body.id }), emitAck(sellerSocket, "join_room", { chatId: created.body.id })]);
    const delivered = onceEvent<Row>(sellerSocket, "message");
    await emitAck(buyerSocket, "send_message", { chatId: created.body.id, type: "text", content: "hello" });
    await expect(delivered).resolves.toMatchObject({ content: "hello", status: MessageStatus.sent });
    await emitAck(sellerSocket, "mark_read", { chatId: created.body.id });
    await request(app.getHttpServer()).get(`/chats/${created.body.id}/messages`).set("Authorization", `Bearer ${sellerToken}`).expect(200).expect((res) => expect(res.body.data.length).toBeGreaterThan(0));
    buyerSocket.close();
    sellerSocket.close();
  });

  it("rejects arbitrary room access and missing JWT", async () => {
    const buyerToken = await token("buyer");
    const strangerToken = await token("stranger");
    const created = await request(app.getHttpServer()).post("/chats").set("Authorization", `Bearer ${buyerToken}`).send({ productId: "product" }).expect(201);
    await request(app.getHttpServer()).get(`/chats/${created.body.id}/messages`).expect(401);
    await request(app.getHttpServer()).get(`/chats/${created.body.id}/messages`).set("Authorization", `Bearer ${strangerToken}`).expect(403);
  });

  it("keeps old chats readable for blocked users but prevents sending", async () => {
    const blockedToken = await token("blocked");
    await request(app.getHttpServer()).get("/chats/blocked-chat/messages").set("Authorization", `Bearer ${blockedToken}`).expect(200).expect((res) => expect(res.body.data[0].content).toBe("old"));
    await request(app.getHttpServer()).post("/chats/blocked-chat/messages").set("Authorization", `Bearer ${blockedToken}`).send({ type: "text", content: "new" }).expect(403);
  });
});

function onceConnect(socket: Socket) {
  return new Promise<void>((resolve, reject) => {
    socket.once("connect", () => resolve());
    socket.once("connect_error", reject);
  });
}

function onceEvent<T>(socket: Socket, event: string) {
  return new Promise<T>((resolve) => socket.once(event, resolve));
}

function emitAck<T = Row>(socket: Socket, event: string, body: Row) {
  return new Promise<T>((resolve, reject) => socket.emit(event, body, (response: T | { status?: string; message?: string }) => (response && "status" in response && response.status === "error" ? reject(new Error(response.message)) : resolve(response as T))));
}
