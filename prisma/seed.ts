import {
  PrismaClient,
  Role,
  EvaluationType,
  UnitStatus,
  SubmissionStatus,
  AggregateStatus,
} from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  await prisma.scoreLine.deleteMany();
  await prisma.scoreSubmission.deleteMany();
  await prisma.evaluatorMapping.deleteMany();
  await prisma.aggregateResult.deleteMany();
  await prisma.reviewee.deleteMany();
  await prisma.criteriaSnapshotItem.deleteMany();
  await prisma.criteriaSnapshot.deleteMany();
  await prisma.orgSnapshotNode.deleteMany();
  await prisma.orgSnapshot.deleteMany();
  await prisma.evaluationUnit.deleteMany();
  await prisma.evaluationPeriod.deleteMany();
  await prisma.evaluationYear.deleteMany();
  await prisma.criteriaItem.deleteMany();
  await prisma.userRole.deleteMany();
  await prisma.user.deleteMany();
  await prisma.orgUnit.deleteMany();

  const hash = await bcrypt.hash("demo1234", 10);

  const hq = await prisma.orgUnit.create({ data: { name: "본사", sortOrder: 0 } });
  const dev = await prisma.orgUnit.create({
    data: { name: "개발본부", parentId: hq.id, sortOrder: 1 },
  });
  const hr = await prisma.orgUnit.create({
    data: { name: "인사팀", parentId: hq.id, sortOrder: 2 },
  });
  const dev1 = await prisma.orgUnit.create({
    data: { name: "개발1팀", parentId: dev.id, sortOrder: 1 },
  });
  const dev2 = await prisma.orgUnit.create({
    data: { name: "개발2팀", parentId: dev.id, sortOrder: 2 },
  });

  const orgUnits = [dev1, dev2, hr];

  const admin = await prisma.user.create({
    data: {
      email: "admin@demo.local",
      passwordHash: hash,
      employeeNo: "A000",
      name: "시스템관리자",
      orgUnitId: hq.id,
      roles: { create: [{ role: Role.SYSTEM_ADMIN }] },
    },
  });

  const mgr1 = await prisma.user.create({
    data: {
      email: "mgr1@demo.local",
      passwordHash: hash,
      employeeNo: "M001",
      name: "김부장",
      orgUnitId: dev.id,
      roles: { create: [{ role: Role.ORG_MANAGER }] },
    },
  });

  const eval1 = await prisma.user.create({
    data: {
      email: "eval1@demo.local",
      passwordHash: hash,
      employeeNo: "E100",
      name: "이1차",
      orgUnitId: dev1.id,
      roles: {
        create: [{ role: Role.EVALUATOR_FIRST }, { role: Role.EVALUATOR_SECOND }],
      },
    },
  });

  const eval2 = await prisma.user.create({
    data: {
      email: "eval2@demo.local",
      passwordHash: hash,
      employeeNo: "E101",
      name: "박2차",
      orgUnitId: dev2.id,
      roles: { create: [{ role: Role.EVALUATOR_SECOND }] },
    },
  });

  const peerPool: string[] = [];
  for (let i = 1; i <= 30; i++) {
    const ou = orgUnits[i % orgUnits.length]!;
    const emp = `R${String(i).padStart(3, "0")}`;
    const u = await prisma.user.create({
      data: {
        email: `reviewee${i}@demo.local`,
        passwordHash: hash,
        employeeNo: emp,
        name: `피평정자${i}`,
        orgUnitId: ou.id,
      },
    });
    peerPool.push(u.id);
  }

  await prisma.evaluationYear.create({
    data: {
      year: 2025,
      wFirst: 0.4,
      wSecond: 0.4,
      wPeer: 0.2,
      minAverage: 3.0,
      requiredTypes: ["first", "second", "peer"],
      gradeBands: [
        { grade: "S", minScore: 90 },
        { grade: "A", minScore: 80 },
        { grade: "B", minScore: 70 },
        { grade: "C", minScore: 60 },
      ],
      period: {
        create: {
          startAt: new Date("2025-01-01T00:00:00.000Z"),
          endAt: new Date("2025-12-31T23:59:59.000Z"),
          isClosed: false,
        },
      },
    },
  });

  await prisma.evaluationYear.create({
    data: {
      year: 2024,
      wFirst: 0.4,
      wSecond: 0.4,
      wPeer: 0.2,
      minAverage: 3.0,
      requiredTypes: ["first", "second", "peer"],
      gradeBands: [
        { grade: "S", minScore: 90 },
        { grade: "A", minScore: 80 },
        { grade: "B", minScore: 70 },
        { grade: "C", minScore: 60 },
      ],
      period: {
        create: {
          startAt: new Date("2024-01-01T00:00:00.000Z"),
          endAt: new Date("2024-12-31T23:59:59.000Z"),
          isClosed: true,
          closedAt: new Date("2024-12-31T23:59:59.000Z"),
        },
      },
    },
  });

  const criteriaDefs = [
    { evaluationType: EvaluationType.first, title: "1차-업무성과", sortOrder: 1 },
    { evaluationType: EvaluationType.first, title: "1차-협업", sortOrder: 2 },
    { evaluationType: EvaluationType.first, title: "1차-리더십", sortOrder: 3 },
    { evaluationType: EvaluationType.second, title: "2차-종합평가", sortOrder: 1 },
    { evaluationType: EvaluationType.second, title: "2차-성장잠재", sortOrder: 2 },
    { evaluationType: EvaluationType.peer, title: "다면-협업", sortOrder: 1 },
    { evaluationType: EvaluationType.peer, title: "다면-소통", sortOrder: 2 },
  ];

  const criteriaItems = [];
  for (const c of criteriaDefs) {
    criteriaItems.push(await prisma.criteriaItem.create({ data: c }));
  }

  const unit = await prisma.evaluationUnit.create({
    data: {
      year: 2025,
      name: "2025 전사 정기평정",
      status: UnitStatus.draft,
    },
  });

  const revieweeUsers = await prisma.user.findMany({
    where: { employeeNo: { startsWith: "R" } },
    orderBy: { employeeNo: "asc" },
  });

  for (const ru of revieweeUsers) {
    await prisma.reviewee.create({
      data: {
        evaluationUnitId: unit.id,
        userId: ru.id,
      },
    });
  }

  const reviewees = await prisma.reviewee.findMany({ where: { evaluationUnitId: unit.id } });

  for (let i = 0; i < reviewees.length; i++) {
    const r = reviewees[i]!;
    const peerId = peerPool[(i + 5) % peerPool.length]!;
    await prisma.evaluatorMapping.createMany({
      data: [
        {
          revieweeId: r.id,
          evaluatorUserId: eval1.id,
          evaluationType: EvaluationType.first,
        },
        {
          revieweeId: r.id,
          evaluatorUserId: eval2.id,
          evaluationType: EvaluationType.second,
        },
        {
          revieweeId: r.id,
          evaluatorUserId: peerId,
          evaluationType: EvaluationType.peer,
        },
      ],
    });
  }

  const unit2024 = await prisma.evaluationUnit.create({
    data: {
      year: 2024,
      name: "2024 전사 정기평정",
      status: UnitStatus.confirmed,
      confirmedAt: new Date("2024-06-01"),
    },
  });

  const snap2024 = await prisma.orgSnapshot.create({ data: {} });
  for (const ou of await prisma.orgUnit.findMany()) {
    await prisma.orgSnapshotNode.create({
      data: {
        snapshotId: snap2024.id,
        orgUnitId: ou.id,
        name: ou.name,
        sortOrder: ou.sortOrder,
      },
    });
  }
  await prisma.evaluationUnit.update({
    where: { id: unit2024.id },
    data: { orgSnapshotId: snap2024.id },
  });

  for (const ru of revieweeUsers.slice(0, 10)) {
    const node = await prisma.orgSnapshotNode.findFirst({
      where: { snapshotId: snap2024.id, orgUnitId: ru.orgUnitId },
    });
    const r24 = await prisma.reviewee.create({
      data: {
        evaluationUnitId: unit2024.id,
        userId: ru.id,
        orgSnapshotNodeId: node?.id,
      },
    });
    await prisma.aggregateResult.create({
      data: {
        revieweeId: r24.id,
        evaluationUnitId: unit2024.id,
        totalScore: 75 + Math.random() * 20,
        grade: "B",
        rankOverall: 1,
        rankOrg: 1,
        status: AggregateStatus.COMPLETE,
        calculatedAt: new Date("2024-12-15"),
      },
    });
  }

  console.log("Seed complete:", {
    admin: admin.email,
    eval1: eval1.email,
    mgr1: mgr1.email,
    reviewees: reviewees.length,
    password: "demo1234",
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
