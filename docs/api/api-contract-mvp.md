# API 계약 — MVP

| 항목 | 값 |
|------|-----|
| 버전 | 0.3 |
| PRD | personnel-evaluation-prd.md v0.3 |
| Base URL | `/api` — 아래 경로는 **`/api` 접두 포함** 전체 경로 |
| 정합 로그 | [doc-consistency-log.md](../qa/doc-consistency-log.md) |
| 인증 | `Authorization: Bearer <token>` 또는 HttpOnly 세션 쿠키 |
| Content-Type | `application/json` (업로드 제외) |
| 시간 | 서버 UTC 저장, 클라이언트 표시 KST |

## 공통

### 성공 래핑

```json
{
  "data": { }
}
```

목록 + 페이지:

```json
{
  "data": [ ],
  "meta": { "page": 1, "pageSize": 20, "total": 100 }
}
```

### 오류 (PRD §6.7.2 SSOT)

```json
{
  "error": {
    "code": "SUBMIT_BELOW_MIN_AVERAGE",
    "message": "유형 평균이 기준(3.0) 미만입니다.",
    "details": { }
  }
}
```

| HTTP | 용도 |
|------|------|
| 400 | 형식·범위·설정 무결성 |
| 401 | 인증 |
| 403 | 권한·스코프 |
| 404 | 없음 |
| 409 | 상태 충돌 |
| 422 | 비즈니스 규칙 |
| 500 | 서버 |

`error.code` 전체 목록: **PRD §6.7.2** (본 문서에 중복 정의하지 않음).

### 도메인 규칙 (문서 간 SSOT 보조)

| 주제 | 규칙 |
|------|------|
| 연도·기간 | MVP는 **연도당 평가 기간 1건** (`evaluation_periods.year` unique) |
| 스냅샷 | `POST /api/evaluation-units/:id/confirm` 시 조직·항목 스냅샷 생성(PRD §6.6 P-10). PRD §9 `POST /org-snapshots` 단독 호출은 **사용하지 않음** |
| 조직 마스터 | `org_units` 라이브 트리는 **확정 후에도** CRUD 가능(차기 평정용). 확정된 **단위·스냅샷·매핑**만 불변 |
| Submission 생성 | **확정 시** 매핑별 `draft` submission 자동 생성; `GET /my-assignments`는 기존 ID만 반환 |
| 점수 라인 키 | 확정 단위: `criteriaSnapshotItemId`. draft 단위(확정 전 테스트): `criteriaItemId` 허용·권장하지 않음 |

### 권한

모든 엔드포인트: 인증 + 역할. 조직 스코프가 있는 리소스는 `orgUnitId` subtree 검사.

| 역할 | 대표 권한 |
|------|-----------|
| SYSTEM_ADMIN | 전사 |
| ORG_MANAGER | subtree read, 미제출 조회 |
| EVALUATOR_* | 매핑된 submission write/read(자기 제출) |
| REVIEWEE | 결과 API 403 |

---

## 인증

### `POST /api/auth/login`

**Body**

```json
{ "email": "string", "password": "string" }
```

**200**

```json
{
  "data": {
    "user": { "id": "uuid", "name": "string", "employeeNo": "string", "roles": ["SYSTEM_ADMIN"] },
    "token": "string"
  }
}
```

**401** `AUTH_INVALID_CREDENTIALS`, 비활성 계정 시 메시지 변형.

### `POST /api/auth/logout`

**204**

### `GET /api/auth/me`

현재 사용자·역할·소속 `orgUnitId`.

---

## 사용자·역할 (F-1.7)

### `GET /api/users`

쿼리: `q`, `orgUnitId`, `page`, `pageSize`, `isActive`.

### `POST /api/users`

`{ "email", "password", "name", "employeeNo", "orgUnitId", "roles": [] }`  
**400** 사번·이메일 중복(G-4).

### `PATCH /api/users/:id`

`name`, `orgUnitId`, `isActive`, `roles`(전체 교체).  
**409** 평가 데이터 있는 사용자 **삭제 대신** `isActive: false`(G-3).

---

## 조직

### `GET /api/org-units`

쿼리: `parentId` (optional). 트리 또는 1단계 자식.

