import { fileURLToPath } from "node:url";
// Load every story in the static Storybook build and report page errors, console errors,
// and basic accessibility slips (buttons / links without an accessible name, images without alt).
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
const S = fileURLToPath(new URL("./out", import.meta.url));
const index = JSON.parse(readFileSync(`storybook-static/index.json`, "utf8"));
const stories = Object.values(index.entries).filter((e) => e.type === "story");
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
const report = [];
let current = null;
page.on("pageerror", (e) => report.push([current, "pageerror", e.message.slice(0, 200)]));
page.on("console", (m) => { if (m.type() === "error" && !/404|favicon/.test(m.text())) report.push([current, "console", m.text().slice(0, 200)]); });
const brands = [["combjelly", "dark"], ["lyfeboat", "light"]];
let n = 0;
for (const s of stories) {
  for (const [brand, theme] of brands) {
    current = `${s.id} (${brand}/${theme})`;
    try {
      await page.goto(`http://localhost:8123/iframe.html?id=${s.id}&viewMode=story&globals=brand:${brand};theme:${theme};density:normal`, { waitUntil: "networkidle", timeout: 20000 });
      // Wait for the story to actually PAINT, not a fixed guess. `networkidle`
      // fires while Storybook is still swapping roots, so a flat 250ms caught
      // an empty #storybook-root and reported a dozen healthy stories as
      // "EMPTY story root" (2026-09-20 — every one of them rendered fine when
      // loaded on its own). A story that legitimately renders nothing still
      // reports, it just has to be given its 3 seconds first.
      await page
        .waitForFunction(() => document.querySelector("#storybook-root")?.children.length > 0, null, { timeout: 3000 })
        .catch(() => {});
      await page.waitForTimeout(150);
      const a11y = await page.evaluate(() => {
        const out = [];
        const name = (el) => (el.getAttribute("aria-label") || el.getAttribute("aria-labelledby") || el.textContent.trim() || el.getAttribute("title") || (el.querySelector("img[alt]")?.getAttribute("alt")) || "").trim();
        for (const b of document.querySelectorAll("#storybook-root button, #storybook-root [role=button]")) if (!name(b)) out.push("button without name: " + b.outerHTML.slice(0, 80));
        for (const a of document.querySelectorAll("#storybook-root a[href]")) if (!name(a)) out.push("link without name: " + a.outerHTML.slice(0, 80));
        for (const i of document.querySelectorAll("#storybook-root img")) if (!i.hasAttribute("alt")) out.push("img without alt");
        for (const inp of document.querySelectorAll("#storybook-root input:not([type=hidden]):not([aria-hidden=true])")) { const id = inp.id; const labelled = inp.getAttribute("aria-label") || inp.getAttribute("aria-labelledby") || (id && document.querySelector(`label[for="${id}"]`)) || inp.closest("label"); if (!labelled) out.push("input without label: " + inp.outerHTML.slice(0, 80)); }
        if (!document.querySelector("#storybook-root *")) out.push("EMPTY story root");
        return out;
      });
      for (const a of a11y) report.push([current, "a11y", a]);
    } catch (e) {
      report.push([current, "load", e.message.slice(0, 120)]);
    }
    n++;
  }
}
await browser.close();
console.log(`stories: ${stories.length} × ${brands.length} = ${n} loads`);
const grouped = {};
for (const [story, kind, msg] of report) { const k = kind + ": " + msg; grouped[k] = grouped[k] || []; grouped[k].push(story); }
for (const [k, v] of Object.entries(grouped)) console.log(`\n[${v.length}] ${k}\n    ${v.slice(0, 6).join("\n    ")}${v.length > 6 ? `\n    …+${v.length - 6}` : ""}`);
console.log(report.length ? `\n${report.length} findings` : "\nno findings");
