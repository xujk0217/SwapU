import { PrismaClient } from "@prisma/client";

export const launchSchools = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    name: "National Taipei University",
    coordinate_lat: 24.9445,
    coordinate_lng: 121.3719,
    domains: ["ntpu.edu.tw", "mail.ntpu.edu.tw", "webmail.ntpu.edu.tw"]
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    name: "National Taiwan University",
    coordinate_lat: 25.0173,
    coordinate_lng: 121.5398,
    domains: ["ntu.edu.tw", "mail.ntu.edu.tw", "gm.ntu.edu.tw"]
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    name: "National Cheng Kung University",
    coordinate_lat: 22.9972,
    coordinate_lng: 120.2196,
    domains: ["ncku.edu.tw", "mail.ncku.edu.tw", "student.ncku.edu.tw"]
  },
  {
    id: "44444444-4444-4444-8444-444444444444",
    name: "National Central University",
    coordinate_lat: 24.9682,
    coordinate_lng: 121.1947,
    domains: ["ncu.edu.tw", "cc.ncu.edu.tw", "g.ncu.edu.tw"]
  },
  {
    id: "55555555-5555-4555-8555-555555555555",
    name: "National Yang Ming Chiao Tung University",
    coordinate_lat: 24.7868,
    coordinate_lng: 120.9971,
    domains: ["nycu.edu.tw", "mail.nycu.edu.tw", "g2.nycu.edu.tw"]
  }
] as const;

export async function seedLaunchSchools(prisma: PrismaClient): Promise<void> {
  for (const school of launchSchools) {
    await prisma.school.upsert({
      where: { id: school.id },
      update: {
        name: school.name,
        coordinate_lat: school.coordinate_lat,
        coordinate_lng: school.coordinate_lng
      },
      create: {
        id: school.id,
        name: school.name,
        coordinate_lat: school.coordinate_lat,
        coordinate_lng: school.coordinate_lng
      }
    });

    for (const domain of school.domains) {
      await prisma.schoolDomain.upsert({
        where: { domain },
        update: { schoolId: school.id, isActive: true },
        create: { schoolId: school.id, domain, isActive: true }
      });
    }
  }
}

async function main(): Promise<void> {
  const prisma = new PrismaClient();
  try {
    await seedLaunchSchools(prisma);
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  void main();
}
