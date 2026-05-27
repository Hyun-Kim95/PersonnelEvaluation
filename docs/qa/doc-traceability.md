# 요구 추적 (PRD F-ID → 문서)

PRD: `personnel-evaluation-prd.md` v0.3 · MVP = Phase 1.

| F-ID | 요약 | API (contract) | 화면 | 데이터 |
|------|------|----------------|------|--------|
| F-1.1 | 역할·메뉴 가드 | 전 엔드포인트 권한 | SCR-A02 라우트 가드 | `user_roles` |
| F-1.2 | 조직 트리 | `/api/org-units` | SCR-B01 | `org_units` |
| F-1.3 | 연도·기간 | `/api/evaluation-years`, `.../period/close` | SCR-B03 | `evaluation_years`, `evaluation_periods` |
| F-1.4 | 평정 단위 | `/api/evaluation-units`, `confirm` | SCR-B04 | `evaluation_units` |
| F-1.5 | 조직 스냅샷 이력 | confirm 시 스냅샷 | SCR-B04 | `org_snapshots` |
| F-1.6 | 평정자 매핑 | `PUT .../mappings` | SCR-B05 | `evaluator_mappings` |
| F-1.7 | 사용자·역할 | `/api/users` | SCR-B02 | `users`, `user_roles` |
| F-2.1 | 항목 비활성 | `PATCH criteria-items` | SCR-C01 | `criteria_items.active` |
| F-2.2 | 유형별 세트 | `evaluationType` | SCR-C01 탭 | |
| F-2.3 | 점수 1~5 | PUT submission | SCR-D02 | `score_lines` |
| F-2.4 | 실시간 평균 | PUT 응답 `typeAverageRaw`, `typeScore` | SCR-D02 | |
| F-2.5 | 임시 저장 | PUT (P1) | SCR-D02 | draft |
| F-2.6 | 제출 검증 | POST submit | SCR-D02 | §6.7.2 codes |
| F-3.1 | 총점 | recalculate | SCR-E01 | `aggregate_results` |
| F-3.2 | 순위 | results `rankOverall`, `rankOrg` | SCR-E01 | |
| F-3.3 | 등급 | results `grade` | SCR-E01 | |
| F-3.4 | 횡비교 | `/results/compare` | SCR-E02 | |
| F-3.5 | 가감점 | Phase 2 | — | `adjustments` |
| F-4.3 | 필터 | GET results 쿼리 | SCR-E01 | |
| F-4.4 | xlsx | GET export | SCR-E01 | |
| F-4.5 | xlsx 업로드 | Phase 2 import | SCR-F02 | |
| F-4.6 | 검색 | `q` | SCR-E01, D01 | |

| (관리) | 재오픈·집계 | `/api/admin/.../reopen`, `recalculate` | SCR-B06, D02(admin) | |
| (엣지) | — | §6.7.2 codes | §6.7.4 UI | |

수용: AC-01~12 → `mvp-acceptance-scenarios.md`.
