import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
const S = fileURLToPath(new URL("./out", import.meta.url));
const browser = await chromium.launch({ channel: "chrome", headless: true });
const url = (id, brand = "combjelly", theme = "dark") => `http://localhost:8123/iframe.html?id=${id}&viewMode=story&globals=brand:${brand};theme:${theme};density:normal`;
const errors = [];
const page = await browser.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 1.5 });
page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
page.on("console", (m) => { if ((m.type() === "error" || m.type() === "warning") && !/404/.test(m.text())) errors.push(m.type() + ": " + m.text().slice(0, 300)); });
const go = async (id, brand, theme) => { await page.goto(url(id, brand, theme), { waitUntil: "networkidle" }); await page.waitForSelector("#storybook-root *"); await page.waitForTimeout(400); };
const css = (loc, props) => loc.evaluate((e, props) => { const c = getComputedStyle(e); return props.map((p) => c[p]); }, props);
const rect = (loc) => loc.evaluate((e) => { const r = e.getBoundingClientRect(); return Math.round(r.width) + "×" + Math.round(r.height); });

for (const [name, id, brand, theme] of process.env.SKIP_SHOTS ? [] : [
  ["card-matrix-cj-dark", "components-universal-card--matrix", "combjelly", "dark"],
  ["card-bespoke-lyfeboat-light", "components-universal-card--bespoke", "lyfeboat", "light"],
  ["modal-matrix-cj-dark", "components-universal-modal-drawer-modal--matrix", "combjelly", "dark"],
  ["loader-matrix-cj-dark", "components-universal-loading--matrix", "combjelly", "dark"],
  ["loader-matrix-swaytide-light", "components-universal-loading--matrix", "swaytide", "light"],
]) {
  await go(id, brand, theme); await page.waitForTimeout(300);
  await page.screenshot({ path: `${S}/${name}.png`, fullPage: true });
  console.log("shot", name);
}

// ── Card ─────────────────────────────────────────────────────────────────
await go("components-universal-card--playground");
const card = page.locator("#storybook-root > div > div > div").first();
console.log("card (Figma 400×306):", await rect(card), JSON.stringify(await css(card, ["backgroundColor", "borderTopColor", "borderRadius", "padding", "gap", "backdropFilter"])), "| title:", await card.locator("h3").evaluate((e) => getComputedStyle(e).fontSize + "/" + getComputedStyle(e).fontWeight), "| body:", await card.locator("p").first().evaluate((e) => getComputedStyle(e).fontSize + " " + getComputedStyle(e).color));
await go("components-universal-card--matrix");
const cards = page.locator("#storybook-root button");
console.log("interactive cards:", await cards.count(), "| roles:", JSON.stringify(await cards.evaluateAll((els) => els.map((e) => e.tagName + (e.disabled ? ":disabled" : "")))), "| hover border/bg:", JSON.stringify(await css(cards.nth(1), ["borderTopColor", "backgroundColor"])), "| rest border:", JSON.stringify(await css(cards.nth(0), ["borderTopColor"])), "| disabled opacity:", (await css(cards.nth(2), ["opacity"]))[0]);
await cards.first().hover(); await page.waitForTimeout(400);
console.log("real hover border:", (await css(cards.first(), ["borderTopColor"]))[0]);
await go("components-universal-card--as-link");
console.log("link card:", await page.locator("#storybook-root a").evaluate((e) => e.tagName + " href=" + e.getAttribute("href") + " role=" + e.getAttribute("role")));

// ── Modal cards geometry ─────────────────────────────────────────────────
await go("components-universal-modal-drawer-modal--matrix");
const mcards = page.locator("#storybook-root > div > div > div");
console.log("modal cards (Figma 400×190 / 600×196 / 800×196):", JSON.stringify(await mcards.evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return Math.round(r.width) + "×" + Math.round(r.height); }))));
console.log("header:", JSON.stringify(await mcards.first().evaluate((e) => { const disc = e.querySelector("span[aria-hidden]"); const x = e.querySelector("button[aria-label=Close]"); const btns = [...e.querySelectorAll("button")].filter((b) => b.getAttribute("aria-label") !== "Close"); return [Math.round(disc.getBoundingClientRect().width) + "×" + Math.round(disc.getBoundingClientRect().height) + " r" + getComputedStyle(disc).borderRadius, Math.round(x.getBoundingClientRect().width) + "×" + Math.round(x.getBoundingClientRect().height), btns.map((b) => b.textContent + " " + Math.round(b.getBoundingClientRect().height) + " " + getComputedStyle(b).backgroundColor)]; })));

