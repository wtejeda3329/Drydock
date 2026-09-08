// Detect the Phosphor weight of Figma-exported icon SVGs by rasterizing them against
// Phosphor React renderings at every weight and picking the closest pixel match.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as Phosphor from "@phosphor-icons/react";
import { chromium } from "playwright";
import { readFileSync } from "node:fs";

const targets = JSON.parse(readFileSync(new URL("./icon-targets.json", import.meta.url), "utf8"));
const WEIGHTS = ["thin", "light", "regular", "bold", "fill"];
const SIZE = 160;

const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 400, height: 400 } });
await page.setContent(`<canvas id="c" width="${SIZE}" height="${SIZE}"></canvas>`);

async function coverage(svgText) {
  return page.evaluate(async ([svg, size]) => {
    const blob = new Blob([svg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    await new Promise((res, rej) => { img.onload = res; img.onerror = () => rej(new Error("svg failed to load: " + svg.slice(0, 200))); img.src = url; });
    const c = document.getElementById("c"); const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, size, size); ctx.drawImage(img, 0, 0, size, size);
    const d = ctx.getImageData(0, 0, size, size).data;
    const mask = new Uint8Array(size * size); let n = 0;
    for (let i = 0; i < size * size; i++) { if (d[i * 4 + 3] > 96) { mask[i] = 1; n++; } }
    URL.revokeObjectURL(url);
    return { n, mask: Array.from(mask) };
  }, [svgText, SIZE]);
}

// Figma exports use fills; force a solid fill so alpha coverage is comparable.
const normalize = (svg) => {
  let out = svg.replace(/fill="(?!none)[^"]*"/g, 'fill="black"').replace(/stroke="(?!none)[^"]*"/g, 'stroke="black"');
  if (!/xmlns=/.test(out)) out = out.replace(/<svg /, '<svg xmlns="http://www.w3.org/2000/svg" ');
  out = out.replace(/<svg ([^>]*?)\swidth="[^"]*"/, '<svg $1').replace(/<svg ([^>]*?)\sheight="[^"]*"/, '<svg $1').replace(/<svg ([^>]*?)\sstyle="[^"]*"/, '<svg $1');
  return out.replace(/<svg /, `<svg width="${SIZE}" height="${SIZE}" style="color:black" `);
};

for (const t of targets) {
  const figmaSvg = await (await fetch(t.url)).text();
  const f = await coverage(normalize(figmaSvg));
  const Icon = Phosphor[t.icon];
  if (!Icon) { console.log(`${t.label.padEnd(34)} ?? no Phosphor export ${t.icon}`); continue; }
  const scores = {};
  for (const w of WEIGHTS) {
    const svg = renderToStaticMarkup(createElement(Icon, { weight: w, size: SIZE, color: "black" }));
    const p = await coverage(svg);
    let diff = 0; for (let i = 0; i < f.mask.length; i++) diff += f.mask[i] !== p.mask[i];
    scores[w] = { diff, cov: p.n };
  }
  const best = Object.entries(scores).sort((a, b) => a[1].diff - b[1].diff);
  console.log(`${t.label.padEnd(34)} figma cov ${String(f.n).padStart(5)} → ${best[0][0].padEnd(7)} (diff ${best[0][1].diff}; next ${best[1][0]} ${best[1][1].diff})  code: ${t.code}`);
}
await browser.close();
