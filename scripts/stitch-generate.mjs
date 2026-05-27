/**
 * Stitch 2B — @google/stitch-sdk (STITCH_API_KEY 환경 변수 필수)
 * stitch-mcp `tool` 서브커맨드 스키마 오류 시 SDK 경로 사용.
 *
 * 사용: cd scripts && npm install && $env:STITCH_API_KEY="..." ; node stitch-generate.mjs
 */
import { mkdir, writeFile, readFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { stitch } from "@google/stitch-sdk";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const OUT_DIR = join(ROOT, "docs", "design", "stitch");
const HTML_DIR = join(OUT_DIR, "html");

const PROJECT_TITLE = "PersonnelEvaluation-토이-인사평정";

const SCREENS = [
  {
    id: "SCR-A01-login",
    deviceType: "DESKTOP",
    prompt: `Korean enterprise HR "인사평정" web app login page.
Desktop web, clean corporate style (not playful). Company name placeholder "인사평정 시스템".
Email and password fields, login button, subtle error state hint area.
Light mode default with visible dark mode toggle icon in corner.
Accessible labels, high contrast. No lorem marketing fluff.`,
  },
  {
    id: "SCR-A02-dashboard-admin",
    deviceType: "DESKTOP",
    prompt: `Admin dashboard for personnel evaluation system (Korean enterprise UI).
Left sidebar: 조직, 사용자, 평정 연도, 평정 단위, 평가 항목, 결과, 제출 관리.
Main area: summary cards (미제출 12, 마감 D-3, 대상 30명), small table preview.
Header with user menu. Corporate blue accent. Light + dark mode ready layout.`,
  },
  {
    id: "SCR-D01-evaluate-list",
    deviceType: "DESKTOP",
    prompt: `Evaluator view: "내 평가 대상" list for 1st/2nd/peer evaluation.
Table columns: 피평정자, 부서, 평정 유형, 상태(미작성/작성중/제출완료), action button.
Filter tabs 1차/2차/다면. Banner example "평가 입력 기간: 2025.01.01–01.31".
Desktop web, Korean labels, corporate HR style, pagination at bottom.`,
  },
  {
    id: "SCR-D02-evaluate-form",
    deviceType: "DESKTOP",
    prompt: `Evaluation score entry form for one reviewee (Korean HR app).
Show reviewee name and department header. 5 criteria rows with 1-5 integer score inputs.
Live summary box: "유형 평균 3.8" and "유형 점수 70/100".
Save and Submit buttons. Validation error example on one field.
Read-only state badge optional. Desktop, corporate, accessible form layout.`,
  },
  {
    id: "SCR-E01-results",
    deviceType: "DESKTOP",
    prompt: `HR admin results table: rankings and grades (인사평정 결과).
Filters row: 연도, 부서, 등급, 검색. Table: 사번, 이름, 부서, 총점, 등급, 전사순위, 조직순위, 상태(완료/다면미완료).
Some rows show dash for incomplete aggregate. Export Excel button.
Desktop data table, Korean enterprise style, sticky header.`,
  },
];

async function downloadUrl(url, destPath) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Download failed ${res.status}: ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  await writeFile(destPath, buf);
}

async function main() {
  if (!process.env.STITCH_API_KEY) {
    console.error("STITCH_API_KEY is not set.");
    process.exit(1);
  }

  await mkdir(HTML_DIR, { recursive: true });

  console.log("Creating Stitch project...");
  const project = await stitch.createProject(PROJECT_TITLE);
  const projectId = project.projectId;
  console.log("projectId:", projectId);

  const manifest = {
    title: PROJECT_TITLE,
    projectId,
    stitchConsoleHint: "https://stitch.withgoogle.com/ (로그인 후 프로젝트 목록에서 확인)",
    generatedAt: new Date().toISOString(),
    screens: [],
  };

  for (const spec of SCREENS) {
    console.log(`Generating ${spec.id}... (may take several minutes)`);
    const screen = await project.generate(spec.prompt, spec.deviceType);
    const htmlUrl = await screen.getHtml();
    const imageUrl = await screen.getImage();

    const htmlPath = join(HTML_DIR, `${spec.id}.html`);
    const pngPath = join(HTML_DIR, `${spec.id}.png`);

    await downloadUrl(htmlUrl, htmlPath);
    try {
      await downloadUrl(imageUrl, pngPath);
    } catch (e) {
      console.warn(`  screenshot skip: ${e.message}`);
    }

    manifest.screens.push({
      screenId: screen.screenId,
      label: spec.id,
      htmlFile: `html/${spec.id}.html`,
      imageFile: `html/${spec.id}.png`,
      htmlUrl,
      imageUrl,
    });
    console.log(`  done screenId=${screen.screenId}`);
  }

  await writeFile(join(OUT_DIR, "project.json"), JSON.stringify(manifest, null, 2), "utf8");
  console.log("Wrote docs/design/stitch/project.json");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
