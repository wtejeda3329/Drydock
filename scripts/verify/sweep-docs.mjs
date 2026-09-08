import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
const S = fileURLToPath(new URL("./out", import.meta.url));
const index = JSON.parse(readFileSync(`storybook-static/index.json`, "utf8"));
const docs = Object.values(index.entries).filter((e) => e.type === "docs");
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
const report = []; let current = null;
page.on("pageerror", (e) => report.push([current, "pageerror", e.message.slice(0, 160)]));
page.on("console", (m) => { if (m.type() === "error" && !/404|favicon/.test(m.text())) report.push([current, "console", m.text().slice(0, 160)]); });
for (const d of docs) {
  current = d.id;
  try {
    await page.goto(`http://localhost:8123/iframe.html?id=${d.id}&viewMode=docs&globals=brand:combjelly;theme:dark;density:normal`, { waitUntil: "networkidle", timeout: 30000 });
    await page.waitForTimeout(400);
    const empty = await page.evaluate(() => (document.querySelector("#storybook-docs")?.textContent || "").trim().length < 40);
    const pending = await page.evaluate(() => /reconciliation pending/i.test(document.body.textContent || ""));
    if (empty) report.push([current, "docs", "EMPTY docs page"]);
    if (pending) report.push([current, "note", "Figma reconciliation pending"]);
  } catch (e) { report.push([current, "load", e.message.slice(0, 100)]); }
}
await browser.close();
console.log(`docs pages: ${docs.length}`);
for (const [id, kind, msg] of report) console.log(`${kind.padEnd(9)} ${id}: ${msg}`);
if (!report.length) console.log("no findings");
