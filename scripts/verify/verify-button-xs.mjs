import { chromium } from "playwright";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1400, height: 1200 } });
for (const id of ["components-universal-button-button--matrix", "components-universal-button-iconbutton--matrix"]) {
  await page.goto(`http://localhost:8123/iframe.html?id=${id}&viewMode=story&globals=brand:drydock;theme:dark`, { waitUntil: "networkidle" });
  await page.waitForSelector("#storybook-root button"); await page.waitForTimeout(200);
  const sizes = await page.locator("#storybook-root button").evaluateAll((els) => { const m = new Map(); for (const e of els) { const r = e.getBoundingClientRect(); const k = Math.round(r.height); m.set(k, (m.get(k) ?? 0) + 1); } return [...m.entries()].sort((a, b) => a[0] - b[0]); });
  const xs = await page.locator("#storybook-root button").evaluateAll((els) => els.filter((e) => Math.round(e.getBoundingClientRect().height) === 30).slice(0, 3).map((e) => { const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return [Math.round(r.width) + "×" + Math.round(r.height), c.paddingLeft, c.paddingTop, c.fontSize, e.querySelector("svg")?.getAttribute("width")]; }));
  console.log(id.split("--")[0].split("-").pop(), "heights:", JSON.stringify(sizes), "| 30px samples:", JSON.stringify(xs));
}
await browser.close();
