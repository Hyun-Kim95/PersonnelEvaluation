# MVP 수용·검증 시나리오

| 항목 | 값 |
|------|-----|
| PRD | §13 수용 기준 #1~10 |
| 목적 | Gate 3 / `verify-change` 입력 |

## 전제 데이터

- 연도 **2025**, 평정 단위 1개 확정.
- Reviewee **30명**(HUMAN D-06), 항목 5개(1차 3·2차 2·다면 2 등).
- 데모 계정: `admin`, `eval1`(1차), `mgr1`(중간 관리자).

---

## AC-01 설정 (PRD #1)

| 단계 | 행위 | 기대 |
|------|------|------|
| 1 | admin으로 연도 2025·가중치·등급·**기간** 저장 | 200 PUT `/api/evaluation-years/2025` |
| 2 | 조직 스냅샷·reviewee **30**·매핑·항목 5 | 확정 전 draft |
| 3 | 평정 단위 확정 | `confirmed`, 스냅샷 ID 생성 |

---

## AC-02 제출 차단 (PRD #2)

| 단계 | 행위 | 기대 |
|------|------|------|
| 1 | eval1이 reviewee A에 항목 평균 &lt; minAverage 입력 | UI 평균 표시 |
| 2 | 제출 | **422** `SUBMIT_BELOW_MIN_AVERAGE` |
| 3 | 기준 이상으로 수정 후 제출 | **200** submitted |

---

## AC-03 집계 (PRD #3)

| 단계 | 행위 | 기대 |
|------|------|------|
| 1 | A에 대해 1·2·다면 **전원** 제출 | |
| 2 | admin recalculate | totalScore, rank, grade |
| 3 | 1명이라도 다면 미제출 | `PEER_INCOMPLETE`, 총점 `—` |

---

## AC-04 횡비교 (PRD #4)

| 단계 | 행위 | 기대 |
|------|------|------|
| 1 | 2024 aggregate 시드 존재 | |
| 2 | E02 compare 2024+2025 | 동일 employee_no 행, 2024 없으면 `—` |

---

## AC-05 행정 (PRD #5)

| 단계 | 행위 | 기대 |
|------|------|------|
| 1 | E01 필터 org + grade | 목록 필터링 |
| 2 | xlsx export | 파일 다운로드, 헤더 포함 |

---

## AC-06 권한 (PRD #6)

| 단계 | 행위 | 기대 |
|------|------|------|
| 1 | eval1 → POST recalculate | **403** |

---

## AC-07 기간 (PRD #7)

| AC | 조건 | 기대 |
|----|------|------|
| 7a | `now < start` submit | 409 `PERIOD_NOT_STARTED` |
| 7b | 마감 후 submit | 409 `PERIOD_CLOSED` |

---

## AC-08 동시성 (PRD #8)

| 단계 | 행위 | 기대 |
|------|------|------|
| 1 | 탭1 PUT version=1 성공 | |
| 2 | 탭2 PUT version=1 | 409 `VERSION_CONFLICT` |

---

## AC-09 다면 미완 UI (PRD #9)

| 단계 | 행위 | 기대 |
|------|------|------|
| 1 | 다면 2명 중 1명만 제출 | E01 뱃지·총점 `—` |

---

## AC-11 사용자·기간 (문서 G-1, G-2)

| 단계 | 행위 | 기대 |
|------|------|------|
| 1 | admin이 사용자 1명·역할 `EVALUATOR_FIRST` 생성 | 200 |
| 2 | admin이 연도 기간 **마감** | POST period/close → 이후 submit 409 |

## AC-12 Submission 시드 (문서 G-3)

| 단계 | 행위 | 기대 |
|------|------|------|
| 1 | 단위 확정 후 eval1 `GET /api/my-assignments` | 매핑된 `submissionId` 존재(draft) |
| 2 | 별도 POST submission 없음 | |

## AC-10 확정 차단 (PRD #10)

| 단계 | 행위 | 기대 |
|------|------|------|
| 1 | reviewee 0명 상태에서 confirm | 422 `CONFIRM_PRECONDITION_FAILED` |

---

## 엣지 샘플 (선택)

| ID | PRD | 시나리오 |
|----|-----|----------|
| E-A3 | A-3 | admin reopen → draft → 재제출 → 집계 갱신 |
| E-B4 | B-4 | confirmed 후 mapping PUT → 409 |
| E-F3 | F-3 | 필터 0건 empty-filter |
| E-G3 | G-3 | 제출 있는 user 삭제 → 409 |

---

## 자동화 (권장)

| 우선 | 대상 |
|------|------|
| P0 | 집계 함수 단위 테스트(정규화·가중치·동점) |
| P0 | submit 검증 422/409 |
| P1 | AC-01~06 API 통합 |
| P2 | E2E Playwright AC-02, AC-07 |
