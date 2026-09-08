import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
const S = fileURLToPath(new URL("./out", import.meta.url));
const browser = await chromium.launch({ channel: "chrome", headless: true });
const P = "components-universal-notifications-";
const url = (id, brand = "combjelly", theme = "dark") => `http://localhost:8123/iframe.html?id=${P}${id}&viewMode=story&globals=brand:${brand};theme:${theme};density:normal`;
const errors = [];
const page = await browser.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 1.5 });
page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
page.on("console", (m) => { if ((m.type() === "error" || m.type() === "warning") && !/404/.test(m.text())) errors.push(m.type() + ": " + m.text().slice(0, 300)); });
const go = async (id, brand, theme) => { await page.goto(url(id, brand, theme), { waitUntil: "networkidle" }); await page.waitForSelector("#storybook-root *"); await page.waitForTimeout(400); };
const css = (loc, props) => loc.evaluate((e, props) => { const c = getComputedStyle(e); return props.map((p) => c[p]); }, props);
const rect = (loc) => loc.evaluate((e) => { const r = e.getBoundingClientRect(); return Math.round(r.width) + "×" + Math.round(r.height); });

for (const [name, id, brand, theme] of process.env.SKIP_SHOTS ? [] : [
  ["notif-snackbar-matrix-cj-dark", "snackbar--matrix", "combjelly", "dark"],
  ["notif-snackbar-matrix-lyfeboat-light", "snackbar--matrix", "lyfeboat", "light"],
  ["notif-banner-matrix-cj-dark", "alert-banner--matrix", "combjelly", "dark"],
  ["notif-dialogue-matrix-cj-dark", "alert-dialogue--matrix", "combjelly", "dark"],
  ["notif-dialogue-matrix-swaytide-light", "alert-dialogue--matrix", "swaytide", "light"],
]) {
  await go(id, brand, theme); await page.waitForTimeout(300);
  await page.screenshot({ path: `${S}/${name}.png`, fullPage: true });
  console.log("shot", name);
}

// ── Snackbar geometry + colors ──────────────────────────────────────────
await go("snackbar--matrix");
const bars = page.locator("#storybook-root [role=status]");
console.log("snackbar sizes (Figma 600×72):", JSON.stringify(await bars.evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return Math.round(r.width) + "×" + Math.round(r.height); }))));
for (let i = 0; i < 4; i++) {
  const b = bars.nth(i);
  console.log(["info", "error", "warning", "success"][i], JSON.stringify([...(await css(b, ["backgroundColor", "color", "borderRadius", "paddingLeft", "paddingTop", "gap", "backdropFilter"])), await b.locator("svg").first().evaluate((s) => { const d = s.querySelector("path")?.getAttribute("d") || ""; const m = d.match(/[aA](\d+(?:\.\d+)?),/); return s.getAttribute("width") + ":" + (m ? m[1] : "?") + ":" + getComputedStyle(s).color; }), await b.locator(".header-md-semibold").evaluate((e) => getComputedStyle(e).fontSize + "/" + getComputedStyle(e).fontWeight), await b.locator(".body-md").evaluate((e) => getComputedStyle(e).fontSize), await b.locator("button").first().evaluate((e) => [Math.round(e.getBoundingClientRect().width) + "×" + Math.round(e.getBoundingClientRect().height), getComputedStyle(e).color, getComputedStyle(e).borderRadius].join(" ")), await b.locator("button").last().evaluate((e) => Math.round(e.getBoundingClientRect().width) + "×" + Math.round(e.getBoundingClientRect().height) + " r" + getComputedStyle(e).borderRadius + " " + e.getAttribute("aria-label"))]));
}
console.log("box-shadow:", (await css(bars.first(), ["boxShadow"]))[0].slice(0, 120));

// ── Banner ───────────────────────────────────────────────────────────────
await go("alert-banner--matrix");
const banners = page.locator("#storybook-root [role=status], #storybook-root [role=alert]");
console.log("banner sizes (Figma 600×72):", JSON.stringify(await banners.evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return e.getAttribute("role") + " " + Math.round(r.width) + "×" + Math.round(r.height) + " r" + getComputedStyle(e).borderRadius + " bb" + getComputedStyle(e).borderBottomWidth + " " + getComputedStyle(e).borderBottomColor; }))));
await go("alert-banner--playground");
await page.locator("#storybook-root button[aria-label=Dismiss]").click(); await page.waitForTimeout(200);
console.log("banner dismissed → remaining:", await page.locator("#storybook-root [role=status]").count());

