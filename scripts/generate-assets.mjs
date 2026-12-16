import { chromium } from "playwright";
import { readFile, mkdir } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { caseStudies } from "../src/content/case-studies.ts";
import { personalProjects } from "../src/content/personal-projects.ts";
import { profile } from "../src/content/profile.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const baseURL = process.env.PREVIEW_URL || "http://127.0.0.1:3000";
const socialOnly = process.argv.includes("--social-only");
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 900 },
    deviceScaleFactor: 1,
  });
  if (!socialOnly) {
    const response = await page.goto(`${baseURL}/resume`, {
      waitUntil: "networkidle",
    });
    if (!response?.ok())
      throw new Error(
        "Resume preview is unavailable. Start npm run dev first.",
      );
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => {
      const documentBody = document.querySelector(".resume-document");
      if (!documentBody) throw new Error("Resume document is missing.");
      const walker = document.createTreeWalker(
        documentBody,
        NodeFilter.SHOW_TEXT,
      );
      while (walker.nextNode()) {
        walker.currentNode.textContent =
          walker.currentNode.textContent?.replace(/[\u2010-\u2015]/g, "-") ??
          "";
      }
    });
    await mkdir(resolve(root, "output/pdf"), { recursive: true });
    const pdf = resolve(root, "output/pdf/lee-myungpil-resume.pdf");
    await page.pdf({
      path: pdf,
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
      tagged: true,
    });
  }

  const font = (
    await readFile(resolve(root, "src/app/fonts/PortfolioSans.woff2"))
  ).toString("base64");
  await page.setViewportSize({ width: 1200, height: 630 });
  await page.emulateMedia({ media: "screen" });
  await mkdir(resolve(root, "public/og"), { recursive: true });
  const mark = await readFile(resolve(root, "src/app/icon.svg"), "utf8");
  const accents = {
    blue: "#a9caff",
    violet: "#e6b7fb",
    green: "#9ddfc9",
    "lart-marketing": "#ffc89a",
    "chinese-vocabulary": "#ffa9b2",
  };
  const cards = [
    {
      title: "복잡한 요구를,<br>작동하는 제품으로",
      label: profile.englishName,
      detail: profile.role,
      file: "public/og.png",
    },
    {
      title: `${profile.name} 이력서`,
      label: profile.englishName,
      detail: profile.role,
      file: "public/og/resume.png",
    },
    ...caseStudies.map((study) => ({
      title: study.title,
      label: `주요 프로젝트  ${study.index}`,
      detail: study.shortRole,
      accent: accents[study.accent],
      file: `public/og/${study.slug}.png`,
    })),
    ...personalProjects.map((project) => ({
      title: project.title,
      label: `개인 프로젝트  ${project.index}`,
      detail: project.role,
      accent: accents[project.slug],
      file: `public/og/${project.slug}.png`,
    })),
  ];
  for (const card of cards) {
    await page.setContent(`<!doctype html>
      <html lang="ko"><head><meta charset="utf-8"><style>
        @font-face {
          font-family: P;
          src: url(data:font/woff2;base64,${font});
          font-weight: 100 900;
        }
        body {
          --accent: ${card.accent ?? "#d1bbff"};
          margin: 0;
          color: #faf9ff;
          font-family: P, sans-serif;
          background:
            radial-gradient(ellipse 42% 85% at 92% 90%, color-mix(in srgb, var(--accent) 38%, transparent), transparent),
            #151518;
        }
        header { display: flex; gap: 17px; align-items: center; font-size: 31px; font-weight: 600; }
        main { height: 630px; box-sizing: border-box; padding: 62px 80px; }
        article { display: grid; align-content: center; gap: 25px; height: 420px; width: 890px; }
        small { color: var(--accent); font-size: 24px; white-space: pre; letter-spacing: .04em; }
        h1 {
          font-size: 86px; line-height: 1.17; font-weight: 600; letter-spacing: -.06em;
          word-break: keep-all; text-wrap: balance; margin: 0;
        }
        h1::after { content: "."; color: var(--accent); }
        span { color: #d0ced8; font-size: 31px; letter-spacing: -.02em; }
        .rays { position: absolute; inset: 0; z-index: -1; stroke: var(--accent); fill: none; }
        .rim {
          position: absolute; inset: 0 94px 54px 0; z-index: -1;
          border: solid white; border-width: 0 4px 4px 0; border-bottom-right-radius: 86px;
          mask-image: linear-gradient(140deg, transparent 45%, black 90%);
          mask-clip: no-clip;
          filter: drop-shadow(0 0 5px white) drop-shadow(0 0 12px var(--accent)) drop-shadow(0 0 32px var(--accent));
        }
      </style></head><body>
        <main>
          <header>${mark}${profile.name}</header>
          <article>
            <small>${card.label}</small>
            <h1>${card.title}</h1>
            <span>${card.detail}</span>
          </article>
          <svg class="rays" viewBox="0 0 1200 630" opacity=".27">
            ${Array.from({ length: 9 }, (_, i) =>
              `<path d="M1104 50 V${110 + i * 38} Q1104 574 ${240 + i * 85} 574 H0"/>`
            ).join("")}
          </svg>
          <div class="rim"></div>
        </main>
      </body></html>`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: resolve(root, card.file), type: "png" });
  }
  console.log(
    socialOnly
      ? `Generated ${cards.length} social images.`
      : `Generated resume preview and ${cards.length} social images. The public resume PDF was preserved. Verify the preview page count after generation.`,
  );
} finally {
  await browser.close();
}
