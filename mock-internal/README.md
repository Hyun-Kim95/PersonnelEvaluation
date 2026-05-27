# mock-internal (2A 자체 목업)

| 항목 | 값 |
|------|-----|
| 트랙 | 2A — 자체 디자인 |
| 연동 | 없음 (정적 HTML) |
| PRD | v0.3 `docs/design/screen-spec-mvp.md` |

## 로컬 미리보기

```powershell
npx --yes serve mock-internal -p 3456
```

브라우저: http://localhost:3456/

## 포함 화면

| 파일 | SCR |
|------|-----|
| login.html | A01 |
| dashboard-admin.html | A02 |
| evaluate-list.html | D01 |
| evaluate-form.html | D02 |
| results.html | E01 |

다크모드: 우측 상단 토글 · `localStorage` 유지.