// ── Dialogue card geometry ──────────────────────────────────────────────
await go("alert-dialogue--matrix");
const cards = page.locator("#storybook-root > div > div > div");
console.log("dialogue card sizes (Figma 598×264):", JSON.stringify(await cards.evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return Math.round(r.width) + "×" + Math.round(r.height) + " r" + c.borderRadius + " " + c.borderTopColor + " py" + c.paddingTop; }))));
console.log("card icon / buttons / close:", JSON.stringify(await cards.first().evaluate((e) => { const svg = e.querySelector("svg"); const btns = [...e.querySelectorAll("button")]; const x = btns[btns.length - 1]; const r = e.getBoundingClientRect(); const xr = x.getBoundingClientRect(); return [svg.getAttribute("width"), btns.slice(0, 2).map((b) => Math.round(b.getBoundingClientRect().width) + "×" + Math.round(b.getBoundingClientRect().height) + " " + getComputedStyle(b).backgroundColor + " " + getComputedStyle(b).borderTopColor + " " + getComputedStyle(b).color), "close top " + Math.round(xr.top - r.top) + " right " + Math.round(r.right - xr.right), "gap between buttons " + Math.round(btns[1].getBoundingClientRect().left - btns[0].getBoundingClientRect().right)]; })));

// ── Dialogue behaviour ──────────────────────────────────────────────────
await go("alert-dialogue--controlled");
const trig = page.locator("#storybook-root button").first();
await trig.click();
const dlg = page.locator("[role=alertdialog]");
await dlg.waitFor({ state: "visible", timeout: 3000 }); await page.waitForTimeout(400);
console.log("open: role", await dlg.getAttribute("role"), "| modal", await dlg.getAttribute("aria-modal"), "| labelled:", await dlg.evaluate((e) => document.getElementById(e.getAttribute("aria-labelledby"))?.textContent), "| described:", await dlg.evaluate((e) => document.getElementById(e.getAttribute("aria-describedby"))?.textContent), "| in scope:", await dlg.evaluate((e) => !!e.closest("[data-brand]")), "| size:", await rect(dlg), "| focus in dialog:", await page.evaluate(() => !!document.activeElement?.closest("[role=alertdialog]")), "| backdrop:", await page.locator(".bg-surface-scrim-medium").first().evaluate((e) => getComputedStyle(e).backgroundColor + " " + getComputedStyle(e).position));
await page.screenshot({ path: `${S}/notif-dialogue-open.png` });
await page.mouse.click(30, 30); await page.waitForTimeout(300);
console.log("scrim click → still open:", await page.locator("[role=alertdialog]").count() === 1);
await page.keyboard.press("Escape"); await page.waitForTimeout(400);
console.log("Escape → closed:", await page.locator("[role=alertdialog]").count() === 0, "| focus back on trigger:", await trig.evaluate((e) => document.activeElement === e));
await trig.click(); await dlg.waitFor({ state: "visible" }); await page.waitForTimeout(300);
await page.keyboard.press("Tab"); await page.keyboard.press("Tab"); await page.keyboard.press("Tab"); await page.keyboard.press("Tab");
console.log("Tab ×4 stays trapped:", await page.evaluate(() => !!document.activeElement?.closest("[role=alertdialog]")), "| active:", await page.evaluate(() => document.activeElement?.textContent || document.activeElement?.getAttribute("aria-label")));
await dlg.getByRole("button", { name: "Delete" }).click(); await page.waitForTimeout(400);
console.log("confirm → closed:", await page.locator("[role=alertdialog]").count() === 0, "| result:", await page.locator("#storybook-root span.body-lg").textContent());
await trig.click(); await dlg.waitFor({ state: "visible" }); await page.waitForTimeout(300);
await dlg.getByRole("button", { name: "Keep it" }).click(); await page.waitForTimeout(400);
console.log("cancel → closed:", await page.locator("[role=alertdialog]").count() === 0, "| result:", await page.locator("#storybook-root span.body-lg").textContent());
await trig.click(); await dlg.waitFor({ state: "visible" }); await page.waitForTimeout(300);
await dlg.getByRole("button", { name: "Close" }).click(); await page.waitForTimeout(400);
console.log("× → closed:", await page.locator("[role=alertdialog]").count() === 0);

