import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { caseStudyCovers, caseStudySize, siteConfig } from "../app/seo";

const root = join(process.cwd(), "public");
const output = join(root, "og", "case-studies");

async function renderCover(cover: (typeof caseStudyCovers)[number]) {
  const [regular, medium, shot] = await Promise.all([
    readFile(join(root, "fonts/zalando-sans-semi-expanded-regular.ttf")),
    readFile(join(root, "fonts/zalando-sans-semi-expanded-medium.ttf")),
    readFile(join(root, "images", cover.screenshot)),
  ]);

  const image = new ImageResponse(
    <div style={{
      ...caseStudySize, display: "flex", flexDirection: "column", overflow: "hidden",
      backgroundImage: "linear-gradient(180deg, #fff, #f2eaf7 75%, #f4e4ff)",
      color: "#2e0b42", fontFamily: "Zalando", padding: "46px 64px",
    }}>
      <div style={{
        display: "flex", justifyContent: "space-between", fontSize: 26, fontWeight: 500,
        borderBottom: "1px solid #2e0b4240", paddingBottom: 22,
      }}>
        <span>{siteConfig.siteName}</span>
        <span style={{ color: "#6b318c" }}>Case study</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", width: 440, flex: 1, justifyContent: "center" }}>
        <div style={{
          color: "#190625", fontWeight: 500, lineHeight: 1.05,
          fontSize: Math.min(96, 640 / Math.max(...cover.name.split(" ").map((word) => word.length))),
          letterSpacing: "-0.035em",
        }}>{cover.name}</div>
        <div style={{ fontSize: 34, lineHeight: 1.25, marginTop: 22, textWrap: "balance" }}>{cover.tagline}</div>
        <div style={{ fontSize: 25, color: "#6b318c", marginTop: 48 }}>{siteConfig.name}</div>
      </div>
      {/* The supplied window includes its own corners and shadow. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img alt="" src={`data:image/png;base64,${shot.toString("base64")}`}
        width={794} style={{ position: "absolute", left: 498, top: 136 }} />
    </div>,
    {
      ...caseStudySize,
      fonts: [
        { name: "Zalando", data: regular, weight: 400 },
        { name: "Zalando", data: medium, weight: 500 },
      ],
    },
  );
  await writeFile(join(output, cover.file), new Uint8Array(await image.arrayBuffer()));
}

async function generateCovers() {
  await mkdir(output, { recursive: true });
  for (const cover of caseStudyCovers) await renderCover(cover);
}

generateCovers().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
