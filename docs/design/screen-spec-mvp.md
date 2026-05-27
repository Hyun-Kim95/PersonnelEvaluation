# 화면 스펙 — MVP

| 항목 | 값 |
|------|-----|
| PRD | v0.3 §7, §6.7.4 |
| API | api-contract-mvp.md v0.3 (`/api` 접두) |
| 플랫폼 | 웹 데스크톱 우선, 반응형·다크모드 권장 |
| **시각 기준 (2026-05-26)** | **Stitch 2B** — `docs/design/stitch/project.json`, `html/SCR-*.html` |

> 기능·라우트·상태 모델은 본 문서 SSOT. 픽셀·레이아웃은 Stitch HTML; 로딩·403·빈 등 미생성 상태는 본 스펙대로 제품에서 구현.

## IA·라우트

사이드바(관리): **조직·사용자** → **평가 연도·기간** → **평정 단위·매핑** → **평가 항목** → **제출 관리**. **결과**: 결과 목록·연도 비교. **평가**: 내 평가 대상.

| 화면 ID | 경로 | 접근 역할 |
|---------|------|-----------|
| SCR-A01 | `/login` | 공개 |
| SCR-A02 | `/` | 인증 전 → A01 |
| SCR-B01 | `/admin/org` | SYSTEM_ADMIN |
| SCR-B02 | `/admin/users` | SYSTEM_ADMIN |
| SCR-B03a | `/admin/years` | SYSTEM_ADMIN (연도 목록) |
| SCR-B03 | `/admin/years/:year` | SYSTEM_ADMIN |
| SCR-B04a | `/admin/units` | SYSTEM_ADMIN (단위 목록·생성·확정) |
| SCR-B04 | `/admin/units/:unitId` | SYSTEM_ADMIN |
| SCR-B05 | `/admin/units/:unitId/mappings` | SYSTEM_ADMIN |
| SCR-C01 | `/admin/criteria` | SYSTEM_ADMIN |
| SCR-D01 | `/evaluate` | EVALUATOR_* |
| SCR-D02 | `/evaluate/:submissionId` | EVALUATOR_* (매핑) |
| SCR-E01 | `/results` | SYSTEM_ADMIN, ORG_MANAGER |
| SCR-E02 | `/results/compare` | SYSTEM_ADMIN, ORG_MANAGER |
| SCR-B06 | `/admin/submissions` | SYSTEM_ADMIN (재오픈·집계) |
| SCR-F01 | `/reports/:type` | Phase 2 |
| SCR-F02 | `/admin/import` | Phase 2 |
| SCR-G01 | `/monitor/pending` | ORG_MANAGER, Phase 2 P1 |

역할별 홈(A02): 위 메뉴 subset + 안내 카드(미제출 수 등).

---

## 화면별 상세

### SCR-A01 로그인

| 상태 | UI | API |
|------|-----|-----|
| 기본 | 이메일·비밀번호·로그인 | POST `/api/auth/login` |
| 오류 | 인라인: 401 메시지 | |
| 잠금 | Phase 2 | |

---

### SCR-A02 대시보드

| 상태 | UI |
|------|-----|
| 로딩 | 스켈레톤 |
| 빈 | 역할별 안내(배정 없음) |

---

### SCR-B01 조직 트리

| 상태 | UI | API |
|------|-----|-----|
| 로딩 | 트리 스켈레톤 | GET `/api/org-units` |
| 빈 | 루트 생성 CTA | POST |
| 권한 없음 | 403 페이지 | |

---

### SCR-B02 사용자·역할

| 상태 | UI | API |
|------|-----|-----|
| 로딩 | 테이블 | GET `/api/users` |
| 기본 | CRUD·역할 체크·비활성 | POST/PATCH `/api/users` |
| 오류 | 사번 중복 등 | 400 |

---

### SCR-B03 평정 연도·기간

