# 데이터 모델 — MVP

| 항목 | 값 |
|------|-----|
| PRD | v0.3 §8 |
| API | api-contract-mvp.md v0.2 |
| DB | PostgreSQL (권장) |

## MVP 가정

- **연도당 평가 기간 1건** (`evaluation_periods.year` UNIQUE).
- **Submission 시드:** `evaluation_units` confirm 시 `evaluator_mappings`마다 `score_submissions(draft)` 생성.

## ER 개요

```mermaid
erDiagram
  User ||--o{ UserRole : has
  User ||--o{ Reviewee : "as subject"
  OrgUnit ||--o{ OrgUnit : parent
  EvaluationUnit ||--|| OrgSnapshot : freezes
  EvaluationUnit ||--|| CriteriaSnapshot : freezes
  EvaluationUnit ||--o{ Reviewee : contains
  Reviewee ||--o{ EvaluatorMapping : has
  Reviewee ||--o{ ScoreSubmission : receives
  ScoreSubmission ||--o{ ScoreLine : contains
  Reviewee ||--o| AggregateResult : "0..1 per unit"
  CriteriaSnapshot ||--o{ CriteriaSnapshotItem : lists
  CriteriaItem ||--o{ CriteriaSnapshotItem : "copied from"
```

## 테이블 요약

### `users`

| 컬럼 | 타입 | 비고 |
|------|------|------|
| id | UUID PK | |
| email | string unique | |
| password_hash | string | |
| employee_no | string unique | 횡비교 키 |
| name | string | |
| org_unit_id | UUID FK | 현재 소속 |
| is_active | boolean | E-1 |

### `user_roles`

| user_id | role | enum |

### `org_units`

| id | parent_id | name | sort_order |

### `evaluation_years`

| year PK | w_first, w_second, w_peer | min_average | required_types jsonb | grade_bands jsonb |

### `evaluation_periods`

| id | year UNIQUE | start_at | end_at | closed_at | is_closed |

### `evaluation_units`

| id | year FK | name | status draft/confirmed | org_snapshot_id | criteria_snapshot_id | confirmed_at |

### `org_snapshots` / `org_snapshot_nodes`

확정 시 트리 복제.

### `criteria_items`

| id | evaluation_type | title | required | active | sort_order |

### `criteria_snapshots` / `criteria_snapshot_items`

확정 시 활성 항목 복제.

### `reviewees`

| id | evaluation_unit_id | user_id | org_snapshot_node_id |

Unique: `(evaluation_unit_id, user_id)`.

### `evaluator_mappings`

| id | reviewee_id | evaluator_user_id | evaluation_type |

Unique: `(reviewee_id, evaluation_type, evaluator_user_id)` — P-11.

### `score_submissions`

| id | reviewee_id | evaluator_user_id | evaluation_type enum first/second/peer | status | version | submitted_at | type_average_raw | type_score |

Unique: `(reviewee_id, evaluator_user_id, evaluation_type)`.

### `score_lines`

| submission_id | criteria_snapshot_item_id FK | score int 1-5 |

Unique: `(submission_id, criteria_snapshot_item_id)`.

### `aggregate_results`

| reviewee_id UNIQUE per unit | evaluation_unit_id | total_score | grade (incl. UNASSIGNED) | rank_overall | rank_org | status | calculated_at |

## 상태 전이

### ScoreSubmission

```
draft --submit--> submitted
submitted --admin reopen--> draft
```

### EvaluationUnit

```
draft --confirm--> confirmed (irreversible in MVP)
```

## 인덱스 (권장)

- `reviewees(evaluation_unit_id)`
- `score_submissions(reviewee_id, evaluation_type)`
- `evaluator_mappings(reviewee_id)`
- `aggregate_results(evaluation_unit_id, status)`

## Submission bootstrap

1. `confirm` 트랜잭션: 스냅샷 생성 → reviewee·mapping 고정 → mapping마다 `score_submissions` INSERT (`draft`, `version=1`).
2. `GET /my-assignments`는 위 row만 조회(별도 POST submission 없음).

## 계산 필드

DB에 저장: `aggregate_results.*`, 제출 시 `score_submissions.type_*` 캐시(선택).  
`typeScore` 산식: PRD §6.5. 클라이언트는 표시용.

## Phase 2

- `adjustments` (가감점)
- `audit_logs`
- `employee_no_history` (P-14)

변경 시 마이그레이션 + API·PRD 동기화.
