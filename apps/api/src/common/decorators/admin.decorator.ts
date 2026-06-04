import { applyDecorators, SetMetadata, UseGuards } from "@nestjs/common";
import { AdminGuard } from "../guards/admin.guard";
import { JwtAuthGuard } from "../guards/jwt-auth.guard";
import { VerifiedGuard } from "../guards/verified.guard";

export const ADMIN_KEY = "requiresAdmin";
export const Admin = () => applyDecorators(SetMetadata(ADMIN_KEY, true), UseGuards(JwtAuthGuard, VerifiedGuard, AdminGuard));
