import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const alt = `${site.name}: Go touch grass. ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * The page's own serif, for the share card only. Google serves TrueType when the request
 * carries no modern-browser UA, which is what satori can parse. If the build has no network
 * the card just falls back to the built-in sans.
 */
async function serifTTF(text: string) {
  try {
    const api = `https://fonts.googleapis.com/css2?family=Instrument+Serif&text=${encodeURIComponent(text)}`;
    const css = await fetch(api).then((r) => r.text());
    const url = css.match(/src:\s*url\((https:\/\/[^)]+)\)/)?.[1];
    if (!url) return null;
    return await fetch(url).then((r) => r.arrayBuffer());
  } catch {
    return null;
  }
}

/** A strip of the field, drawn the same way every build. */
function grass(w: number, h: number) {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const n = 520;
  let blades = `<rect y="${h * 0.66}" width="${w}" height="${h}" fill="#3f8f2a"/>`;
  for (let i = 0; i < n; i++) {
    const near = i / n;
    const x = rnd() * w;
    const len = h * (0.36 + near * 0.26 + rnd() * 0.36);
    const lean = (rnd() - 0.42) * len * 0.5;
    const half = 2 + near * 6;
    const fill = `hsl(${Math.round(90 + rnd() * 24)},${Math.round(55 + near * 12)}%,${Math.round(54 - near * 26 + rnd() * 10)}%)`;
    const p = (v: number) => v.toFixed(1);
    blades += `<path fill="${fill}" d="M${p(x - half)} ${h}Q${p(x - half)} ${p(h - len * 0.6)} ${p(x + lean)} ${p(h - len)}Q${p(x + half)} ${p(h - len * 0.55)} ${p(x + half)} ${h}Z"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${blades}</svg>`;
}

const dataUri = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

export default async function OpengraphImage() {
  const mark = dataUri(readFileSync(join(process.cwd(), "public", "mark.svg"), "utf8"));
  const data = await serifTTF("Go touch grass." + site.name);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: "52px 68px",
          background: "linear-gradient(180deg,#8fcdf0 0%,#bde3f6 44%,#e9f6ee 80%)",
          color: "#0b3d1e",
          fontFamily: data ? "Serif" : undefined,
        }}
      >
        <img
          src={dataUri(grass(1200, 260))}
          width={1200}
          height={260}
          alt=""
          style={{ position: "absolute", left: 0, bottom: 0 }}
        />
        <div style={{ display: "flex", alignItems: "center", fontSize: 44 }}>
          <img src={mark} width={60} height={60} alt="" style={{ marginRight: 18 }} />
          {site.name}
        </div>
        <div style={{ display: "flex", marginTop: 26, fontSize: 204, lineHeight: 1, letterSpacing: "-0.035em" }}>
          Go touch grass.
        </div>
      </div>
    ),
    {
      ...size,
      fonts: data ? [{ name: "Serif", data, style: "normal", weight: 400 }] : undefined,
    },
  );
}
