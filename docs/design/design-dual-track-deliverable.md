# 이중 목업 산출물 (2A + 2B)

| 항목 | 값 |
|------|-----|
| PRD | v0.3 (승인) |
| ADR | [0003-design-dual-track](../decisions/0003-design-dual-track.md) |
| 작성 | 2026-05-26 |
| 상태 | **디자인 선택 완료 — B (Stitch)** · 2026-05-26 HUMAN |

---

## 미리보기 (요약)

| 안 | 명령 | URL |
|----|------|-----|
| **2A 자체** | `npx --yes serve mock-internal -p 3456` | http://localhost:3456/ |
| **2B Stitch** | `npx --yes serve docs/design/stitch/html -p 3457` | http://localhost:3457/SCR-A01-login.html |

Stitch 콘솔: [stitch.withgoogle.com](https://stitch.withgoogle.com/) → **`PersonnelEvaluation-토이-인사평정`** (`projectId` `3609283671405022689`)

---

## 2A — 자체 목업

| 항목 | 내용 |
|------|------|
| 위치 | [`mock-internal/`](../../mock-internal/) |
| README | [`mock-internal/README.md`](../../mock-internal/README.md) |
| 톤 | 기업·차분, primary `#1e4d8c`, 다크모드 토글·토큰 |
| 화면 | A01 로그인, A02 대시보드, D01 목록, D02 입력, E01 결과 |

### PRD MVP 화면 대비 (5/5 핵심 플로우)

| SCR | 2A 파일 | 비고 |
|-----|---------|------|
| A01 | login.html | 오류 영역 샘플 |
| A02 | dashboard-admin.html | 사이드바·요약 카드 |
| D01 | evaluate-list.html | 기간 배너·상태 탭 |
| D02 | evaluate-form.html | 실시간 평균·검증 샘플 |
| E01 | results.html | `다면미완료` 행 |

관리(B01~B06)·E02·Phase 2 화면은 **목업 범위 외**(screen-spec §IA).

---

## 2B — Stitch

| 항목 | 내용 |
|------|------|
| API | `STITCH_API_KEY` (`~/.cursor/mcp.json` → stitch env) |
| 생성 | `scripts/stitch-generate.mjs` — **2026-05-26 완료** (~5.5분) |
| 메타 | [`docs/design/stitch/project.json`](./stitch/project.json) |
| HTML·PNG | `docs/design/stitch/html/` (gitignore) |
| README | [`docs/design/stitch/README.md`](./stitch/README.md) |

### projectId · screenId

| label | screenId |
|-------|----------|
| SCR-A01-login | `7e45c10037d7442993d873c34b023f63` |
| SCR-A02-dashboard-admin | `ee8a2e19fd854583884f1e74b13c930b` |
| SCR-D01-evaluate-list | `9b6d951c69f148c2af3969e2a5a88e71` |
| SCR-D02-evaluate-form | `74798506b50e46bd9c06ffc83d208ae9` |
| SCR-E01-results | `263fcb4364334c5db07ded327e0fb0c0` |

**projectId:** `3609283671405022689`

### CLI 참고

| 도구 | 결과 |
|------|------|
| `npx @_davideast/stitch-mcp doctor` | 키·API 정상 |
| `stitch-mcp tool …` | `ScreenInstance` 스키마 오류 → **SDK 스크립트로 대체** |
| 재생성 | `cd scripts && npm install` 후 `node stitch-generate.mjs` |

---

## 2C — PRD 정합 비교

범위: MVP 핵심 5화면 + 공통 UX(한국어·데스크톱·상태 샘플). 전체 IA 15+ 화면은 구현 단계에서 screen-spec 따름.

| 기준 | 2A 자체 | 2B Stitch |
|------|---------|-----------|
| 플랫폼 | 데스크톱 HTML | DESKTOP 생성 |
| 한국어 UI | ✅ | 프롬프트 Korean |
| 톤 | 차분·네이비 (`#1e4d8c`) | 생성물별 블루·Material 느낌 혼재 가능 |
| 다크모드 | **토큰+토글 동작** | 레이아웃 힌트(후속 DS 적용 필요) |
| A01 로그인 | ✅ | ✅ |
| A02 대시보드 | ✅ (관리 메뉴 subset) | ✅ |
| D01 평가 목록 | ✅ 기간 배너 | ✅ |
| D02 평가 입력 | ✅ 평균·검증 UI | ✅ |
| E01 결과 | ✅ 다면미완료 행 | ✅ |
| 로딩 스켈레톤 | 문서·허브 안내 | 미포함(Phase 0) |
| 빈 상태 | 일부 카피 | 생성물에 따라 상이 |
| B01~B06 관리 | 미포함 | 미포함 |
| 상호 링크·네비 | index 허브·수동 링크 | 파일별 단독 HTML |
| 구현 이식성 | Tailwind 이식 용이(이미 CSS 변수) | HTML 추출·컴포넌트 분해 필요 |

**정합 판단:** MVP 데모 플로우(로그인→대시보드→평가→결과)는 **양쪽 모두 식별 가능**. 관리 화면·세밀한 상태(로딩/403)는 **선택 안 확정 후 제품 UI**에서 screen-spec대로 보완.

---

## HUMAN — 선택 기록

| 일자 | 선택 |
|------|------|
| 2026-05-26 | **B — Stitch(2B)** 제품 시각 기준 |

= **디자인 승인 = 구현 착수 승인** (ADR-0003, `gate2-readiness` §6).

**다음:** Phase 0 — Next + Prisma + `docker-compose` + seed 30명, UI는 `docs/design/stitch/html/` 이식. 2A(`mock-internal/`)는 참고만.
