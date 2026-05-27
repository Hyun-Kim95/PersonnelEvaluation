# ADR-0001: 문서 SSOT 및 MVP 범위

| 항목 | 내용 |
|------|------|
| 상태 | 채택 |
| 일자 | 2026-05-26 |
| 근거 PRD | v0.3 |

## 맥락

토이 프로젝트이나 도메인·정책·엣지케이스가 많아, 구현 전 문서 간 역할을 고정해야 한다.

## 결정

1. **요구·정책·엣지케이스 SSOT** = `docs/requirements/personnel-evaluation-prd.md`만 수정한다. 다른 문서는 “구체화”이며 정책 변경 시 PRD를 먼저 갱신한다.
2. **API SSOT** = `docs/api/api-contract-mvp.md` (오류 코드는 PRD §6.7.2와 **동일 집합** 유지). PRD §9는 개요·링크만.
3. **화면 SSOT** = `docs/design/screen-spec-mvp.md`.
4. **스키마 SSOT** = `docs/architecture/data-model-mvp.md`.
5. **MVP 범위** = PRD §11 Phase 1 + 수용 기준 §13(#1~10). Phase 2 기능은 코드·문서에 “미구현”으로 명시.

## 결과

- 병렬 FE/BE 시 Gate 2 체크리스트(`docs/qa/gate2-readiness.md`)·`doc-traceability.md`로 정합 확인.
- PRD와 API/화면 불일치 시 **PRD 우선**, API/화면을 맞춘다. 점검 이력은 `doc-consistency-log.md`.
