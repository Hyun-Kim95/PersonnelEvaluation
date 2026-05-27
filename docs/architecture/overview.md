# 아키텍처 개요

| 항목 | 값 |
|------|-----|
| PRD | v0.3 |
| 스택 | [ADR-0002](../decisions/0002-recommended-stack.md) **채택** |
| 배포 | Railway(앱) · DB 로컬 Docker |
| 디자인 | [ADR-0003](../decisions/0003-design-dual-track.md) 2A+2B |

## 시스템 맥락

```mermaid
flowchart TB
  subgraph client [Browser]
    Web[Next.js Web App]
  end
  subgraph server [Application]
    API[REST API]
    Auth[Auth Session]
    Domain[Evaluation Domain Service]
  end
  subgraph data [Data]
    DB[(PostgreSQL)]
  end
  Web --> API
  API --> Auth
  API --> Domain
  Domain --> DB
```

- **단일 테넌트** 가상 회사 1곳.
- 외부 HR/ERP **연동 없음**.

## 논리 모듈

| 모듈 | 책임 | 주요 엔티티 |
|------|------|-------------|
| **Identity** | 로그인·역할·사용자 | User, UserRole |
| **Organization** | 조직 트리·스냅샷 | OrgUnit, OrgSnapshot |
| **EvaluationSetup** | 연도·단위·확정·항목 | EvaluationYear, EvaluationUnit, CriteriaItem, CriteriaSnapshot |
| **Assignment** | 피평정자·매핑 | Reviewee, EvaluatorMapping |
| **Scoring** | 입력·제출·검증 | ScoreSubmission, ScoreLine |
| **Aggregation** | 유형점수·총점·순위·등급 | AggregateResult |
| **Reporting** | 조회·필터·xlsx | (쿼리·export) |

## 핵심 흐름

### 1. 확정

`EvaluationUnit(draft)` → validate → create snapshots → `confirmed`.

### 2. 제출

`confirm` 시 submission(draft) 시드 → `PUT submission` (version++) → `POST submit` → rules A+C → `submitted`.  
관리자 `reopen` · 연도 `period/close`: [api-contract](../api/api-contract-mvp.md).

### 3. 집계

필수 유형 완료 → normalize type scores → apply weights → rank → grade bands.

로직 SSOT: PRD §6.5~6.6. 구현은 **서버 단일 함수**로 테스트 가능하게 유지.

## 권한

- API 미들웨어: JWT/세션 → `req.user` + roles.
- 리소스 핸들러: 매핑·subtree·submission 소유자 검사.
- PRD §4.2, §6.6 P-04~P-05.

## 비기능 (MVP)

| 항목 | 목표 |
|------|------|
| 성능 | 결과 목록 1,000행·2s |
| 보안 | bcrypt, HTTPS, CSRF(쿠키 시) |
| 시간 | UTC DB, KST UI |
| 백업 | DB 덤프 문서화 |

## 저장소 구조 (권장안 확정 시)

```
apps/web/          # Next.js UI
packages/db/       # Prisma schema (또는 단일 app/prisma)
docs/              # 본 문서 세트
```

## 확정 스택 (요약)

| 층 | 기술 |
|----|------|
| App | Next.js App Router, TypeScript, Tailwind |
| API | `app/api` Route Handlers |
| Data | Prisma, PostgreSQL (**docker compose**, 로컬) |
| Auth | HttpOnly cookie, demo users (seed) |
| Export | exceljs |
| Deploy | **Railway** (앱; DB는 로컬 — [ADR-0002](../decisions/0002-recommended-stack.md)) |
| Seed | 피평정자 **30명** |

Phase 0: `docker-compose.yml` + README `pnpm dev` 추가 예정.

## 관련 문서

- [data-model-mvp.md](./data-model-mvp.md)
- [api-contract-mvp.md](../api/api-contract-mvp.md)
- [screen-spec-mvp.md](../design/screen-spec-mvp.md)
