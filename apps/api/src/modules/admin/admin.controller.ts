import { Body, Controller, Get, Param, Patch, Post } from "@nestjs/common";
import type { AuthUser } from "../../common/auth.types";
import { Admin } from "../../common/decorators/admin.decorator";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { AdminService, type ResolveReportBody } from "./admin.service";

@Admin()
@Controller("admin")
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get("reports")
  listPendingReports() {
    return this.admin.listPendingReports();
  }

  @Patch("reports/:id/resolve")
  resolveReport(@Param("id") id: string, @Body() body: ResolveReportBody, @CurrentUser() user: AuthUser) {
    return this.admin.resolveReport(id, body, user);
  }

  @Post("users/:id/block")
  blockUser(@Param("id") id: string, @Body("reason") reason: string | undefined, @CurrentUser() user: AuthUser) {
    return this.admin.setUserBlocked(id, true, user, reason);
  }

  @Post("users/:id/unblock")
  unblockUser(@Param("id") id: string, @Body("reason") reason: string | undefined, @CurrentUser() user: AuthUser) {
    return this.admin.setUserBlocked(id, false, user, reason);
  }

  @Post("products/:id/takedown")
  takedownProduct(@Param("id") id: string, @Body("reason") reason: string | undefined, @CurrentUser() user: AuthUser) {
    return this.admin.setProductTakenDown(id, true, user, reason);
  }

  @Post("products/:id/restore")
  restoreProduct(@Param("id") id: string, @Body("reason") reason: string | undefined, @CurrentUser() user: AuthUser) {
    return this.admin.setProductTakenDown(id, false, user, reason);
  }

  @Post("domains/:id/disable")
  disableDomain(@Param("id") id: string, @Body("reason") reason: string | undefined, @CurrentUser() user: AuthUser) {
    return this.admin.setDomainEnabled(id, false, user, reason);
  }

  @Post("domains/:id/enable")
  enableDomain(@Param("id") id: string, @Body("reason") reason: string | undefined, @CurrentUser() user: AuthUser) {
    return this.admin.setDomainEnabled(id, true, user, reason);
  }

  @Get("audit-logs")
  auditLogs() {
    return this.admin.auditLogs();
  }
}
