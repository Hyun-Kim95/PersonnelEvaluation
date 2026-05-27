# ADR-0003: UI 디자인 이중 트랙

| 항목 | 내용 |
|------|------|
| 상태 | **채택** (2026-05-26 HUMAN) |
| 근거 | decision-checklist D-04 |

## 결정

- **2A 자체 목업** + **2B Stitch** 를 **병렬** 진행 후, **HUMAN 디자인 선택** 1안으로 제품 구현(`client-project-lifecycle` 단계 2~3).
- 다크모드: **MVP 포함**(토큰 최소).
- 톤: **기업·차분**(인사 도메인).

## 구현 순서

1. PRD 승인 ✅  
2. 단계 2A/2B (기능 연결 없는 목업·Stitch) ✅  
3. 2C 정합 → HUMAN 디자인 선택 ✅  
4. Gate 2 체크리스트 → **제품 코드** 구현(목업 전용 경로만 반복 금지) ← **착수 가능**

## 선택 결과 (2026-05-26 HUMAN)

| 항목 | 값 |
|------|-----|
| 선택 | **B — 2B Stitch** |
| 시각 SSOT | `docs/design/stitch/project.json` · `docs/design/stitch/html/*.html` |
| projectId | `3609283671405022689` |
| 2A 자체 | 참고·토큰 참조만(제품 픽셀 기준 아님) |

- **디자인 승인 = 구현 착수 승인** (`70-client-lifecycle`, ADR-0003).
- 다크모드·기업 차분 톤은 D-04 유지; Stitch 생성물에 없는 상태(로딩·403 등)는 `screen-spec-mvp.md`대로 제품에서 보완.

## 결과

- 기능·라우트 SSOT: `screen-spec-mvp.md` (변경 없음).
- 시각·컴포넌트 레이아웃 SSOT: **Stitch HTML** + 콘솔 프로젝트 `PersonnelEvaluation-토이-인사평정`.
