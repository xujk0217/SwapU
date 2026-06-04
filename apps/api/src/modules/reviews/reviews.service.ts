import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { TransactionStatus } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { NotificationsService } from "../notifications/notifications.service";
import { UsersService } from "../users/users.service";

type Actor = { id: string };
type CreateReviewBody = { score: number; comment?: string | null };

const reviewInclude = { reviewer: true, reviewee: true, transaction: true };
const conflict = (code: string, message: string) => new ConflictException({ code, message });

@Injectable()
export class ReviewsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly users: UsersService,
    private readonly notifications: NotificationsService
  ) {}

  async create(transactionId: string, body: CreateReviewBody, reviewer: Actor) {
    const score = Number(body.score);
    if (!Number.isInteger(score) || score < 1 || score > 5) throw new BadRequestException("Review score must be an integer from 1 to 5");
    const transaction = await this.prisma.transaction.findUnique({ where: { id: transactionId } });
    if (!transaction) throw new NotFoundException("Transaction not found");
    if (transaction.status !== TransactionStatus.completed) throw conflict("TRANSACTION_NOT_COMPLETED", "Review requires a completed transaction");
    if (reviewer.id !== transaction.buyerId && reviewer.id !== transaction.sellerId) throw new ForbiddenException("Only transaction parties can review");
    const revieweeId = reviewer.id === transaction.buyerId ? transaction.sellerId : transaction.buyerId;
    if (revieweeId === reviewer.id) throw conflict("SELF_REVIEW", "Self-review is not allowed");
    const existing = await this.prisma.review.findFirst({ where: { transactionId, reviewerId: reviewer.id } });
    if (existing) throw conflict("DUPLICATE_REVIEW", "Reviewer already reviewed this transaction");
    const review = await this.prisma.review.create({ data: { transactionId, reviewerId: reviewer.id, revieweeId, score, comment: body.comment?.trim() || null }, include: reviewInclude });
    await this.notifications.notifyReviewReceived({ revieweeId, reviewerId: reviewer.id, reviewId: review.id, transactionId, score });
    return this.toReviewResponse(review);
  }

  async listForUser(userId: string) {
    await this.users.getPublicProfile(userId);
    const [rows, reputation] = await Promise.all([
      this.prisma.review.findMany({ where: { revieweeId: userId }, orderBy: { createdAt: "desc" }, include: reviewInclude }),
      this.users.getReputation(userId)
    ]);
    return { data: rows.map((row: any) => this.toReviewResponse(row)), reputation };
  }

  private toReviewResponse(review: any) {
    return {
      id: review.id,
      transactionId: review.transactionId,
      reviewerId: review.reviewerId,
      revieweeId: review.revieweeId,
      score: review.score,
      comment: review.comment,
      createdAt: review.createdAt,
      reviewer: review.reviewer ? { id: review.reviewer.id, nickname: review.reviewer.nickname, avatarUrl: review.reviewer.avatarUrl } : undefined,
      reviewee: review.reviewee ? { id: review.reviewee.id, nickname: review.reviewee.nickname, avatarUrl: review.reviewee.avatarUrl } : undefined
    };
  }
}
