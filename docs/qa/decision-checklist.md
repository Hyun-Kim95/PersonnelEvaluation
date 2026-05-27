# 결정 체크리스트 (HUMAN)

| 갱신 | 2026-05-26 |
| 확정일 | **2026-05-26** (사용자 응답 반영) |
| PRD | v0.3 — **승인** |

---

## 확정 요약

| ID | 선택 |
|----|------|
| D-01 | **승인** |
| D-02 | 1안 · Route Handlers · **DB 로컬 Docker만** · Tailwind · exceljs |
| D-03 | 데모+seed · **HttpOnly 쿠키** |
| D-04 | UI 이중 목업 후 **Stitch(2B) 선택** · 다크모드 포함 · 기업 차분 |
| D-05 | 전부 권장(B-3 경고허용, O-8, W 0.4/0.4/0.2, minAvg 3.0, 등급 4단계, E-3 403) |
| D-06 | **Railway** · 비공개 · 시드 **30명** |
| P2 | 전부 권장(Phase 2 연기) |

---

## P0 — 구현 착수 전

### D-01 PRD 승인

| 선택 |
|------|
| **승인** (2026-05-26) |

---

### D-02 기술 스택 (O-1) ✅

| 항목 | 선택 |
|------|------|
| 전체 스택 | **1안** Next.js + TS + Prisma + PostgreSQL |
| API | **Route Handlers** |
| DB | **로컬 Docker만** (Neon/Supabase 안 씀) |
| UI | **Tailwind** |
| 엑셀 | **exceljs** |

→ [ADR-0002](../decisions/0002-recommended-stack.md)

---

### D-03 인증 (O-7) ✅

| 항목 | 선택 |
|------|------|
| 로그인 | **데모 + seed** |
| 세션 | **HttpOnly 쿠키** |
| 초기 계정 | **Prisma seed** |

---

## P1 — MVP 1차 스프린트 전

### D-04 디자인 ✅

| 항목 | 선택 |
|------|------|
| 이중 목업 | 2A + 2B 완료 (2026-05-26) |
| **디자인 선택** | **B — Stitch(2B)** (2026-05-26 HUMAN) |
| 다크모드 | **포함** (제품에서 토큰·토글 구현) |
| 톤 | **기업 차분** |

→ [ADR-0003](../decisions/0003-design-dual-track.md) · 시각 SSOT [`stitch/project.json`](../design/stitch/project.json)  
**상태:** 디자인 승인 완료 → **제품 구현 착수 가능** (`70-client-lifecycle`).

---

### D-05 운영·정책 ✅ (권장)

| 항목 | 선택 |
|------|------|
| B-3 | **경고 후 허용** |
| E-3 | **403** |
| O-8 | **1+2+다면** |
| W1:W2:W3 | **0.4 : 0.4 : 0.2** |
| minAverage | **3.0** |
| 등급 | **S≥90, A≥80, B≥70, C≥60** |

---

### D-06 배포·환경 ✅

| 항목 | 선택 |
|------|------|
| 호스팅 | **Railway** (앱) |
| DB | **로컬 Docker** (D-02와 동일 — Railway 앱↔로컬 DB는 기본 미연결, ADR-0002 참고) |
| 공개 | **비공개** |
| 시드 | **30명** (피평정자 기준) |

---

## P2 ✅ (권장·연기)

O-9 off · O-6b 없음 · 피평정자 열람 MVP 불가 · 임시저장 PUT=draft · 엑셀 업로드/보고서/감사로그/Idempotency Phase 2.

---

## 다음 단계

1. ~~O-1, O-7 닫기~~ → `open-issues.md` 반영됨  
2. ~~단계 2A+2B~~ · ~~디자인 HUMAN 선택 (B Stitch)~~  
3. **Phase 0 (제품):** `docker-compose` + Next + Prisma + seed 30명 — Stitch HTML 기준 UI 이식  
4. (선택) Railway 배포 시 **D-07** 원격 DB 여부 확정
