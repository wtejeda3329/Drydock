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
const tok = (loc, name) => loc.evaluate((e, name) => getComputedStyle(e).getPropertyValue("--dd-" + name).trim(), name);
const N = "components-universal-navigation-";

for (const [name, id, brand, theme] of [
  ["nav2-topnav-cj-dark", N + "topnav--playground", "combjelly", "dark"],
  ["nav2-topnav-drydock-dark", N + "topnav--playground", "drydock", "dark"],
  ["nav2-sidenav-matrix-drydock-dark", N + "sidenav--matrix", "drydock", "dark"],
  ["nav2-sidenav-matrix-cj-light", N + "sidenav--matrix", "combjelly", "light"],
  ["nav2-bottomnav-matrix-cj-dark", N + "bottomnav--matrix", "combjelly", "dark"],
  ["nav2-bottomnav-phone-lyfeboat-light", N + "bottomnav--in-phone", "lyfeboat", "light"],
  ["nav2-loader-playground-cj-dark", "components-universal-loading--playground", "combjelly", "dark"],
  ["nav2-loader-matrix-drydock-dark", "components-universal-loading--matrix", "drydock", "dark"],
]) {
  await go(id, brand, theme); await page.waitForTimeout(400);
  await page.screenshot({ path: `${S}/${name}.png`, fullPage: true });
  console.log("shot", name);
}

// ── TopNav ───────────────────────────────────────────────────────────────
await go(N + "topnav--playground");
const header = page.locator("#storybook-root header");
const hb = await css(header, ["backgroundColor"]);
console.log("topnav (Figma 1096×96):", await rect(header), "| bg:", hb[0], "== elevation-0:", await tok(header, "surface-elevation-0"), "| logo:", await rect(header.locator("svg").first()), (await css(header.locator("svg").first(), ["color"]))[0], "primary-action=", await tok(header, "primary-action"));
const links = header.locator("nav a");
console.log("links:", await links.count(), "| rest:", JSON.stringify(await css(links.first(), ["color", "fontSize", "fontWeight", "textDecorationLine"])), "tertiary=", await tok(header, "text-tertiary"), "| active:", JSON.stringify(await css(links.nth(1), ["color"])), "primary=", await tok(header, "text-primary"), "| active ::after:", await links.nth(1).evaluate((e) => { const c = getComputedStyle(e, "::after"); return [c.content, c.height, c.backgroundColor, c.borderBottomWidth]; }), "| CTA:", await header.locator("button").textContent(), await rect(header.locator("button")));
await links.first().hover(); await page.waitForTimeout(400);
console.log("link hover:", JSON.stringify(await css(links.first(), ["color", "backgroundColor"])));

// ── SideNav ──────────────────────────────────────────────────────────────
await go(N + "sidenav--playground", "drydock", "dark");
const rail = page.locator("#storybook-root nav[aria-label=Primary]");
await page.mouse.move(1300, 850); await page.waitForTimeout(350);
console.log("sidenav expanded (Figma 290):", await rect(rail), "| bg:", (await css(rail, ["backgroundColor", "borderRightWidth"])).join(" "), "elev0=", await tok(rail, "surface-elevation-0"), "| items:", await rail.locator("a").count());
const active = rail.locator("a[aria-current=page]");
console.log("active:", await rect(active), JSON.stringify(await css(active, ["backgroundColor", "color", "borderRadius", "paddingLeft", "paddingTop", "columnGap"])), "elev3=", await tok(rail, "surface-primary-elevation-3"), "contrast=", await tok(rail, "primary-contrast"));
console.log("rest:", JSON.stringify(await css(rail.locator("a").first(), ["color", "backgroundColor"])), "tertiary=", await tok(rail, "text-tertiary"));
await rail.locator("a").nth(2).hover(); await page.waitForTimeout(350);
console.log("hover:", JSON.stringify(await css(rail.locator("a").nth(2), ["color", "backgroundColor"])));
console.log("divider box:", await rect(rail.locator("[role=separator]")), JSON.stringify(await css(rail.locator("[role=separator] > span"), ["borderTopWidth", "borderTopColor"])), "contrast=", await tok(rail, "primary-contrast"), "| mark:", await rect(rail.locator("svg[aria-hidden]").last()), "| top logo absent:", (await rail.locator("> div > :first-child").evaluate((e) => e.tagName + "." + e.className.slice(0, 20))).length > 0);
const toggle = rail.locator("button[aria-expanded]");
console.log("overflow:", await rail.evaluate((e) => e.scrollHeight - e.clientHeight), "| toggle:", await rect(toggle), await toggle.getAttribute("aria-label"), "expanded=", await toggle.getAttribute("aria-expanded"), "| bottom-left:", await toggle.evaluate((e) => { const r = e.getBoundingClientRect(); const n = e.closest("nav").getBoundingClientRect(); return [Math.round(r.left - n.left), Math.round(n.bottom - r.bottom)]; }), "| icon:", await toggle.locator("svg").count());
const iconX = () => rail.locator("a svg").first().evaluate((e) => { const r = e.getBoundingClientRect(); const n = e.closest("nav").getBoundingClientRect(); return [Math.round(r.left - n.left), Math.round(r.top - n.top)]; });
const toggleIconX = () => toggle.locator("svg").first().evaluate((e) => { const r = e.getBoundingClientRect(); const n = e.closest("nav").getBoundingClientRect(); return [Math.round(r.left - n.left), Math.round(r.width)]; });
const artBox = () => rail.locator("svg[aria-hidden]").last().evaluate((e) => { const r = e.getBoundingClientRect(); const n = e.closest("nav").getBoundingClientRect(); const p = e.parentElement.getBoundingClientRect(); return {left: Math.round(r.left - n.left), w: Math.round(r.width), h: Math.round(r.height), boxW: Math.round(p.width), boxH: Math.round(p.height), bottomGap: Math.round(p.bottom - r.bottom)}; });
console.log("EXPANDED icon xy:", await iconX(), "| toggle icon x,w:", await toggleIconX(), "| toggle size:", await rect(toggle), "| art:", JSON.stringify(await artBox()));
await toggle.click(); await page.waitForTimeout(120);
console.log("MID-TRANSITION rail:", await rect(rail), "| icon xy:", await iconX(), "| toggle icon x:", await toggleIconX());
await page.waitForTimeout(400);
console.log("COLLAPSED icon xy:", await iconX(), "| toggle icon x,w:", await toggleIconX(), "| art:", JSON.stringify(await artBox()));
console.log("collapsed (Figma 96):", await rect(rail), "| item:", await rect(rail.locator("a").first()), JSON.stringify(await css(rail.locator("a").first(), ["columnGap", "paddingLeft", "justifyContent"])), "| icon centered:", await rail.locator("a").first().evaluate((e) => { const r = e.getBoundingClientRect(); const i = e.querySelector("svg").getBoundingClientRect(); return Math.round((i.left + i.width / 2) - (r.left + r.width / 2)); }), "| mark:", await rect(rail.locator("svg[aria-label], svg[aria-hidden]").last()), "| toggle center:", await toggle.evaluate((e) => { const r = e.getBoundingClientRect(); const n = e.closest("nav").getBoundingClientRect(); return Math.round((r.left + r.width / 2) - (n.left + n.width / 2)); }));
await rail.locator("a").nth(2).hover(); await page.locator("[data-slot=tooltip]").first().waitFor({ state: "visible", timeout: 3000 });
console.log("collapsed tooltip:", JSON.stringify(await page.locator("[data-slot=tooltip]").first().textContent()), "| side:", await page.locator("[data-slot=tooltip]").first().evaluate((e) => e.parentElement.getAttribute("data-side")));
await page.screenshot({ path: `${S}/nav2-sidenav-collapsed.png`, clip: { x: 0, y: 0, width: 400, height: 720 } });
await toggle.click(); await page.waitForTimeout(450);
console.log("re-expanded:", await rect(rail));

