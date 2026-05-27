# ADR-0002: 기술 스택

| 항목 | 내용 |
|------|------|
| 상태 | **채택** (2026-05-26 HUMAN) |
| 근거 | [decision-checklist.md](../qa/decision-checklist.md) D-02, D-03, D-06 |

## 결정

| 층 | 선택 |
|----|------|
| 프론트 | **Next.js (App Router)** + TypeScript |
| UI | **Tailwind** + kit 다크모드 |
| API | **Next.js Route Handlers** (`app/api`) |
| ORM | **Prisma** |
| DB (개발·MVP 운영) | **PostgreSQL — 로컬 Docker Compose만** (Neon/Supabase 미사용) |
| 인증 | **데모 계정** + Prisma seed; **HttpOnly 세션 쿠키** |
| 엑셀 | **exceljs** |
| 앱 배포 | **Railway** (웹 서비스) |
| 시드 규모 | **피평정자 30명** (+ 평정자·관리자·조직) |

## DB·Railway 전제 (중요)

- 일상 개발·데모·MVP 검증의 `DATABASE_URL`은 **로컬 Docker Postgres**를 사용한다.
- **Railway에 올린 앱**은 같은 네트워크에서 DB에 접근할 수 없으므로, 원칙「DB 로컬만」을 유지하면:
  - **기본:** 풀스택 실행은 **로컬** (`docker compose` + `pnpm dev`). Railway는 빌드·환경 검증·선택적 스테이징.
  - **원격 URL에서 DB까지 필요**해지면 그때 **ADR amend**로 Railway Postgres 플러그인 등 **배포 전용 DB** 추가 여부를 따로 결정한다(현재 범위 **미포함**).

## 대안 (기각)

- 2안 Django+React — 미선택.

## 결과

- [x] `architecture/overview.md` 갱신
- [x] 루트 `README.md`·`docker-compose.yml` — Phase 0 반영
