import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
const S = fileURLToPath(new URL("./out", import.meta.url));
const browser = await chromium.launch({ channel: "chrome", headless: true });
const P = "components-universal-selections-dropdown-menu-";
const url = (id, brand = "combjelly", theme = "dark") => `http://localhost:8123/iframe.html?id=${P}${id}&viewMode=story&globals=brand:${brand};theme:${theme};density:normal`;
const errors = [];
const page = await browser.newPage({ viewport: { width: 1800, height: 1000 }, deviceScaleFactor: 1.5 });
page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
page.on("console", (m) => { if ((m.type() === "error" || m.type() === "warning") && !/404/.test(m.text())) errors.push(m.type() + ": " + m.text().slice(0, 300)); });
const go = async (id, brand, theme, sel = "#storybook-root *") => { await page.goto(url(id, brand, theme), { waitUntil: "networkidle" }); await page.waitForSelector(sel); await page.waitForTimeout(400); };
const rect = (loc) => loc.evaluate((e) => { const r = e.getBoundingClientRect(); return Math.round(r.width) + "×" + Math.round(r.height); });
const css = (loc, props) => loc.evaluate((e, props) => { const c = getComputedStyle(e); return props.map((p) => c[p]); }, props);
const weightOf = (loc) => loc.evaluate((s) => { const d = s.querySelector("path")?.getAttribute("d") || ""; const m = d.match(/[aA](\d+(?:\.\d+)?),/); return m ? m[1] : (d.length > 400 ? "fill?" : "?"); });

