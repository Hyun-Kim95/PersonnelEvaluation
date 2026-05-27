# Gate 2 준비 체크리스트

병렬 FE/BE 착수 전 점검. PRD v0.3 + 초기 문서 세트 기준.

## 1) PRD

- [x] 경로: `docs/requirements/personnel-evaluation-prd.md`
- [x] 버전: v0.3
- [x] 목표·흐름·범위·정책·미확정·엣지케이스
- [x] **HUMAN PRD 승인** (2026-05-26)

## 2) 디자인

- [x] 선택안: **Stitch (2B)** — HUMAN 2026-05-26 ([ADR-0003](../decisions/0003-design-dual-track.md))
- [x] 시각 SSOT: `docs/design/stitch/project.json`, `docs/design/stitch/html/`
- [x] 주요 화면 상태: `docs/design/screen-spec-mvp.md` (SCR-B06·B02 포함)
- [x] 반응형·다크모드: PRD §7 + D-04(제품 구현 시 Stitch + 토큰)
- [x] **디자인 승인** = 구현 착수 승인

## 3) Gate 2 — API + 상태 UI

- [x] API 계약: `docs/api/api-contract-mvp.md` v0.2
- [x] F-ID 추적: `docs/qa/doc-traceability.md`
- [x] 오류 포맷·code: PRD §6.7.2 참조 일치
- [x] 상태 UI: `docs/design/screen-spec-mvp.md` §공통·화면별
- [x] 용어: `docs/requirements/glossary.md` ↔ API 필드명
- [ ] OpenAPI/타입 생성 — 스택 확정(O-1) 후

### FE / BE 분할 (권장)

| 트랙 | Owner | 산출 | 충돌 |
|------|-------|------|------|
| BE | backend-agent | Prisma schema, auth, submit, aggregate | `packages/db`, `app/api` |
| FE | frontend-agent | 라우트·폼·테이블·상태 UI | `apps/web` |
| 통합 | Integration | AC-01~10, gate2 재점검 | submit ↔ D02 |

## 4) 리스크

- [x] `docs/qa/open-issues.md`
- [x] O-1 스택 확정 — ADR-0002
- [x] O-7 인증 — 데모+쿠키

## 5) 승인 기록

| 항목 | 값 |
|------|-----|
| 작성 | docs 세트 2026-05-26 |
| HUMAN | 2026-05-26 — [decision-checklist.md](./decision-checklist.md) |
| PRD | **승인** |
| 디자인 | **Stitch (2B)** 2026-05-26 |
| 스택/배포 | 로컬 DB, Railway, seed 30 |

## 6) 구현 착수

- [x] 제품 경로: repo 루트 Next (`src/app`, `prisma/`)
- [x] mock 전용 경로: **아니오** (Stitch·screen-spec 기준 제품 구현)
- [x] API 연동·상태 UI 착수 (Phase 0~1 구현 완료)

**판정:** Gate 2 **충족** · Phase 0~1 코드 반영. 로컬 AC 검증은 `implementation-status.md` 참고.