### `POST /api/org-units`

**Body:** `{ "name", "parentId": "uuid|null" }`  
**400** 순환(G-2).

### `PATCH /api/org-units/:id`

라이브 트리 수정. 스냅샷·과거 평정 결과에는 **영향 없음**.

### `DELETE /api/org-units/:id`

**409** 하위 존재.

---

## 평정 연도·단위

### `GET /api/evaluation-years`

### `GET /api/evaluation-years/:year`

```json
{
  "data": {
    "year": 2025,
    "weights": { "first": 0.4, "second": 0.4, "peer": 0.2 },
    "minAverage": 3.0,
    "requiredTypes": ["first", "second", "peer"],
    "gradeBands": [
      { "grade": "S", "minScore": 90 },
      { "grade": "A", "minScore": 80 }
    ]
  }
}
```

### `PUT /api/evaluation-years/:year`

Body에 `period`: `{ "startAt", "endAt" }` 포함(MVP 연도당 1건).  
**400** `YEAR_CONFIG_INVALID` (W 합≠1, 등급 겹침, minAverage 범위, `startAt >= endAt`).

### `POST /api/evaluation-years/:year/period/close`

관리자 **마감**(PRD §6.5). Body: `{ "reason": "optional" }`  
**409** 이미 마감. 이후 제출·PUT submission → `PERIOD_CLOSED`.

### `GET /api/evaluation-units`

쿼리: `year`, `status`.

### `POST /api/evaluation-units`

Body: `{ "year", "name" }` → draft unit.

### `POST /api/evaluation-units/:id/confirm`

평정 단위 확정. **422** `CONFIRM_PRECONDITION_FAILED` (reviewee 0, 활성 항목 0 등).  
성공 시 `OrgSnapshot`, `CriteriaSnapshot` 생성 + **매핑별 `ScoreSubmission`(draft) 시드**.

### `GET /api/evaluation-units/:id`

`status`: `draft` | `confirmed`, 스냅샷 ID, `period`(시작·종료·마감 여부).

---

## 피평정자·매핑

### `GET /api/evaluation-units/:unitId/reviewees`

쿼리: `page`, `pageSize`, `q`(이름·사번), `orgUnitId`.

### `POST /api/evaluation-units/:unitId/reviewees`

Body: `{ "userId" }` — **409** `UNIT_LOCKED` if confirmed.

### `GET /api/reviewees/:id/mappings`

**200**

```json
{
  "revieweeId": "uuid",
  "firstEvaluatorId": "uuid|null",
  "secondEvaluatorId": "uuid|null",
  "peerEvaluatorIds": ["uuid"]
}
```

### `PUT /api/reviewees/:id/mappings`

**Body**

```json
{
  "firstEvaluatorId": "uuid|null",
  "secondEvaluatorId": "uuid|null",
  "peerEvaluatorIds": ["uuid"]
}
```

**422** `MAPPING_SELF_EVALUATION`, `MAPPING_DUPLICATE_EVALUATOR`.  
**409** `UNIT_LOCKED`.

---

## 평가 항목

### `GET /api/criteria-items`

쿼리: `evaluationType` = `first`|`second`|`peer`, `active`.

### `POST /api/criteria-items`

`{ "evaluationType", "title", "required": true, "sortOrder" }`

### `PATCH /api/criteria-items/:id`

`{ "active": false }` — 비활성화. **이미 확정된 단위의 스냅샷 항목에는 영향 없음**.

---

## 평가 입력

### `GET /api/my-assignments`

쿼리: `evaluationType`, `unitId`, `status`(draft|submitted|pending).

**200** 항목: reviewee 요약, `submissionId`, `submissionStatus`, `periodStatus`(not_started|open|closed).

### `GET /api/submissions/:id`

스냅샷 기준 `criteria` 목록(각 `criteriaSnapshotItemId`, title, required), `lines`, `version`, `status`.

### `PUT /api/submissions/:id`

**Body**

```json
{
  "version": 1,
  "lines": [{ "criteriaSnapshotItemId": "uuid", "score": 4 }]
}
```

