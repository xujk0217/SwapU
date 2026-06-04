import { Body, Controller, Post } from "@nestjs/common";
import type { AuthUser } from "../../common/auth.types";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Verified } from "../../common/decorators/verified.decorator";
import { ReportsService, type CreateReportBody } from "./reports.service";

@Verified()
@Controller("reports")
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Post()
  create(@Body() body: CreateReportBody, @CurrentUser() user: AuthUser) {
    return this.reports.create(body, user);
  }
}
