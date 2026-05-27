import { EvaluationType, AggregateStatus } from "@prisma/client";
import {
  computeTotalScore,
  gradeFromScore,
  assignRanks,
} from "./aggregate";

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg);
}

const weights = {
  wFirst: 0.4,
  wSecond: 0.4,
  wPeer: 0.2,
  requiredTypes: [
    EvaluationType.first,
    EvaluationType.second,
    EvaluationType.peer,
  ],
  gradeBands: [
    { grade: "S", minScore: 90 },
    { grade: "A", minScore: 80 },
    { grade: "B", minScore: 70 },
  ],
};

const allTypes = new Set([
  EvaluationType.first,
  EvaluationType.second,
  EvaluationType.peer,
]);

const fullSubs = [
  {
    evaluationType: EvaluationType.first,
    typeScore: 80,
    status: "submitted",
  },
  {
    evaluationType: EvaluationType.second,
    typeScore: 70,
    status: "submitted",
  },
  {
    evaluationType: EvaluationType.peer,
    typeScore: 90,
    status: "submitted",
  },
];

const { total, status } = computeTotalScore(fullSubs, weights, allTypes);
assert(status === AggregateStatus.COMPLETE, "expected COMPLETE");
assert(total != null && total > 0, "expected total score");

assert(gradeFromScore(85, weights.gradeBands) === "A", "grade A");

const ranked = assignRanks([
  { totalScore: 90, employeeNo: "E002" },
  { totalScore: 90, employeeNo: "E001" },
  { totalScore: 70, employeeNo: "E003" },
]);
assert(ranked[0].rank === 1 && ranked[1].rank === 1, "tie rank");
assert(ranked[2].rank === 2, "second rank");

console.log("aggregate.test.ts: all passed");
