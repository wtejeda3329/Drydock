// A dialog body that is cut off and holds only words is scrolled from the keyboard: real key presses, which a
// story's play function cannot make. Prints what it measured and exits 1 if the body did not move.
//   npm run verify -- --no-build verify-keyboard-scroll.mjs        (VERIFY_BASE=http://localhost:6006 for a dev Storybook)
import { chromium } from "playwright";
const base = process.env.VERIFY_BASE ?? "http://localhost:8123";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1200, height: 700 } });
await page.goto(`${base}/iframe.html?id=components-universal-modal-drawer-drawer--scrolling&viewMode=story`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: "Open terms" }).click();
const body = page.locator("[data-drawer-scroll]");
await body.waitFor();
await page.waitForFunction(() => document.querySelector("[data-drawer-scroll]")?.getAttribute("tabindex") === "0");
// Tab from wherever the drawer put focus until the body has it: it must be IN the tab order, not only focusable.
let presses = 0;
while (presses < 6 && !(await body.evaluate((el) => document.activeElement === el))) { await page.keyboard.press("Tab"); presses++; }
const focused = await body.evaluate((el) => document.activeElement === el);
const ring = await body.evaluate((el) => getComputedStyle(el).outlineStyle + " " + getComputedStyle(el).outlineWidth);
const at = () => body.evaluate((el) => Math.round(el.scrollTop));
// The sheet slides in; a key pressed while it is still moving can land before the body is where it will be.
await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== "running"));
const moved = async (from) => { for (let i = 0; i < 30; i++) { const now = await at(); if (now !== from) return now; await page.waitForTimeout(100); } return from; };
const start = await at();
await page.keyboard.press("PageDown");
const paged = await moved(start);
await page.keyboard.press("End");
const bottom = await body.evaluate((el) => Math.round(el.scrollHeight - el.clientHeight));
let end = await moved(paged);
for (let i = 0; i < 30 && Math.abs(end - bottom) > 2; i++) { await page.waitForTimeout(100); end = await at(); }
console.log({ tabsToReachBody: presses, focused, ring, start, afterPageDown: paged, afterEnd: end, bottom });
await browser.close();
if (!focused || !(paged > start) || Math.abs(end - bottom) > 2) { console.error("the body did not scroll from the keyboard"); process.exit(1); }