// ── Screenshots ─────────────────────────────────────────────────────────
for (const [name, id, brand, theme] of process.env.SKIP_SHOTS ? [] : [
  ["sel-menuitem-matrix-cj-dark", "menuitem--matrix", "combjelly", "dark"],
  ["sel-menuitem-matrix-lyfeboat-light", "menuitem--matrix", "lyfeboat", "light"],
  ["sel-toggle-matrix-cj-dark", "toggle--matrix", "combjelly", "dark"],
  ["sel-toggle-matrix-swaytide-light", "toggle--matrix", "swaytide", "light"],
  ["sel-menu-matrix-cj-dark", "menu--matrix", "combjelly", "dark"],
  ["sel-menu-matrix-lyfeboat-light", "menu--matrix", "lyfeboat", "light"],
  ["sel-dropdown-matrix-cj-dark", "dropdown--matrix", "combjelly", "dark"],
  ["sel-dropdown-matrix-lyfeboat-light", "dropdown--matrix", "lyfeboat", "light"],
]) {
  await go(id, brand, theme);
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${S}/${name}.png`, fullPage: true });
  console.log("shot", name);
}

// ── MenuItem geometry + states ──────────────────────────────────────────
await go("menuitem--matrix");
const rows = page.locator("#storybook-root tbody").first().locator("tr").first().locator("td > div > :is(span, button)");
console.log("checkbox Default row sizes (sm pill, sm row, md, md, lg, lg, display, display):", JSON.stringify(await rows.evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return Math.round(r.width) + "×" + Math.round(r.height); }))));
const cell = (table, row, col) => page.locator("#storybook-root tbody").nth(table).locator("tr").nth(row).locator("td > div > :is(span, button)").nth(col);
const st = async (t, r) => { const e = cell(t, r, 0); return [await e.getAttribute("role"), await e.getAttribute("aria-checked") ?? await e.getAttribute("aria-pressed"), ...(await css(e, ["backgroundColor", "color", "borderRadius", "opacity", "paddingLeft", "paddingTop"])), await e.locator("svg").evaluateAll((s) => s.filter((x) => getComputedStyle(x).display !== "none").map((x) => { const d = x.querySelector("path")?.getAttribute("d") || ""; const m = d.match(/[aA](\d+(?:\.\d+)?),/); return (x.getAttribute("width")) + ":" + (m ? m[1] : "fill") + ":" + getComputedStyle(x).color; }))]; };
console.log("Checkbox Default:", JSON.stringify(await st(0, 0)));
console.log("Checkbox Hover:  ", JSON.stringify(await st(0, 1)));
console.log("Checkbox Selected:", JSON.stringify(await st(0, 2)));
console.log("Checkbox Sel+Hov:", JSON.stringify(await st(0, 3)));
console.log("Checkbox Disabled:", JSON.stringify(await st(0, 4)));
console.log("Single Default:", JSON.stringify(await st(1, 0)));
console.log("Single Selected:", JSON.stringify(await st(1, 2)));
console.log("Radio Default:", JSON.stringify(await st(2, 0)));
console.log("Radio Selected:", JSON.stringify(await st(2, 2)));
console.log("row variant radius:", JSON.stringify(await css(cell(0, 0, 1), ["borderRadius"])), "| display padding:", JSON.stringify(await css(cell(0, 0, 6), ["paddingLeft", "gap", "fontSize", "fontFamily"])));
console.log("sm/md/lg fonts:", JSON.stringify(await Promise.all([0, 2, 4].map((c) => css(cell(0, 0, c), ["fontSize", "fontWeight"])))));

// ── MenuItem behaviour ──────────────────────────────────────────────────
await go("menuitem--types");
const cb = page.locator("#storybook-root [role=checkbox]").first();
await cb.click(); await page.waitForTimeout(100);
console.log("checkbox click → aria-checked:", await cb.getAttribute("aria-checked"), "| data-on:", await cb.getAttribute("data-on"), "| hidden input:", await page.locator("#storybook-root input[type=checkbox]").count());
await cb.focus(); await page.keyboard.press("Space"); await page.waitForTimeout(100);
console.log("Space → aria-checked:", await cb.getAttribute("aria-checked"));
const tg = page.locator("#storybook-root [aria-pressed]").first();
await tg.click(); await page.waitForTimeout(100);
console.log("single click → aria-pressed:", await tg.getAttribute("aria-pressed"), "| check visible:", await tg.locator("svg").evaluate((s) => getComputedStyle(s).display));
const radios = page.locator("#storybook-root [role=radio]");
console.log("radios:", await radios.count(), "| group role:", await page.locator("#storybook-root [role=radiogroup]").count(), "| checked:", JSON.stringify(await radios.evaluateAll((els) => els.map((e) => e.getAttribute("aria-checked")))));
await radios.nth(1).focus(); await page.keyboard.press("ArrowUp"); await page.waitForTimeout(150);
console.log("ArrowUp → checked:", JSON.stringify(await radios.evaluateAll((els) => els.map((e) => e.getAttribute("aria-checked")))), "| focus idx:", await page.evaluate(() => [...document.querySelectorAll("[role=radio]")].indexOf(document.activeElement)));

// ── Toggle ──────────────────────────────────────────────────────────────
await go("toggle--matrix");
const toggles = page.locator("#storybook-root [role=switch]");
console.log("toggle sizes (md off/on/hover/hover/dis/dis, lg…):", JSON.stringify(await toggles.evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); const t = e.firstElementChild.getBoundingClientRect(); return Math.round(r.width) + "×" + Math.round(r.height) + " thumb " + Math.round(t.width) + "×" + Math.round(t.height) + " @" + Math.round(t.left - r.left); }))));
const tgs = async (i) => [await toggles.nth(i).getAttribute("aria-checked"), ...(await css(toggles.nth(i), ["backgroundColor", "backgroundImage", "opacity", "borderRadius", "padding"])), await toggles.nth(i).locator("span").first().evaluate((e) => getComputedStyle(e).backgroundColor)];
console.log("md Off:", JSON.stringify(await tgs(0)), "\nmd On: ", JSON.stringify(await tgs(1)), "\nmd Off hover:", JSON.stringify(await tgs(2)), "\nmd On hover:", JSON.stringify(await tgs(3)), "\nmd On disabled:", JSON.stringify(await tgs(5)));
await go("toggle--controlled");
const sw = page.locator("#storybook-root [role=switch]").first();
await sw.click(); await page.waitForTimeout(350);
console.log("click → aria-checked:", await sw.getAttribute("aria-checked"), "| readout:", await page.locator("#storybook-root span.body-lg").textContent(), "| thumb:", await sw.locator("span").first().evaluate((e) => [e.getAttribute("data-checked"), e.className.slice(0, 60), getComputedStyle(e).transform, Math.round(e.getBoundingClientRect().left - e.parentElement.getBoundingClientRect().left)].join(" | ")));
await page.locator("#storybook-root label").first().click({ position: { x: 120, y: 10 } }); await page.waitForTimeout(150);
console.log("label click → aria-checked:", await sw.getAttribute("aria-checked"));
await sw.focus(); await page.keyboard.press("Space"); await page.waitForTimeout(150);
console.log("Space → aria-checked:", await sw.getAttribute("aria-checked"), "| hidden input:", await page.locator("#storybook-root input[type=checkbox], #storybook-root input[role=switch]").count());

// ── MenuSurface ─────────────────────────────────────────────────────────
await go("menu--matrix");
const surfaces = page.locator("#storybook-root section > div");
console.log("surface sizes sm/md/lg/display:", JSON.stringify(await surfaces.evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return Math.round(r.width) + "×" + Math.round(r.height) + " pad " + c.paddingTop + " gap " + c.gap + " r " + c.borderRadius; }))));
console.log("surface style:", JSON.stringify(await css(surfaces.first(), ["backgroundColor", "borderTopColor", "boxShadow", "backdropFilter"])));
console.log("search bars:", JSON.stringify(await page.locator("#storybook-root [role=search]").evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); const i = e.querySelector("input"); const ci = getComputedStyle(i); return Math.round(r.height) + " px-" + getComputedStyle(e.parentElement).paddingLeft + " input " + Math.round(i.getBoundingClientRect().height) + " fs " + ci.fontSize + " lh " + ci.lineHeight + " py " + getComputedStyle(e).paddingTop; }))));
console.log("first item radius/width:", JSON.stringify(await css(surfaces.first().locator("[role=checkbox]").first(), ["borderRadius", "width"])));
await go("menu--surface");
await page.locator("#storybook-root input[type=search]").fill("live"); await page.waitForTimeout(150);
console.log("search 'live' → rows:", await page.locator("#storybook-root [role=checkbox]").count(), JSON.stringify(await page.locator("#storybook-root [role=checkbox]").allTextContents()));
await page.locator("#storybook-root input[type=search]").fill(""); await page.waitForTimeout(150);
console.log("cleared → rows:", await page.locator("#storybook-root [role=checkbox]").count());

// ── Menu popup ──────────────────────────────────────────────────────────
await go("menu--playground");
const trig = page.locator("#storybook-root button").first();
await trig.click();
const menu = page.locator("[role=menu]").first();
await menu.waitFor({ state: "visible", timeout: 3000 }); await page.waitForTimeout(250);
console.log("menu open: in brand scope:", await menu.evaluate((e) => !!e.closest("[data-brand]")), "| items:", await menu.locator("[role=menuitem]").count(), "| trigger aria-expanded:", await trig.getAttribute("aria-expanded"), "| size:", await rect(menu), "| offset from trigger:", await page.evaluate(() => Math.round(document.querySelector("[role=menu]").getBoundingClientRect().top - document.querySelector("#storybook-root button").getBoundingClientRect().bottom)));
await page.screenshot({ path: `${S}/sel-menu-open.png`, clip: { x: 0, y: 0, width: 520, height: 320 } });
await page.keyboard.press("ArrowDown"); await page.waitForTimeout(100);
const items = menu.locator("[role=menuitem]");
console.log("ArrowDown → highlighted:", JSON.stringify(await items.evaluateAll((els) => els.map((e) => e.hasAttribute("data-highlighted")))), "| highlighted bg:", await items.first().evaluate((e) => getComputedStyle(e).backgroundColor), "| disabled item aria-disabled:", await items.nth(3).getAttribute("aria-disabled"));
const logs = []; page.on("console", (m) => { if (m.type() === "log") logs.push(m.text()); });
await page.keyboard.press("ArrowDown"); await page.keyboard.press("Enter"); await page.waitForTimeout(300);
console.log("Enter on 2nd → console:", JSON.stringify(logs), "| menu closed:", await page.locator("[role=menu]").count() === 0, "| focus back on trigger:", await trig.evaluate((e) => document.activeElement === e));
await go("menu--checkbox-items");
await page.locator("#storybook-root button").first().click(); await page.locator("[role=menu]").waitFor({ state: "visible" }); await page.waitForTimeout(200);
const cbi = page.locator("[role=menuitemcheckbox]");
console.log("checkbox items:", await cbi.count(), "| checked:", JSON.stringify(await cbi.evaluateAll((els) => els.map((e) => e.getAttribute("aria-checked")))));
await cbi.nth(1).click(); await page.waitForTimeout(200);
console.log("click 2nd → still open:", await page.locator("[role=menu]").count() === 1, "| checked:", JSON.stringify(await cbi.evaluateAll((els) => els.map((e) => e.getAttribute("aria-checked")))), "| readout:", await page.locator("#storybook-root span.body-lg").textContent());
await page.keyboard.press("Escape"); await page.waitForTimeout(200);
console.log("Escape → closed:", await page.locator("[role=menu]").count() === 0);
await go("menu--radio-group");
await page.locator("#storybook-root button").first().click(); await page.locator("[role=menu]").waitFor({ state: "visible" }); await page.waitForTimeout(200);
const ri = page.locator("[role=menuitemradio]");
console.log("radio items:", await ri.count(), "| checked:", JSON.stringify(await ri.evaluateAll((els) => els.map((e) => e.getAttribute("aria-checked")))));
await ri.nth(2).click(); await page.waitForTimeout(200);
console.log("click 3rd → checked:", JSON.stringify(await ri.evaluateAll((els) => els.map((e) => e.getAttribute("aria-checked")))), "| readout:", await page.locator("#storybook-root span.body-lg").textContent(), "| open:", await page.locator("[role=menu]").count());

// ── Dropdown ────────────────────────────────────────────────────────────
await go("dropdown--states");
const trigs = page.locator("#storybook-root button");
console.log("trigger sizes (Default/Hover/Single/Multi/Active) — Figma sm 247×53:", JSON.stringify(await trigs.evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return Math.round(r.width) + "×" + Math.round(r.height); }))));
const ts = async (i) => [await trigs.nth(i).textContent(), ...(await css(trigs.nth(i), ["backgroundColor", "borderTopColor", "color", "borderRadius", "paddingLeft", "paddingTop", "fontSize"])), await trigs.nth(i).locator("svg").last().evaluate((s) => { const d = s.querySelector("path")?.getAttribute("d") || ""; const m = d.match(/[aA](\d+(?:\.\d+)?),/); return s.getAttribute("width") + ":" + (m ? m[1] : "?") + ":" + getComputedStyle(s).color + ":" + getComputedStyle(s).transform; })];
console.log("Default:", JSON.stringify(await ts(0)), "\nHover:  ", JSON.stringify(await ts(1)), "\nSingle: ", JSON.stringify(await ts(2)), "\nMulti:  ", JSON.stringify(await ts(3)), "\nActive: ", JSON.stringify(await ts(4)));
console.log("label:", JSON.stringify(await css(page.locator("#storybook-root label").first(), ["fontSize", "fontFamily", "color"])), "| trigger labelled:", await trigs.first().evaluate((e) => { const l = e.getAttribute("aria-labelledby"); return l ? l.split(" ").map((id) => document.getElementById(id)?.textContent).join("|") : e.getAttribute("aria-label"); }));
await go("dropdown--sizes");
console.log("trigger heights sm/md/lg/display (Figma 53/56/60/86):", JSON.stringify(await page.locator("#storybook-root button").evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().height) + " " + getComputedStyle(e).fontSize + " " + getComputedStyle(e).paddingLeft))));

// searchable multiple behaviour
await go("dropdown--searchable");
const dt = page.locator("#storybook-root button").first();
await dt.click();
const list = page.locator("[role=listbox]").first();
await list.waitFor({ state: "visible", timeout: 3000 }); await page.waitForTimeout(300);
const popup = page.locator("[data-slot=dropdown]").first();
console.log("open: trigger data-popup-open:", await dt.getAttribute("data-popup-open"), "aria-expanded:", await dt.getAttribute("aria-expanded"), "| border:", await dt.evaluate((e) => getComputedStyle(e).borderTopColor), "| caret rotate:", await dt.locator("svg").last().evaluate((s) => getComputedStyle(s).transform), "| popup:", await rect(popup), "| in scope:", await popup.evaluate((e) => !!e.closest("[data-brand]")), "| gap:", await page.evaluate(() => Math.round(document.querySelector("[data-slot=dropdown]").getBoundingClientRect().top - document.querySelector("#storybook-root button").getBoundingClientRect().bottom)));
console.log("options:", await list.locator("[role=option]").count(), "| input focused:", await page.evaluate(() => document.activeElement?.tagName + "/" + document.activeElement?.getAttribute("role")), "| disabled option aria-disabled:", await list.locator("[role=option]").last().getAttribute("aria-disabled"));
await page.screenshot({ path: `${S}/sel-dropdown-open.png`, clip: { x: 0, y: 0, width: 400, height: 560 } });
await page.keyboard.type("mark"); await page.waitForTimeout(250);
console.log("typed 'mark' → options:", JSON.stringify(await list.locator("[role=option]").allTextContents()));
await page.keyboard.press("ArrowDown"); await page.keyboard.press("Enter"); await page.waitForTimeout(250);
console.log("ArrowDown+Enter → trigger:", await dt.textContent(), "| still open:", await page.locator("[role=listbox]").count() === 1, "| selected:", JSON.stringify(await list.locator("[role=option]").evaluateAll((els) => els.map((e) => e.getAttribute("aria-selected") + (e.hasAttribute("data-on") ? "/on" : "")))));
await page.keyboard.press("ArrowDown"); await page.keyboard.press("Enter"); await page.waitForTimeout(250);
console.log("second pick → trigger:", await dt.textContent(), "| input value:", await page.locator("[role=listbox]").count() ? await page.locator("[data-slot=dropdown] input").first().inputValue() : "-");
await page.screenshot({ path: `${S}/sel-dropdown-picked.png`, clip: { x: 0, y: 0, width: 400, height: 560 } });
await page.keyboard.press("Escape"); await page.waitForTimeout(300);
console.log("Escape → closed:", await page.locator("[role=listbox]").count() === 0, "| trigger:", await dt.textContent(), "| data-filled:", await dt.getAttribute("data-filled"), "| color:", await dt.evaluate((e) => getComputedStyle(e).color), "| focus on trigger:", await dt.evaluate((e) => document.activeElement === e));
await page.keyboard.type("xyz"); await page.waitForTimeout(150);
console.log("typing on closed trigger opened:", await page.locator("[role=listbox]").count());
await page.keyboard.press("Escape"); await page.waitForTimeout(200);

// non-searchable single behaviour (keyboard) — Base UI Select
await go("dropdown--playground");
const pt = page.locator("#storybook-root button").first();
console.log("select trigger: role", await pt.getAttribute("role"), "| aria-haspopup", await pt.getAttribute("aria-haspopup"), "| labelled:", await pt.evaluate((e) => { const l = e.getAttribute("aria-labelledby"); return l ? l.split(" ").map((id) => document.getElementById(id)?.textContent).join("|") : null; }));
await pt.focus(); await page.keyboard.press("ArrowDown"); await page.waitForTimeout(350);
console.log("ArrowDown on trigger → open:", await page.locator("[role=listbox]").count(), "| input present:", await page.locator("[data-slot=dropdown] input").count(), "| active el:", await page.evaluate(() => document.activeElement?.tagName + "/" + document.activeElement?.getAttribute("role")), "| highlighted:", JSON.stringify(await page.locator("[role=option]").evaluateAll((els) => els.map((e) => e.hasAttribute("data-highlighted")))), "| popup:", await rect(page.locator("[data-slot=dropdown]")), "| gap:", await page.evaluate(() => Math.round(document.querySelector("[data-slot=dropdown]").getBoundingClientRect().top - document.querySelector("#storybook-root button").getBoundingClientRect().bottom)), "| trigger border:", await pt.evaluate((e) => getComputedStyle(e).borderTopColor), "| caret rotate:", await pt.locator("svg").last().evaluate((s) => getComputedStyle(s).rotate));
await page.keyboard.press("ArrowDown"); await page.keyboard.press("ArrowDown"); await page.waitForTimeout(100);
console.log("↓↓ highlighted:", JSON.stringify(await page.locator("[role=option]").evaluateAll((els) => els.map((e) => (e.hasAttribute("data-highlighted") ? e.textContent : null)).filter(Boolean))));
await page.keyboard.press("Enter"); await page.waitForTimeout(350);
console.log("Enter → trigger:", await pt.textContent(), "| closed:", await page.locator("[role=listbox]").count() === 0, "| data-filled:", await pt.getAttribute("data-filled"), "| color:", await pt.evaluate((e) => getComputedStyle(e).color), "| focus on trigger:", await pt.evaluate((e) => document.activeElement === e));
await pt.click(); await page.locator("[role=listbox]").waitFor({ state: "visible" }); await page.waitForTimeout(300);
console.log("reopen → selected option:", JSON.stringify(await page.locator("[role=option]").evaluateAll((els) => els.map((e) => (e.getAttribute("aria-selected") === "true" ? e.textContent : null)).filter(Boolean))), "| check glyph visible on selected:", await page.locator("[role=option][data-on] svg").evaluate((s) => getComputedStyle(s).display + " " + s.getAttribute("width")), "| selected bg:", await page.locator("[role=option][data-on]").evaluate((e) => getComputedStyle(e).backgroundColor));
await page.screenshot({ path: `${S}/sel-dropdown-select-open.png`, clip: { x: 0, y: 0, width: 400, height: 520 } });
await page.keyboard.type("spo"); await page.waitForTimeout(250);
console.log("typeahead 'spo' → highlighted:", JSON.stringify(await page.locator("[role=option]").evaluateAll((els) => els.map((e) => (e.hasAttribute("data-highlighted") ? e.textContent : null)).filter(Boolean))));
await page.mouse.click(900, 700); await page.waitForTimeout(300);
console.log("outside click → closed:", await page.locator("[role=listbox]").count() === 0);
await pt.hover(); await page.waitForTimeout(400);
console.log("real hover bg:", await pt.evaluate((e) => getComputedStyle(e).backgroundColor));
// Select multiple
await go("dropdown--multiple");
const mt = page.locator("#storybook-root button").first();
console.log("multiple initial:", await mt.textContent());
await mt.click(); await page.locator("[role=listbox]").waitFor({ state: "visible" }); await page.waitForTimeout(300);
console.log("open → selected:", JSON.stringify(await page.locator("[role=option]").evaluateAll((els) => els.map((e) => e.getAttribute("aria-selected")))), "| multiselectable:", await page.locator("[role=listbox]").getAttribute("aria-multiselectable"), "| checkbox glyphs:", await page.locator("[role=option] svg").count());
await page.locator("[role=option]").nth(1).click(); await page.waitForTimeout(250);
console.log("click 2nd → still open:", await page.locator("[role=listbox]").count() === 1, "| trigger:", await mt.textContent(), "| selected:", JSON.stringify(await page.locator("[role=option]").evaluateAll((els) => els.map((e) => e.getAttribute("aria-selected")))));
await page.locator("[role=option]").nth(0).click(); await page.waitForTimeout(250);
console.log("click 1st (deselect) → trigger:", await mt.textContent());
await page.keyboard.press("Escape"); await page.waitForTimeout(300);
console.log("Escape → closed:", await page.locator("[role=listbox]").count() === 0);
// Radio type + disabled
await go("dropdown--radio");
await page.locator("#storybook-root button").first().click(); await page.locator("[role=listbox]").waitFor({ state: "visible" }); await page.waitForTimeout(300);
console.log("radio type → glyphs on 1st option:", await page.locator("[role=option]").first().locator("svg").evaluateAll((s) => s.map((x) => getComputedStyle(x).display).join("/")), "| selected shows RadioButton:", await page.locator("[role=option][data-on] svg").evaluateAll((s) => s.map((x) => getComputedStyle(x).display).join("/")), "| disabled option:", await page.locator("[role=option]").last().evaluate((e) => e.getAttribute("aria-disabled") + " " + getComputedStyle(e).opacity));
await page.keyboard.press("Escape"); await page.waitForTimeout(200);
await go("dropdown--disabled");
console.log("disabled trigger:", await page.locator("#storybook-root button").first().evaluate((e) => [e.disabled, e.getAttribute("aria-disabled"), getComputedStyle(e.closest("[data-disabled]") || e).opacity].join(" ")));
await go("dropdown--label-tooltip-and-icon");
await page.locator("#storybook-root label span[role=img]").hover(); await page.locator("[data-slot=tooltip]").first().waitFor({ state: "visible", timeout: 3000 });
console.log("label tooltip:", JSON.stringify(await page.locator("[data-slot=tooltip]").first().textContent()), "| leading icon:", await page.locator("#storybook-root button svg").first().getAttribute("width"), "| helper:", await page.locator("#storybook-root button").first().evaluate((e) => (e.getAttribute("aria-describedby") || "").split(" ").map((id) => document.getElementById(id)?.textContent).join("|")));

await page.close(); await browser.close();
console.log("errors:", errors.length ? errors : "none");
