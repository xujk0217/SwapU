import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = join(__dirname, "..");
const schema = readFileSync(join(root, "prisma/schema.prisma"), "utf8");
const migration = readFileSync(join(root, "prisma/migrations/20260604000000_init/migration.sql"), "utf8");
const seed = readFileSync(join(root, "prisma/seed.ts"), "utf8");

describe("database schema guardrails", () => {
  it("defines every required Prisma model", () => {
    const requiredModels = [
      "School",
      "SchoolDomain",
      "User",
      "EmailVerificationCode",
      "RefreshToken",
      "Product",
      "ProductImage",
      "Favorite",
      "Chat",
      "Message",
      "Transaction",
      "Review",
      "Report",
      "Notification",
      "DeviceToken",
      "AdminAuditLog"
    ];

    for (const model of requiredModels) {
      expect(schema).toContain(`model ${model} {`);
      expect(migration).toContain(`CREATE TABLE "${model}"`);
    }
  });

  it("keeps GPS coordinates only on School", () => {
    expect(schema.match(/coordinate_lat/g)).toHaveLength(1);
    expect(schema.match(/coordinate_lng/g)).toHaveLength(1);
    expect(schema).not.toMatch(/\b(latitude|longitude|address)\b/);
  });

  it("does not introduce payment platform fields", () => {
    expect(`${schema}\n${migration}`).not.toMatch(/payment|escrow|refund|payout|fee/i);
  });

  it("creates migration guardrails for reviews and favorites", () => {
    expect(migration).toContain("Review_score_range_chk");
    expect(migration).toContain("Favorite_exactly_one_target_chk");
  });

  it("seeds five launch schools and required domains", () => {
    for (const domain of ["ntpu.edu.tw", "ntu.edu.tw", "ncku.edu.tw", "ncu.edu.tw", "nycu.edu.tw"]) {
      expect(seed).toContain(domain);
    }
    for (const subdomain of ["mail.ntpu.edu.tw", "gm.ntu.edu.tw", "student.ncku.edu.tw"]) {
      expect(seed).toContain(subdomain);
    }
    expect(seed.match(/domains:/g)).toHaveLength(5);
    expect(seed).toContain("upsert");
  });
});
