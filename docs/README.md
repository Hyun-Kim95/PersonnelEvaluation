# PersonnelEvaluation — 문서 허브

인사평정 토이 프로젝트의 **초기 문서 세트** 인덱스. 요구·정책의 단일 출처(SSOT)는 PRD이며, 아래 문서는 구현·병렬 작업용으로 PRD를 분해·구체화한다.

## SSOT·역할

| 문서 | 경로 | 역할 |
|------|------|------|
| **PRD** | [requirements/personnel-evaluation-prd.md](./requirements/personnel-evaluation-prd.md) | 목표·범위·정책·엣지케이스·수용 기준 (v0.3) |
| **API 계약** | [api/api-contract-mvp.md](./api/api-contract-mvp.md) | REST 경로·스키마·오류·권한 (Gate 2) |
| **화면 스펙** | [design/screen-spec-mvp.md](./design/screen-spec-mvp.md) | 화면 ID·라우트·상태·연동 API |
| **데이터 모델** | [architecture/data-model-mvp.md](./architecture/data-model-mvp.md) | 엔티티·관계·상태값 |
| **아키텍처 개요** | [architecture/overview.md](./architecture/overview.md) | 모듈·흐름·비기능 |
| **용어집** | [requirements/glossary.md](./requirements/glossary.md) | 도메인 용어 |
| **정책 색인** | [requirements/policy-index.md](./requirements/policy-index.md) | PRD §6.5~6.7 빠른 참조 |
| **미확정·리스크** | [qa/open-issues.md](./qa/open-issues.md) | O-1 등 오픈 이슈 |
| **수용 시나리오** | [qa/mvp-acceptance-scenarios.md](./qa/mvp-acceptance-scenarios.md) | MVP 검증 시나리오 |
| **Gate 2 준비** | [qa/gate2-readiness.md](./qa/gate2-readiness.md) | API·상태 UI 정합 체크 |
| **요구 추적** | [qa/doc-traceability.md](./qa/doc-traceability.md) | F-ID → API·화면 |
| **정합 로그** | [qa/doc-consistency-log.md](./qa/doc-consistency-log.md) | 문서 간 충돌·보완 이력 |
| **결정 체크리스트** | [qa/decision-checklist.md](./qa/decision-checklist.md) | 선택 항목·권장안 |

## 설계 결정(ADR)

| ADR | 주제 |
|-----|------|
| [0001-doc-ssot-and-mvp-scope.md](./decisions/0001-doc-ssot-and-mvp-scope.md) | 문서 SSOT·MVP 범위 |
| [0002-recommended-stack.md](./decisions/0002-recommended-stack.md) | 기술 스택(권장안, 확정 전) |

## 폴더

```
docs/
├── README.md                 ← 이 파일
├── requirements/             PRD, 용어, 정책 색인
├── api/                      API 계약
├── design/                   화면 스펙
├── architecture/             개요, 데이터 모델
├── decisions/                ADR
├── qa/                       수용·게이트·오픈 이슈
└── changelog/                릴리즈·문서 변경 (구현 후 기록)
```

## PRD 대비 문서 버전

| PRD | 문서 세트 |
|-----|-----------|
| v0.3 | 초기 세트 2026-05-26 |
| v0.3 | 정합 점검·보완 2026-05-26 (api v0.2, [doc-consistency-log](./qa/doc-consistency-log.md)) |

PRD 변경 시: API·화면·데이터 모델·수용 시나리오 중 **영향 받는 문서만** 동기화한다(`document-change`).
