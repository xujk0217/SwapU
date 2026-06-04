import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { ReportReason, ReportTargetType } from "@prisma/client";
import type { AuthUser } from "../../common/auth.types";
import { PrismaService } from "../../prisma/prisma.service";

export type CreateReportBody = {
  targetType: ReportTargetType;
  targetId: string;
  reason: ReportReason;
  description?: string;
};

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(body: CreateReportBody, reporter: Pick<AuthUser, "id">) {
    this.assertCreateBody(body);
    await this.assertTargetExists(body.targetType, body.targetId);
    const report = await this.prisma.report.create({
      data: {
        reporterId: reporter.id,
        targetType: body.targetType,
        targetId: body.targetId,
        reason: body.reason,
        description: body.description?.trim() ?? ""
      }
    });
    return this.toReportResponse(report);
  }

  private assertCreateBody(body: CreateReportBody): void {
    if (!Object.values(ReportTargetType).includes(body.targetType)) throw new BadRequestException("Unsupported report target type");
    if (!Object.values(ReportReason).includes(body.reason)) throw new BadRequestException("Unsupported report reason");
    if (!body.targetId?.trim()) throw new BadRequestException("Report targetId is required");
    if (body.description !== undefined && typeof body.description !== "string") throw new BadRequestException("Report description must be a string");
  }

  private async assertTargetExists(targetType: ReportTargetType, targetId: string): Promise<void> {
    const target =
      targetType === ReportTargetType.user
        ? await this.prisma.user.findUnique({ where: { id: targetId }, select: { id: true } })
        : targetType === ReportTargetType.product
          ? await this.prisma.product.findUnique({ where: { id: targetId }, select: { id: true } })
          : await this.prisma.message.findUnique({ where: { id: targetId }, select: { id: true } });
    if (!target) throw new NotFoundException("Report target not found");
  }

  toReportResponse(report: any) {
    return {
      id: report.id,
      reporterId: report.reporterId,
      targetType: report.targetType,
      targetId: report.targetId,
      reason: report.reason,
      description: report.description,
      status: report.status,
      resolvedById: report.resolvedById ?? null,
      resolvedAt: report.resolvedAt ?? null,
      createdAt: report.createdAt
    };
  }
}
