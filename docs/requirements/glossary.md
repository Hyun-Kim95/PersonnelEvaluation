# 용어집 (Glossary)

| 용어 | 영문(코드) | 정의 |
|------|------------|------|
| 피평정자 | `Reviewee` | 평가를 **받는** 임직원. 연도·평정 단위·스냅샷에 속함. |
| 1차 평정 | `FIRST` / `evaluatorType: first` | 상급·직속 평정자의 점수 입력. |
| 2차 평정 | `SECOND` | 차상급·2차 평정자의 점수 입력. |
| 다면 평정 | `PEER` | 동료 등 **N명**이 각각 제출; 유형점수는 제출자 평균. |
| 평정자 | `Evaluator` | 점수를 **입력·제출**하는 사용자(역할과 별개로 매핑). |
| 평정 연도 | `EvaluationYear` | 가중치(W1~W3)·등급표·minAverage·필수 유형 등 연도 설정. |
| 평정 기간 | `EvaluationPeriod` | 입력 가능 시작·종료·마감 시각. |
| 평정 단위 | `EvaluationUnit` | 한 번의 평정 실행 묶음 = 연도 + 스냅샷 + 대상자·매핑. |
| 평정 단위 확정 | `lock` / `confirmed` | 스냅샷·매핑 고정. 이후 마스터 변경 불가. |
| 조직 스냅샷 | `OrgSnapshot` | 확정 시점 조직 트리 복제본. |
| 항목 스냅샷 | `CriteriaSnapshot` | 확정 시점 활성 평가 항목 목록. |
| 평가 항목 | `CriteriaItem` | 유형별 문항. `active=false`로 비활성(삭제 대신). |
| 제출 | `ScoreSubmission` | 평정자×피평정자×유형 1건. `draft` → `submitted`. |
| 유형 점수 | `typeScore` | 1~5 항목 평균을 0~100으로 정규화한 값. |
| 총점 | `totalScore` | 유형 점수 가중 합(100 스케일). MVP 가감점 미포함. |
| 집계 결과 | `AggregateResult` | 총점·순위·등급·`status`. |
| 필수 유형 | `requiredTypes` | 집계 전 모두 제출 완료해야 하는 평정 유형 집합. |
| 마감 | `period closed` | 기간 종료 또는 관리자 마감. 제출·수정 불가. |
| 재오픈 | `reopen` | 관리자가 `submitted` → `draft` 롤백. |
| 미부여 등급 | `UNASSIGNED` | 등급 구간에 맞지 않는 총점. |

## API·DB 열거형 매핑

| 의미 | API JSON | DB / 도메인 |
|------|----------|-------------|
| 1차 | `first` | `first` |
| 2차 | `second` | `second` |
| 다면 | `peer` | `peer` |

역할 코드는 API·DB 모두 `SYSTEM_ADMIN` 등 **대문자 스네이크**(§역할 표).

## 상태값 (코드·API 공통)

| 대상 | 값 | 설명 |
|------|-----|------|
| `ScoreSubmission.status` | `draft`, `submitted` | |
| `AggregateResult.status` | `COMPLETE`, `INCOMPLETE`, `PEER_INCOMPLETE` | 집계 완료·유형 미완·다면 미완 |
| `grade` | `S`…`C`, `UNASSIGNED` | 등급 미매칭(B-7) |
| `periodStatus` (API) | `not_started`, `open`, `closed` | my-assignments·UI 배너 |
| `EvaluationUnit.status` | `draft`, `confirmed` | 확정 전·후 |

## 역할 (RBAC)

| 역할 코드 | 설명 |
|-----------|------|
| `SYSTEM_ADMIN` | 전사 설정·집계·엑셀 |
| `ORG_MANAGER` | 소속 subtree 조회·미제출 모니터 |
| `EVALUATOR_FIRST` | 1차 입력(다른 역할과 병행 가능) |
| `EVALUATOR_SECOND` | 2차 입력 |
| `EVALUATOR_PEER` | 다면 입력 |
| `REVIEWEE` | MVP 결과 열람 불가 |

PRD 상세: [personnel-evaluation-prd.md](./personnel-evaluation-prd.md) §4, §6.5~6.7.
