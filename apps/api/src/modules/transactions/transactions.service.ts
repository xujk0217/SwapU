import { ConflictException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { ProductStatus, TransactionStatus } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { NotificationsService } from "../notifications/notifications.service";

type Actor = { id: string };
type ReserveBody = { buyerId: string };
type SellBody = { buyerId?: string };

const txInclude = { product: true, buyer: true, seller: true };

const conflict = (code: string, message: string) => new ConflictException({ code, message });

@Injectable()
export class TransactionsService {
  constructor(private readonly prisma: PrismaService, private readonly notifications: NotificationsService) {}

  async reserve(productId: string, body: ReserveBody, seller: Actor) {
    if (body.buyerId === seller.id) throw conflict("SELF_RESERVATION", "Seller cannot reserve their own product as buyer");
    const product = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!product) throw new NotFoundException("Product not found");
    this.assertSeller(product.userId, seller.id);
    if (product.status !== ProductStatus.active) throw conflict("INVALID_PRODUCT_TRANSITION", `Product must be active to reserve; current status is ${product.status}`);
    const buyer = await this.prisma.user.findUnique({ where: { id: body.buyerId }, select: { id: true, isBlocked: true } });
    if (!buyer || buyer.isBlocked) throw new NotFoundException("Buyer not found");
    return this.prisma.$transaction(async (tx) => {
      await tx.product.update({ where: { id: productId }, data: { status: ProductStatus.reserved } });
      const transaction = await tx.transaction.create({ data: { productId, buyerId: body.buyerId, sellerId: seller.id, status: TransactionStatus.reserved }, include: txInclude });
      return this.toTransactionResponse(transaction);
    });
  }

  async unreserve(productId: string, seller: Actor) {
    const product = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!product) throw new NotFoundException("Product not found");
    this.assertSeller(product.userId, seller.id);
    if (product.status !== ProductStatus.reserved) throw conflict("INVALID_PRODUCT_TRANSITION", `Product must be reserved to unreserve; current status is ${product.status}`);
    const transaction = await this.findCurrentProductTransaction(productId);
    if (!transaction || transaction.status !== TransactionStatus.reserved) throw conflict("INVALID_TRANSACTION_TRANSITION", "No reserved transaction can be cancelled");
    return this.prisma.$transaction(async (tx) => {
      const cancelled = await tx.transaction.update({ where: { id: transaction.id }, data: { status: TransactionStatus.cancelled }, include: txInclude });
      await tx.product.update({ where: { id: productId }, data: { status: ProductStatus.active } });
      return this.toTransactionResponse(cancelled);
    });
  }

  async sell(productId: string, body: SellBody, seller: Actor) {
    const product = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!product) throw new NotFoundException("Product not found");
    this.assertSeller(product.userId, seller.id);
    if (product.status !== ProductStatus.reserved) throw conflict("INVALID_PRODUCT_TRANSITION", `Product must be reserved to sell; current status is ${product.status}`);
    const transaction = await this.findCurrentProductTransaction(productId);
    if (!transaction || transaction.status !== TransactionStatus.reserved) throw conflict("INVALID_TRANSACTION_TRANSITION", "No reserved transaction can be sold");
    if (body.buyerId && body.buyerId !== transaction.buyerId) throw conflict("BUYER_MISMATCH", "Product is reserved for a different buyer");
    const response = await this.prisma.$transaction(async (tx) => {
      const sold = await tx.transaction.update({ where: { id: transaction.id }, data: { status: TransactionStatus.sold }, include: txInclude });
      await tx.product.update({ where: { id: productId }, data: { status: ProductStatus.sold } });
      return this.toTransactionResponse(sold);
    });
    await this.notifications.notifyProductSold({ buyerId: transaction.buyerId, sellerId: seller.id, transactionId: transaction.id, productId, productTitle: product.title });
    return response;
  }

  async complete(transactionId: string, buyer: Actor) {
    const transaction = await this.prisma.transaction.findUnique({ where: { id: transactionId }, include: { product: true } });
    if (!transaction) throw new NotFoundException("Transaction not found");
    if (transaction.buyerId !== buyer.id) throw new ForbiddenException("Only the selected buyer can complete this transaction");
    if (transaction.status !== TransactionStatus.sold) throw conflict("INVALID_TRANSACTION_TRANSITION", `Transaction must be sold to complete; current status is ${transaction.status}`);
    const response = await this.prisma.$transaction(async (tx) => {
      const completed = await tx.transaction.update({ where: { id: transactionId }, data: { status: TransactionStatus.completed }, include: txInclude });
      await tx.product.update({ where: { id: completed.productId }, data: { status: ProductStatus.completed } });
      return this.toTransactionResponse(completed);
    });
    const productTitle = transaction.product?.title ?? "Product";
    await Promise.all([
      this.notifications.notifyTransactionComplete({ userId: transaction.buyerId, transactionId, productId: transaction.productId, productTitle }),
      this.notifications.notifyTransactionComplete({ userId: transaction.sellerId, transactionId, productId: transaction.productId, productTitle })
    ]);
    return response;
  }

  private async findCurrentProductTransaction(productId: string) {
    const rows = await this.prisma.transaction.findMany({ where: { productId, status: { in: [TransactionStatus.reserved, TransactionStatus.sold] } }, orderBy: { createdAt: "desc" }, take: 1 });
    return rows[0] ?? null;
  }

  private assertSeller(productSellerId: string, actorId: string): void {
    if (productSellerId !== actorId) throw new ForbiddenException("Only the seller can manage this transaction");
  }

  private toTransactionResponse(transaction: any) {
    return {
      id: transaction.id,
      productId: transaction.productId,
      buyerId: transaction.buyerId,
      sellerId: transaction.sellerId,
      status: transaction.status,
      createdAt: transaction.createdAt,
      updatedAt: transaction.updatedAt
    };
  }
}
