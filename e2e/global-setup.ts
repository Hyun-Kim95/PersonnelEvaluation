import { PrismaClient } from "@prisma/client";

/** E2E: 시드 2025 기간이 캘린더상 종료된 환경에서도 평가 입력 가능하도록 연다. */
export default async function globalSetup() {
  const prisma = new PrismaClient();
  const now = new Date();
  const start = new Date(now.getTime() - 86_400_000);
  const end = new Date(now.getTime() + 86_400_000 * 400);

  await prisma.evaluationPeriod.updateMany({
    where: { year: 2025 },
    data: {
      startAt: start,
      endAt: end,
      isClosed: false,
      closedAt: null,
    },
  });

  await prisma.$disconnect();
}
