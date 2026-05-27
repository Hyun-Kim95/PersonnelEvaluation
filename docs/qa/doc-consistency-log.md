# 문서 정합 점검 로그

| 점검일 | 범위 | 문서 세트 |
|--------|------|-----------|
| 2026-05-26 | UX 보강 S2b~S4 | api-contract **v0.3** (`GET /api/admin/submissions`, `GET .../mappings`); screen-spec IA·B03a/B04a |

## 해소한 충돌

| ID | 충돌 | 해소 |
|----|------|------|
| X-1 | API 경로 `/auth/login` vs PRD `/api/*` | 모든 경로 **`/api` 접두** 통일 |
| X-2 | 화면 `ADMIN` vs 용어집 `SYSTEM_ADMIN` | 화면·API **`SYSTEM_ADMIN`** 통일 |
| X-3 | PUT submission `criteriaItemId` vs 확정 후 스냅샷 | 확정 후 **`criteriaSnapshotItemId`** (§api 계약) |
| X-4 | PATCH `org-units` “확정 후 409” vs PRD | **라이브 조직 트리**는 확정 후에도 수정 가능; **확정 단위·스냅샷**만 불변 |
| X-5 | PRD `POST /org-snapshots` vs API | 스냅샷 생성은 **`evaluation-units/:id/confirm`** 으로 통합(문서 명시) |
| X-6 | `rank` 단일 필드 vs PRD 전사·조직별 순위 | **`rankOverall`**, **`rankOrg`** 분리 |
| X-7 | 등급 `UNASSIGNED` | 결과 API·glossary·데이터 모델 반영 |

## 보완한 누락

| ID | 누락 | 보완 문서 |
|----|------|-----------|
| G-1 | F-1.7 사용자·역할 API | `api-contract` §Users |
| G-2 | F-1.3 기간 **마감** API | `POST .../period/close` |
| G-3 | Submission **생성 시점** | api + data-model §Submission bootstrap |
| G-4 | SCR-B02·관리자 **재오픈** UI | `screen-spec` SCR-B06, D02 admin |
| G-5 | F-ID ↔ API/화면 추적 | `doc-traceability.md` |
| G-6 | 연도당 기간 1개(MVP) | data-model, api |
| G-7 | gate2 체크박스 모순 | `gate2-readiness` 수정 |
| G-8 | PRD §9 vs api-contract 이중 정의 | PRD는 api-contract **위임** |

## 잔여(의도적)

| 항목 | 사유 |
|------|------|
| O-1 스택 | ADR-0002 제안만 |
| OpenAPI 파일 | 스택 확정 후 |
| SCR-F01/F02, G01 | Phase 2 (PRD §11) |

다음 점검: PRD 버전 변경 시 본 로그에 행 추가.