// ── Toasts ───────────────────────────────────────────────────────────────
await go("snackbar--toasts");
const btns = page.locator("#storybook-root button");
await btns.nth(0).click(); await page.waitForTimeout(400);
const T = "[data-type]:is([role=dialog],[role=alertdialog])";
console.log("toast shown:", await page.locator(T).filter({ hasText: "Market saved" }).count(), "| viewport:", await page.locator("[role=region]").first().evaluate((e) => e.getAttribute("aria-label") + " live=" + e.getAttribute("aria-live")), "| toast role/labelled:", await page.locator(T).first().evaluate((e) => e.getAttribute("role") + " labelled:" + (document.getElementById(e.getAttribute("aria-labelledby") || "")?.textContent) + " described:" + (document.getElementById(e.getAttribute("aria-describedby") || "")?.textContent)), "| size:", await rect(page.locator(T).first()), "| bottom offset:", await page.evaluate(() => Math.round(window.innerHeight - document.querySelector("[data-type]:is([role=dialog],[role=alertdialog])").getBoundingClientRect().bottom)), "| centered:", await page.evaluate(() => { const r = document.querySelector("[data-type]:is([role=dialog],[role=alertdialog])").getBoundingClientRect(); return Math.round(r.left + r.width / 2 - window.innerWidth / 2); }), "| in scope:", await page.locator(T).first().evaluate((e) => !!e.closest("[data-brand]")), "| bg:", await page.locator(T).first().evaluate((e) => getComputedStyle(e).backgroundColor));
await btns.nth(1).click(); await page.waitForTimeout(400);
await btns.nth(3).click(); await page.waitForTimeout(400);
console.log("3 toasts:", await page.locator(T).count(), "| order top→bottom:", JSON.stringify(await page.evaluate(() => [...document.querySelectorAll("[data-type]:is([role=dialog],[role=alertdialog])")].sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top).map((e) => e.getAttribute("data-type") + ":" + e.querySelector("h2, .header-md-semibold")?.textContent))), "| error priority region:", await page.locator("[role=region]").count(), "| gap:", await page.evaluate(() => { const els = [...document.querySelectorAll("[data-type]:is([role=dialog],[role=alertdialog])")].sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top); return Math.round(els[1].getBoundingClientRect().top - els[0].getBoundingClientRect().bottom); }));
await page.screenshot({ path: `${S}/notif-toasts-live.png` });
const act = page.locator(T).filter({ hasText: "Market saved" }).getByRole("button", { name: "Undo" });
console.log("action button present:", await act.count(), "| action style:", await act.evaluate((e) => Math.round(e.getBoundingClientRect().height) + " " + getComputedStyle(e).color), "| close buttons:", await page.locator(T + " button[aria-label=Dismiss]").count());
await page.locator(T).filter({ hasText: "Market saved" }).locator("button[aria-label=Dismiss]").click({ force: true }); await page.waitForTimeout(600);
console.log("after dismiss:", await page.locator(T).count());
await btns.nth(2).click(); await page.waitForTimeout(400);
console.log("sticky warning shown:", await page.locator(T).filter({ hasText: "closes in 5" }).count());
await page.waitForTimeout(5600);
console.log("after 5.6s → remaining (sticky only expected):", JSON.stringify(await page.evaluate(() => [...document.querySelectorAll("[data-type]:is([role=dialog],[role=alertdialog])")].map((e) => e.querySelector("h2, .header-md-semibold")?.textContent))));
await page.keyboard.press("F6"); await page.waitForTimeout(200);
console.log("F6 → focus in viewport:", await page.evaluate(() => !!document.activeElement?.closest("[role=region]")));
await page.close(); await browser.close();
console.log("errors:", errors.length ? errors : "none");
