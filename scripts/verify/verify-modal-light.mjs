import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
const S = fileURLToPath(new URL("./out", import.meta.url));
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1000, height: 640 }, deviceScaleFactor: 1.5 });
for (const [brand, theme] of [["swaytide", "light"], ["swaytide", "dark"], ["drydock", "light"]]) {
  await page.goto(`http://localhost:8123/iframe.html?id=components-universal-modal-drawer-modal--playground&viewMode=story&globals=brand:${brand};theme:${theme};density:normal`, { waitUntil: "networkidle" });
  await page.waitForSelector("#storybook-root button"); await page.getByRole("button", { name: /open the modal/i }).click();
  const popup = page.locator("[data-slot=modal]"); await popup.waitFor(); await page.waitForTimeout(400);
  const info = await popup.evaluate((e) => { const c = getComputedStyle(e); return { bgColor: c.backgroundColor, bgImage: c.backgroundImage.slice(0, 60), color: c.color }; });
  console.log(brand, theme, JSON.stringify(info));
  await page.screenshot({ path: `${S}/modal-${brand}-${theme}.png` });
}
await page.goto(`http://localhost:8123/iframe.html?id=components-universal-notifications-alertdialogue--playground&viewMode=story&globals=brand:swaytide;theme:light;density:normal`, { waitUntil: "networkidle" });
await page.waitForSelector("#storybook-root button"); await page.locator("#storybook-root button").first().click();
await page.locator("[data-slot=alert-dialogue]").waitFor(); await page.waitForTimeout(400);
await page.screenshot({ path: `${S}/alertdialogue-swaytide-light.png` });
await browser.close();
