# Stitch 목업 (2B)

| 항목 | 값 |
|------|-----|
| 프로젝트 | `PersonnelEvaluation-토이-인사평정` |
| projectId | `3609283671405022689` |
| 메타 | [`project.json`](./project.json) |
| 생성 | `scripts/stitch-generate.mjs` (`@google/stitch-sdk`) |
| **제품 기준** | **채택** (HUMAN 2026-05-26, ADR-0003) |

## 로컬 미리보기 (HTML)

`docs/design/stitch/html/`는 `.gitignore` 대상(용량). 로컬에 생성된 뒤:

```powershell
npx --yes serve docs/design/stitch/html -p 3457
```

브라우저: http://localhost:3457/SCR-A01-login.html (파일명으로 직접 열기)

PNG 스냅샷: 같은 폴더의 `*.png`

## Stitch 콘솔

1. [stitch.withgoogle.com](https://stitch.withgoogle.com/) 로그인
2. 프로젝트 **`PersonnelEvaluation-토이-인사평정`** 선택
3. 화면별 편집·재생성

## CLI (키: `~/.cursor/mcp.json` → stitch)

```powershell
$env:STITCH_API_KEY = (Get-Content "$env:USERPROFILE\.cursor\mcp.json" -Raw | ConvertFrom-Json).mcpServers.stitch.env.STITCH_API_KEY
npx @_davideast/stitch-mcp doctor
# serve (projectId 필요):
npx @_davideast/stitch-mcp serve -p 3609283671405022689
```

> `stitch-mcp tool …` 은 현재 `ScreenInstance` 스키마 오류로 실패할 수 있음 → 재생성은 SDK 스크립트 또는 콘솔 사용.

## 화면 ID

| label | screenId |
|-------|----------|
| SCR-A01-login | `7e45c10037d7442993d873c34b023f63` |
| SCR-A02-dashboard-admin | `ee8a2e19fd854583884f1e74b13c930b` |
| SCR-D01-evaluate-list | `9b6d951c69f148c2af3969e2a5a88e71` |
| SCR-D02-evaluate-form | `74798506b50e46bd9c06ffc83d208ae9` |
| SCR-E01-results | `263fcb4364334c5db07ded327e0fb0c0` |

재생성: `scripts` 폴더에서 `node stitch-generate.mjs` (기존 projectId 유지 로직은 스크립트 참고).
