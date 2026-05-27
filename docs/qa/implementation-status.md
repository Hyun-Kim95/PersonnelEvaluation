# 구현 상태 (UX 보강 완료)

| 항목 | 값 |
|------|-----|
| 갱신 | 2026-05-26 |
| 빌드 | `npm run build` (로컬 실행) |
| API 계약 | v0.3 (`docs/api/api-contract-mvp.md`) |
| DB | 로컬 Docker Compose (`docker compose up -d`) 필요 |

## 완료 범위

### S0~S2a (이전)
- 공통 UI: Toast, PageHeader, Breadcrumbs, StateBlock, ui/*, `api/client`
- 메뉴 IA: `AppShell` 섹션형 사이드바
- 마스터: `/admin/org`, `/admin/users`, `/admin/criteria`, `/admin/years`, `/admin/years/[year]`

### S2b — 평정 운영·제출 관리
- API: `GET /api/admin/submissions`, `POST .../reopen`, `POST /api/evaluation-units/:id/confirm`, `GET /api/reviewees/:id/mappings`
- 화면: `/admin/units`, `/admin/units/[id]`, `/admin/units/[id]/mappings`, `/admin/submissions`
- B-3: 1차 미매핑 경고 후 확정 허용

### S3 — 결과·대시보드·평가 UX
- `/results`: 연도·단위·부서·등급·검색·페이지네이션
- `/results/compare`: 연도 멀티 선택
- `/`: D-day·다음 할 일 링크(관리자·평정자·조직장)
- `/evaluate`, `/evaluate/[id]`: 기간 배너·토스트·VERSION_CONFLICT 안내
- `GET /api/results`: `orgUnitId` 필터

### S4 — 문서
- `screen-spec-mvp.md`: IA 문단, `/admin/years`·`/admin/units` 목록 라우트
- 본 파일, `doc-consistency-log.md` (계약 bump)

## 로컬 AC spot-check (AC-01~05)

### Playwright E2E (권장)

DB·시드 준비 후 한 번에 화면 spot-check:

```powershell
docker compose up -d
npm run db:push
npm run db:seed
npx playwright install chromium
npm run test:e2e
```

- 스펙: `e2e/ac-spot-check.spec.ts` (AC-01~05, Chromium)
- `e2e/global-setup.ts`: 2025 평가 기간을 E2E용으로 자동 연장(시드 종료일이 지난 환경 대비)
- `beforeAll`: 단위 확정·기간 API 보조
- dev 서버가 이미 떠 있으면 `reuseExistingServer`로 재사용 (포트 기본 `3000`, `PLAYWRIGHT_BASE_URL`로 변경 가능)
- UI 모드: `npm run test:e2e:ui`
- 리포트: `npm run test:e2e:report`

### 수동 spot-check

관리자(`admin@demo.local` / `demo1234`):

1. **AC-01** 부서·사용자: `/admin/org`, `/admin/users`
2. **AC-02** 항목·연도: `/admin/criteria`, `/admin/years`
3. **AC-03** 단위·대상·매핑·확정: `/admin/units` → 상세 → 매핑 → 확정
4. **AC-04** 평가 제출: eval1 → `/evaluate` 제출
5. **AC-05** 집계·결과·제출 관리: `/results`, `/admin/submissions`

## 로컬 검증 절차

```powershell
docker compose up -d
Copy-Item .env.example .env
npm install
npm run db:push
npm run db:seed
npm run build
npm run dev
npm run test:e2e
```

전체 AC: `docs/qa/mvp-acceptance-scenarios.md`

## 미실행 (환경)

- Docker 미기동 시 Prisma P1000 — DB 먼저 기동
- 런타임 E2E 자동화는 미구성; 위 spot-check 수동
