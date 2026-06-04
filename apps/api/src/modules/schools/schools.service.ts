import { Injectable } from "@nestjs/common";
import type { School, SchoolDomain } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";

export type MatchedSchoolDomain = SchoolDomain & { school: School };

@Injectable()
export class SchoolsService {
  constructor(private readonly prisma: PrismaService) {}

  getEmailDomain(email: string): string {
    const domain = email.trim().toLowerCase().split("@")[1];
    return domain ?? "";
  }

  async findDomainForEmail(email: string): Promise<MatchedSchoolDomain | null> {
    const emailDomain = this.getEmailDomain(email);
    if (!emailDomain) return null;
    const domains = await this.prisma.schoolDomain.findMany({ include: { school: true } });
    return domains.find((entry) => emailDomain === entry.domain || emailDomain.endsWith(`.${entry.domain}`)) ?? null;
  }
}