- 가중치 W1~W3, minAverage, 등급표, requiredTypes, 기간 시작/종료.
- **마감** 버튼 → POST `/api/evaluation-years/:year/period/close`.
- 저장 실패: `YEAR_CONFIG_INVALID` 토스트.

---

### SCR-B04 평정 단위·대상자

| 상태 | UI | API |
|------|-----|-----|
| 확정 차단 | 확정 버튼 비활성 + 사유(B-1,B-2) | confirm 422 |
| 확정 완료 | 읽기 전용 배지 | GET unit `confirmed` |
| 경고 | 1차 미매핑 reviewee 목록(B-3) | |

액션: 대상자 추가/제거(draft only), **평정 단위 확정**.

---

### SCR-B05 평정자 매핑

| 상태 | UI |
|------|-----|
| 빈 | reviewee 미선택 |
| 검증 오류 | 422 인라인 |
| 매핑 경고 | P-12 동일인 1차·2차 배너 |

테이블: reviewee × 1차·2차·다면(멀티).

---

### SCR-C01 평가 항목

- 탭: 1차 / 2차 / 다면.
- 활성·비활성 토글; 필수 플래그.

---

### SCR-D01 내 평가 대상

| 상태 | UI | API |
|------|-----|-----|
| 로딩 | | GET `/api/my-assignments` |
| 빈 | `empty-assignments` | |
| 기간 전 | `period-not-started` 배너, 행 비활성 | 409 방지 |
| 마감 | `period-closed` | |
| 기본 | 테이블: 이름·유형·상태·이동 | |

---

### SCR-D02 평가 입력

| 상태 | UI | API |
|------|-----|-----|
| 입력중 | 1~5 입력, **실시간** 유형 평균(1~5)·유형점수(0~100) | PUT |
| 검증 오류 | 필드·422 메시지 | submit |
| 제출 완료 | `submitted-readonly` | |
| 버전 충돌 | 모달 + 새로고침 | VERSION_CONFLICT |

액션: 저장 → PUT; 제출 → POST submit (버튼 disabled while loading).

**SYSTEM_ADMIN:** 제출 완료 행에서 **재오픈** → POST `/api/admin/submissions/:id/reopen` (SCR-B06에서 일괄도 가능).

---

### SCR-B06 제출·집계 관리

| 상태 | UI | API |
|------|-----|-----|
| 기본 | submission 목록·재오픈·집계 실행 | reopen, recalculate |
| 마감 | 재오픈 비활성 | PERIOD_CLOSED |

---

### SCR-E01 종합 결과

| 상태 | UI | API |
|------|-----|-----|
| 로딩 | 테이블 스켈레톤 | GET `/api/results` |
| 빈 필터 | `empty-filter` | |
| 집계 미완료 | 등급·순위 `—`, 뱃지 `PEER_INCOMPLETE` 등 | |
| 기본 | 필터·페이지네이션·xlsx | GET export |

필터: 연도·부서·평정자·피평정자·등급·검색.

---

### SCR-E02 연도 횡비교

| 상태 | UI |
|------|-----|
| 부분 연도 | 없는 연도 컬럼 `—` |
| 빈 | F-3 |

---

## 공통 패턴

| 패턴 | 규칙 |
|------|------|
| 로딩 | product-ui-core |
| 오류 | 인라인 + 재시도; `session-expired` → A01 |
| 권한 | 403 전용 페이지 |
| 테이블 | kit `30-table-pagination` |
| 다크모드 | kit `40-dark-mode` |

## API·상태 정합 (Gate 2)

| 화면 상태 | `error.code` / 조건 |
|-----------|---------------------|
| `period-not-started` | PERIOD_NOT_STARTED |
| `period-closed` | PERIOD_CLOSED |
| `validation-error` | 400/422 제출 |
| `version-conflict` | VERSION_CONFLICT |
| `incomplete-aggregate` | aggregateStatus ≠ COMPLETE |

전체: PRD §6.7.4.