// ── Modal behaviour ──────────────────────────────────────────────────────
await go("components-universal-modal-drawer-modal--controlled");
const trig = page.locator("#storybook-root button").first();
await trig.click();
const dlg = page.locator("[role=dialog][data-slot=modal]");
await dlg.waitFor({ state: "visible", timeout: 3000 }); await page.waitForTimeout(400);
console.log("modal open: labelled:", await dlg.evaluate((e) => document.getElementById(e.getAttribute("aria-labelledby"))?.textContent), "| in scope:", await dlg.evaluate((e) => !!e.closest("[data-brand]")), "| size:", await rect(dlg), "| centered:", await dlg.evaluate((e) => { const r = e.getBoundingClientRect(); return Math.round(r.left + r.width / 2 - window.innerWidth / 2) + "," + Math.round(r.top + r.height / 2 - window.innerHeight / 2); }), "| focus inside:", await page.evaluate(() => !!document.activeElement?.closest("[data-slot=modal]")), "| active:", await page.evaluate(() => document.activeElement?.tagName + "/" + (document.activeElement?.getAttribute("aria-label") || document.activeElement?.textContent?.slice(0, 12))));
await page.screenshot({ path: `${S}/modal-open.png` });
await page.locator("[data-slot=modal] input").fill("Blue chips");
await dlg.getByRole("button", { name: "Save" }).click(); await page.waitForTimeout(400);
console.log("Save → closed:", await page.locator("[data-slot=modal]").count() === 0, "| saved:", await page.locator("#storybook-root span.body-sm").textContent(), "| focus back:", await trig.evaluate((e) => document.activeElement === e));
await trig.click(); await dlg.waitFor({ state: "visible" }); await page.waitForTimeout(300);
await page.mouse.click(30, 30); await page.waitForTimeout(400);
console.log("scrim click → closed:", await page.locator("[data-slot=modal]").count() === 0);
await trig.click(); await dlg.waitFor({ state: "visible" }); await page.waitForTimeout(300);
await page.keyboard.press("Escape"); await page.waitForTimeout(400);
console.log("Escape → closed:", await page.locator("[data-slot=modal]").count() === 0);
await go("components-universal-modal-drawer-modal--no-scrim-dismiss");
await page.locator("#storybook-root button").first().click(); await page.locator("[data-slot=modal]").waitFor({ state: "visible" }); await page.waitForTimeout(300);
await page.mouse.click(30, 30); await page.waitForTimeout(400);
console.log("disablePointerDismissal: scrim click → still open:", await page.locator("[data-slot=modal]").count() === 1);
await page.locator("[data-slot=modal] button[aria-label=Close]").click(); await page.waitForTimeout(400);
console.log("× → closed:", await page.locator("[data-slot=modal]").count() === 0);
await go("components-universal-modal-drawer-modal--widths");
for (const [i, w] of [[0, 400], [1, 600], [2, 800]]) {
  await page.locator("#storybook-root button").nth(i).click(); await page.locator("[data-slot=modal]").waitFor({ state: "visible" }); await page.waitForTimeout(350);
  console.log("width", w, "→", await rect(page.locator("[data-slot=modal]")));
  await page.keyboard.press("Escape"); await page.waitForTimeout(400);
}

// ── Drawer ───────────────────────────────────────────────────────────────
await go("components-universal-modal-drawer-drawer--sides");
for (const [i, side] of [[0, "bottom"], [1, "left"], [2, "right"]]) {
  await page.locator("#storybook-root button").nth(i).click(); await page.locator("[data-slot=drawer]").waitFor({ state: "visible" }); await page.waitForTimeout(400);
  console.log("drawer", side, ":", await page.locator("[data-slot=drawer]").evaluate((e) => { const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return Math.round(r.width) + "×" + Math.round(r.height) + " @" + Math.round(r.left) + "," + Math.round(r.top) + " right-edge " + Math.round(window.innerWidth - r.right) + " bottom-edge " + Math.round(window.innerHeight - r.bottom) + " radius " + c.borderTopLeftRadius + "/" + c.borderTopRightRadius + "/" + c.borderBottomLeftRadius + " translate " + c.translate + " role " + e.getAttribute("role") + " handle " + !!e.querySelector("span[aria-hidden].rounded-pill"); }));
  if (i === 0) await page.screenshot({ path: `${S}/drawer-bottom-open.png` });
  await page.keyboard.press("Escape"); await page.waitForTimeout(400);
}
await go("components-universal-modal-drawer-drawer--controlled");
await page.locator("#storybook-root button").first().click(); await page.locator("[data-slot=drawer]").waitFor({ state: "visible" }); await page.waitForTimeout(300);
await page.locator("[data-slot=drawer] [role=radio]").nth(2).click(); await page.waitForTimeout(200);
await page.locator("[data-slot=drawer]").getByRole("button", { name: "Done" }).click(); await page.waitForTimeout(400);
console.log("drawer picker → closed:", await page.locator("[data-slot=drawer]").count() === 0, "| sort:", await page.locator("#storybook-root span.body-sm").textContent());
await go("components-universal-modal-drawer-drawer--scrolling");
await page.locator("#storybook-root button").first().click(); await page.locator("[data-slot=drawer]").waitFor({ state: "visible" }); await page.waitForTimeout(300);
console.log("scrolling drawer: body overflow:", await page.locator("[data-slot=drawer] .overflow-y-auto").evaluate((e) => e.scrollHeight > e.clientHeight ? "scrolls " + e.clientHeight + "/" + e.scrollHeight : "fits"), "| footer visible:", await page.locator("[data-slot=drawer]").getByRole("button", { name: "Accept" }).isVisible());
await page.keyboard.press("Escape"); await page.waitForTimeout(300);

// ── Loader ───────────────────────────────────────────────────────────────
await go("components-universal-loading--sizes");
console.log("CJ loaders:", JSON.stringify(await page.locator("#storybook-root [role=status]").evaluateAll((els) => els.map((e) => { const spin = e.querySelector(".dd-loader-default"); const cj = e.querySelector(".dd-loader-cj"); return (getComputedStyle(spin).display !== "none" ? "spinner" : "") + (cj && getComputedStyle(cj).display !== "none" ? "cj:" + Math.round(cj.getBoundingClientRect().height) : "") + " label=" + e.textContent; }))));
await go("components-universal-loading--sizes", "lyfeboat", "light");
console.log("Lyfeboat loaders:", JSON.stringify(await page.locator("#storybook-root [role=status]").evaluateAll((els) => els.map((e) => { const spin = e.querySelector(".dd-loader-default svg"); const cj = e.querySelector(".dd-loader-cj"); return (getComputedStyle(spin.parentElement).display !== "none" ? "spinner:" + spin.getAttribute("width") + ":" + getComputedStyle(spin).animationName : "") + (cj && getComputedStyle(cj).display !== "none" ? " cj" : ""); }))));
await page.close(); await browser.close();
console.log("errors:", errors.length ? errors : "none");
