import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { ProductStatus, ReportStatus } from "@prisma/client";
import type { AuthUser } from "../../common/auth.types";
import { PrismaService } from "../../prisma/prisma.service";
import { NotificationsService } from "../notifications/notifications.service";

export type ResolveReportBody = { resolution: "resolved" | "dismissed"; reason?: string };

type TxClient = Parameters<Parameters<PrismaService["$transaction"]>[0]>[0];

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService, private readonly notifications: NotificationsService) {}

  async listPendingReports() {
    const rows = await this.prisma.report.findMany({ where: { status: ReportStatus.pending }, orderBy: { createdAt: "asc" }, include: { reporter: true, resolvedBy: true } });
    return rows.map((report: any) => this.toReportResponse(report));
  }

  async resolveReport(reportId: string, body: ResolveReportBody, actor: Pick<AuthUser, "id">) {
    const status = this.normalizeResolution(body.resolution);
    const response = await this.prisma.$transaction(async (tx) => {
      const report = await tx.report.findUnique({ where: { id: reportId } });
      if (!report) throw new NotFoundException("Report not found");
      if (report.status !== ReportStatus.pending) throw new ConflictException("Report is already resolved");
      const updated = await tx.report.update({ where: { id: reportId }, data: { status, resolvedById: actor.id, resolvedAt: new Date() } });
      await this.audit(tx, actor.id, status === ReportStatus.resolved ? "report_resolve" : "report_dismiss", "report", reportId, body.reason ?? status);
      return this.toReportResponse(updated);
    });
    await this.notifications.notifyReportResolved({ reporterId: response.reporterId, reportId: response.id, status: response.status });
    return response;
  }

  async setUserBlocked(userId: string, isBlocked: boolean, actor: Pick<AuthUser, "id">, reason?: string) {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.user.findUnique({ where: { id: userId } });
      if (!existing) throw new NotFoundException("User not found");
      const updated = await tx.user.update({ where: { id: userId }, data: { isBlocked } });
      await this.audit(tx, actor.id, isBlocked ? "user_block" : "user_unblock", "user", userId, reason ?? (isBlocked ? "admin block" : "admin unblock"));
      return this.toUserModerationResponse(updated);
    });
  }

  async setProductTakenDown(productId: string, isTakenDown: boolean, actor: Pick<AuthUser, "id">, reason?: string) {
    return this.prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({ where: { id: productId } });
      if (!product) throw new NotFoundException("Product not found");
      const nextStatus = isTakenDown ? ProductStatus.delisted : ProductStatus.active;
      const updated = await tx.product.update({ where: { id: productId }, data: { status: nextStatus } });
      await this.audit(tx, actor.id, isTakenDown ? "product_takedown" : "product_restore", "product", productId, reason ?? (isTakenDown ? "admin takedown" : "admin restore"));
      return this.toProductModerationResponse(updated);
    });
  }

  async setDomainEnabled(domainId: string, isActive: boolean, actor: Pick<AuthUser, "id">, reason?: string) {
    return this.prisma.$transaction(async (tx) => {
      const domain = await tx.schoolDomain.findUnique({ where: { id: domainId } });
      if (!domain) throw new NotFoundException("School domain not found");
      const updated = await tx.schoolDomain.update({ where: { id: domainId }, data: { isActive } });
      await this.audit(tx, actor.id, isActive ? "domain_enable" : "domain_disable", "school_domain", domainId, reason ?? (isActive ? "admin enable" : "admin disable"));
      return this.toDomainResponse(updated);
    });
  }

  async auditLogs() {
    const rows = await this.prisma.adminAuditLog.findMany({ orderBy: { createdAt: "desc" }, include: { admin: true } });
    return rows.map((log: any) => this.toAuditLogResponse(log));
  }

  private normalizeResolution(resolution: ResolveReportBody["resolution"]): ReportStatus {
    if (resolution === "resolved") return ReportStatus.resolved;
    if (resolution === "dismissed") return ReportStatus.dismissed;
    throw new BadRequestException("resolution must be resolved or dismissed");
  }

  private async audit(tx: TxClient, adminId: string, action: string, targetType: string, targetId: string, reason: string) {
    return tx.adminAuditLog.create({ data: { adminId, action, targetType, targetId, reason } });
  }

  private toReportResponse(report: any) {
    return { id: report.id, reporterId: report.reporterId, targetType: report.targetType, targetId: report.targetId, reason: report.reason, description: report.description, status: report.status, resolvedById: report.resolvedById ?? null, resolvedAt: report.resolvedAt ?? null, createdAt: report.createdAt };
  }

  private toUserModerationResponse(user: any) {
    return { id: user.id, email: user.email, nickname: user.nickname, isVerified: user.isVerified, isAdmin: user.isAdmin, isBlocked: user.isBlocked };
  }

  private toProductModerationResponse(product: any) {
    return { id: product.id, sellerId: product.userId, status: product.status, updatedAt: product.updatedAt };
  }

  private toDomainResponse(domain: any) {
    return { id: domain.id, schoolId: domain.schoolId, domain: domain.domain, isActive: domain.isActive };
  }

  private toAuditLogResponse(log: any) {
    return { id: log.id, actor: log.adminId, adminId: log.adminId, action: log.action, targetType: log.targetType, targetId: log.targetId, reason: log.reason, timestamp: log.createdAt, createdAt: log.createdAt };
  }
}
