import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { TransactionStatus } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { UploadService } from "../upload/upload.service";

export type UpdateMeBody = { nickname?: string; year?: number | null; department?: string | null; avatarUrl?: string | null };

const privateUserSelect = {
  id: true,
  email: true,
  nickname: true,
  avatarUrl: true,
  schoolId: true,
  school: { select: { id: true, name: true } },
  year: true,
  department: true,
  isVerified: true,
  isAdmin: true,
  isBlocked: true,
  createdAt: true,
  updatedAt: true
};

const publicUserSelect = {
  id: true,
  nickname: true,
  avatarUrl: true,
  school: { select: { id: true, name: true } },
  createdAt: true
};

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly uploads: UploadService
  ) {}

  async findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        nickname: true,
        avatarUrl: true,
        schoolId: true,
        year: true,
        department: true,
        isVerified: true,
        isAdmin: true,
        isBlocked: true,
        createdAt: true,
        updatedAt: true
      }
    });
  }

  async findProfile(id: string) {
    return this.findById(id);
  }

  async getMe(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id }, select: privateUserSelect });
    if (!user) throw new UnauthorizedException("User is unavailable");
    return { user };
  }

  async updateMe(id: string, body: UpdateMeBody) {
    const data: UpdateMeBody = {};
    if (body.nickname !== undefined) {
      const nickname = body.nickname.trim();
      if (!nickname) throw new BadRequestException("Nickname is required");
      data.nickname = nickname;
    }
    if (body.year !== undefined) data.year = body.year;
    if (body.department !== undefined) data.department = body.department?.trim() || null;
    if (body.avatarUrl !== undefined) {
      if (body.avatarUrl) await this.uploads.markUsedByUrl(body.avatarUrl);
      data.avatarUrl = body.avatarUrl;
    }
    const user = await this.prisma.user.update({ where: { id }, data, select: privateUserSelect });
    return { user };
  }

  async getPublicProfile(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id }, select: publicUserSelect });
    if (!user) throw new NotFoundException("User not found");
    return { user: { ...user, reputation: await this.getReputation(id) } };
  }

  async getReputation(userId: string) {
    const [reviewStats, completed, cancelled] = await Promise.all([
      this.prisma.review.aggregate({ where: { revieweeId: userId }, _avg: { score: true }, _count: { score: true } }),
      this.prisma.transaction.count({ where: { sellerId: userId, status: TransactionStatus.completed } }),
      this.prisma.transaction.count({ where: { sellerId: userId, status: TransactionStatus.cancelled } })
    ]);
    const denominator = completed + cancelled;
    return {
      rating: reviewStats._count.score === 0 ? null : Number(reviewStats._avg.score?.toFixed(2)),
      reviewCount: reviewStats._count.score,
      tradeCount: completed,
      completionRate: denominator === 0 ? null : Number((completed / denominator).toFixed(2))
    };
  }
}
