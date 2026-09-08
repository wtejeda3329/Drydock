import { chromium } from "playwright";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
await page.goto(`http://localhost:8123/iframe.html?id=components-universal-navigation-topnav--rules&viewMode=story&globals=brand:combjelly;theme:dark`, { waitUntil: "networkidle" });
await page.waitForSelector("#storybook-root header"); await page.waitForTimeout(200);
console.log(await page.locator("#storybook-root header").evaluateAll((els) => els.map((e) => { const c = getComputedStyle(e); const label = e.previousElementSibling?.textContent; return [label, c.borderBottomWidth, c.borderBottomColor]; })));
console.log("tokens:", await page.locator("#storybook-root").evaluate((e) => ["stroke-neutral-subtle", "stroke-subtle", "stroke-neutral-primary", "stroke-primary", "secondary-accent"].map((k) => k + "=" + getComputedStyle(e).getPropertyValue("--dd-" + k).trim())));
await browser.close();
