import { BadRequestException, ConflictException, ForbiddenException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as argon2 from "argon2";
import { createHash, randomBytes } from "crypto";
import { DevMailService } from "../../console/dev-mail.service";
import { PrismaService } from "../../prisma/prisma.service";
import { SchoolsService } from "../schools/schools.service";
import { UsersService, type UpdateMeBody } from "../users/users.service";
import { LoginDto, LogoutDto, RefreshDto, RegisterDto, VerifyEmailDto } from "./dto";

const ACCESS_TOKEN_EXPIRES_IN = "15m";
const REFRESH_TOKEN_DAYS = 30;
const CODE_MINUTES = 15;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly schools: SchoolsService,
    private readonly users: UsersService,
    private readonly devMail: DevMailService
  ) {}

  async register(dto: RegisterDto) {
    const email = this.normalizeEmail(dto.email);
    this.assertPassword(dto.password);
    const domain = await this.schools.findDomainForEmail(email);
    if (!domain) throw new BadRequestException("Email domain is not supported");
    if (!domain.isActive) throw new ForbiddenException("Email domain is disabled");
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new ConflictException("Email already registered");

    const user = await this.prisma.user.create({
      data: {
        email,
        passwordHash: await argon2.hash(dto.password, { type: argon2.argon2id }),
        nickname: dto.nickname?.trim() || email.split("@")[0] || email,
        schoolId: domain.schoolId,
        year: dto.year,
        department: dto.department
      }
    });
    await this.issueVerificationCode(user.id, email);
    return { user: this.safeUser(user) };
  }

  async verifyEmail(dto: VerifyEmailDto) {
    const email = this.normalizeEmail(dto.email);
    if (!/^\d{6}$/.test(dto.code)) throw new BadRequestException("Invalid verification code");
    const domain = await this.schools.findDomainForEmail(email);
    if (!domain) throw new BadRequestException("Email domain is not supported");
    if (!domain.isActive) throw new ForbiddenException("Email domain is disabled");
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new BadRequestException("Invalid verification code");
    const codes = await this.prisma.emailVerificationCode.findMany({ where: { userId: user.id, usedAt: null }, orderBy: { createdAt: "desc" } });
    for (const candidate of codes) {
      if (candidate.expiresAt.getTime() <= Date.now()) continue;
      if (await argon2.verify(candidate.code, dto.code)) {
        await this.prisma.emailVerificationCode.update({ where: { id: candidate.id }, data: { usedAt: new Date() } });
        const verified = await this.prisma.user.update({ where: { id: user.id }, data: { isVerified: true } });
        return { user: this.safeUser(verified) };
      }
    }
    throw new BadRequestException("Invalid or expired verification code");
  }

  async login(dto: LoginDto) {
    const email = this.normalizeEmail(dto.email);
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || user.isBlocked || !(await argon2.verify(user.passwordHash, dto.password))) {
      throw new UnauthorizedException("Invalid credentials");
    }
    return this.issueSession(user);
  }

  async refresh(dto: RefreshDto) {
    const tokenHash = this.hashToken(dto.refreshToken);
    const stored = await this.prisma.refreshToken.findFirst({ where: { tokenHash }, include: { user: true } });
    if (!stored) throw new UnauthorizedException("Invalid refresh token");
    if (stored.isRevoked || stored.expiresAt.getTime() <= Date.now()) {
      await this.prisma.refreshToken.updateMany({ where: { userId: stored.userId }, data: { isRevoked: true } });
      throw new UnauthorizedException("Refresh token reuse detected");
    }
    await this.prisma.refreshToken.update({ where: { id: stored.id }, data: { isRevoked: true } });
    return this.issueSession(stored.user);
  }

  async logout(dto: LogoutDto) {
    await this.prisma.refreshToken.updateMany({ where: { tokenHash: this.hashToken(dto.refreshToken) }, data: { isRevoked: true } });
    return { ok: true };
  }

  async me(userId: string) {
    return this.users.getMe(userId);
  }

  async updateMe(userId: string, body: UpdateMeBody) {
    return this.users.updateMe(userId, body);
  }

  private async issueVerificationCode(userId: string, email: string): Promise<string> {
    const code = randomBytes(4).readUInt32BE(0).toString().slice(-6).padStart(6, "0");
    await this.prisma.emailVerificationCode.create({
      data: {
        userId,
        code: await argon2.hash(code, { type: argon2.argon2id }),
        expiresAt: new Date(Date.now() + CODE_MINUTES * 60_000)
      }
    });
    await this.devMail.sendVerificationCode(email, code);
    return code;
  }

  private async issueSession(user: { id: string; email: string; schoolId: string; nickname: string; isVerified: boolean; isAdmin: boolean; isBlocked: boolean }) {
    const accessToken = await this.jwtService.signAsync(
      { sub: user.id, email: user.email },
      { secret: process.env.JWT_SECRET ?? "dev-secret", expiresIn: ACCESS_TOKEN_EXPIRES_IN, algorithm: "HS256" }
    );
    const refreshToken = randomBytes(48).toString("base64url");
    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: this.hashToken(refreshToken),
        expiresAt: new Date(Date.now() + REFRESH_TOKEN_DAYS * 24 * 60 * 60_000)
      }
    });
    return { accessToken, refreshToken, user: this.safeUser(user) };
  }

  private normalizeEmail(email: string): string {
    if (!email || !email.includes("@")) throw new BadRequestException("Valid email is required");
    return email.trim().toLowerCase();
  }

  private assertPassword(password: string): void {
    if (!password || password.length < 8) throw new BadRequestException("Password must be at least 8 characters");
  }

  private hashToken(token: string): string {
    return createHash("sha256").update(token).digest("hex");
  }

  private safeUser<T extends object>(user: T): Omit<T, "passwordHash"> {
    const safe = { ...user } as T & { passwordHash?: string };
    delete safe.passwordHash;
    return safe as Omit<T, "passwordHash">;
  }
}