// ── NavSideDrawer ────────────────────────────────────────────────────────
await go(N + "navsidedrawer--playground");
await page.locator("#storybook-root button[aria-label='Open navigation']").click();
const sheet = page.locator("[data-slot=nav-side-drawer]");
await sheet.waitFor({ state: "visible", timeout: 3000 }); await page.waitForTimeout(400);
const act = sheet.locator("nav a[aria-current=page]");
console.log("drawer active:", await act.textContent(), "| ::after:", await act.evaluate((e) => { const c = getComputedStyle(e, "::after"); return [c.content, c.height, c.backgroundColor]; }), "| color:", (await css(act, ["color"]))[0], "| brand mark:", await sheet.locator("svg[role=img]").count(), await rect(sheet.locator("svg[role=img]")), await sheet.locator("svg[role=img]").getAttribute("viewBox"), (await css(sheet.locator("svg[role=img]"), ["color"]))[0]);
await page.screenshot({ path: `${S}/nav2-side-drawer-open.png` });

// ── BottomNav ────────────────────────────────────────────────────────────
await go(N + "bottomnav--playground");
const bnav = page.locator("#storybook-root nav[aria-label=Primary]");
console.log("bottomnav (Figma 393×52):", await rect(bnav), "| children:", await bnav.locator("> *").count(), "| row:", await rect(bnav.locator("> div").first()), "| paddingBottom:", (await css(bnav, ["paddingBottom"]))[0], "| items:", await bnav.locator("a").count(), "| item:", await rect(bnav.locator("a").first()), "| active:", await bnav.locator("a[aria-current=page]").textContent());

// ── Loader ───────────────────────────────────────────────────────────────
await go("components-universal-loading--playground");
const loader = page.locator("#storybook-root [role=status]").first();
console.log("loader (Figma 292×77):", await rect(loader), JSON.stringify(await css(loader, ["display", "flexDirection", "rowGap", "textAlign"])), "| label:", await loader.locator("> :nth-child(2)").textContent(), JSON.stringify(await css(loader.locator("> :nth-child(2)"), ["fontSize", "fontWeight", "color"])), "| caption:", await loader.locator("> :nth-child(3)").textContent(), JSON.stringify(await css(loader.locator("> :nth-child(3)"), ["fontSize", "color"])), "| spinner color:", (await css(loader.locator("> :first-child"), ["color"]))[0], "primary-action=", await tok(loader, "primary-action"), "| sr text:", await loader.locator(".sr-only").count());
await go("components-universal-loading--spinner-only");
const l2 = page.locator("#storybook-root [role=status]").first();
console.log("spinner only:", await rect(l2), "| sr-only:", await l2.locator(".sr-only").textContent());

console.log("errors:", errors.length ? errors : "none");
await browser.close();
