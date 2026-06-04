import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import type { AuthenticatedRequest } from "../../common/auth.types";
import { PrismaService } from "../../prisma/prisma.service";

type JwtPayload = { sub: string; email: string };

@Injectable()
export class ChatAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService, private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest & { headers: { authorization?: string } }>();
    const [scheme, token] = request.headers.authorization?.split(" ") ?? [];
    if (scheme !== "Bearer" || !token) throw new UnauthorizedException("Missing bearer token");
    let payload: JwtPayload;
    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(token, { secret: process.env.JWT_SECRET ?? "dev-secret" });
    } catch {
      throw new UnauthorizedException("Invalid bearer token");
    }
    const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user) throw new UnauthorizedException("User is unavailable");
    request.user = { id: user.id, email: user.email, schoolId: user.schoolId, isVerified: user.isVerified, isAdmin: user.isAdmin, isBlocked: user.isBlocked };
    return true;
  }
}