**400** `SCORE_OUT_OF_RANGE`, `CRITERION_INACTIVE`.  
**409** `ALREADY_SUBMITTED`, `PERIOD_NOT_STARTED`, `PERIOD_CLOSED`, `UNIT_NOT_LOCKED`, `VERSION_CONFLICT`.

응답에 서버 계산 `typeAverageRaw`(1~5), `typeScore`(0~100) 포함.

### `POST /api/submissions/:id/submit`

**Body** `{ "version": 1 }`  
**422** 제출 차단 코드. **200** `{ "status": "submitted", "submittedAt": "ISO8601" }`

---

## 집계·결과

### `POST /api/aggregates/recalculate`

**Body** `{ "unitId" }` — **403** 비관리자.

### `GET /api/results`

쿼리: `unitId`, `year`, `orgUnitId`, `grade`, `evaluatorId`, `revieweeId`, `q`, `page`, `pageSize`.

**200** 행 예:

```json
{
  "revieweeId": "uuid",
  "employeeNo": "E001",
  "name": "홍길동",
  "orgUnitName": "개발팀",
  "totalScore": 85.5,
  "grade": "A",
  "rankOverall": 3,
  "rankOrg": 1,
  "aggregateStatus": "COMPLETE"
}
```

- `grade`: `S`…`C` 또는 **`UNASSIGNED`**(B-7).
- `aggregateStatus`: `COMPLETE` | `INCOMPLETE` | `PEER_INCOMPLETE`.
- `totalScore`·순위·등급이 없으면 null + status ≠ COMPLETE.

### `GET /api/results/compare`

쿼리: `years[]=2024&years[]=2025`, `unitId`, 필터 동일.

### `GET /api/export/results`

`Accept: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` — 0건이어도 헤더만 xlsx.

---

## 관리 (Phase 1 일부 / Phase 2)

### `GET /api/admin/submissions`

관리자 제출 목록. 쿼리: `unitId`, `status`(draft|submitted), `evaluationType`, `page`, `pageSize`.

**200** 항목: `id`, `revieweeId`, `revieweeName`, `employeeNo`, `evaluatorName`, `evaluationType`, `status`, `submittedAt`, `unitId`, `unitName`. `meta` 페이지네이션.

### `POST /api/admin/submissions/:id/reopen`

관리자 제출 재오픈(P-03). **409** `PERIOD_CLOSED` if 마감. 성공 시 `status: draft`, 집계 캐시 무효화 플래그.

### `POST /api/import/reviewees` (Phase 2)

multipart xlsx — **400** `IMPORT_ROW_INVALID`.

---

## 엔드포인트 요약

| Method | Path | MVP |
|--------|------|-----|
| POST | `/api/auth/login`, `/api/auth/logout` | P0 |
| GET | `/api/auth/me` | P0 |
| GET/POST/PATCH | `/api/users` | P0 |
| GET/POST/PATCH/DELETE | `/api/org-units` | P0 |
| GET/PUT | `/api/evaluation-years/:year` | P0 |
| POST | `/api/evaluation-years/:year/period/close` | P0 |
| GET/POST | `/api/evaluation-units` | P0 |
| POST | `/api/evaluation-units/:id/confirm` | P0 |
| GET/POST | `/api/evaluation-units/:id/reviewees` | P0 |
| GET/PUT | `/api/reviewees/:id/mappings` | P0 |
| GET/POST/PATCH | `/api/criteria-items` | P0 |
| GET | `/api/my-assignments` | P0 |
| GET/PUT | `/api/submissions/:id` | P0 |
| POST | `/api/submissions/:id/submit` | P0 |
| POST | `/api/aggregates/recalculate` | P0 |
| GET | `/api/results`, `/api/results/compare` | P0 |
| GET | `/api/export/results` | P0 |
| GET | `/api/admin/submissions` | P0 |
| POST | `/api/admin/submissions/:id/reopen` | P0 |

---

## PRD 정합

| PRD | 본 계약 |
|-----|---------|
| §6.5 산식 | `typeScore`, weights on year |
| §6.7 동시성 | `version` on PUT/submit |
| §6.7.5 필수 유형 | `requiredTypes` + 매핑 없으면 제외(서버) |
| §13 수용 #6~10 | HTTP 코드 매핑 |

변경 시 PRD 먼저, 본 파일 `버전` 증가.
