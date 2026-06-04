import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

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
}
