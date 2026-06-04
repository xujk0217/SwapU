import { applyDecorators, SetMetadata, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../guards/jwt-auth.guard";
import { VerifiedGuard } from "../guards/verified.guard";

export const VERIFIED_KEY = "requiresVerified";
export const Verified = () => applyDecorators(SetMetadata(VERIFIED_KEY, true), UseGuards(JwtAuthGuard, VerifiedGuard));
