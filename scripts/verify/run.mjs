import { fileURLToPath } from "node:url";
// npm run verify — builds Storybook (skip with --no-build), serves it on :8123, runs the story + docs sweeps,
// and any extra scripts named on the command line (e.g. `npm run verify -- --no-build verify-navigation.mjs`).
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { serve } from "./serve.mjs";
const args = process.argv.slice(2);
const noBuild = args.includes("--no-build");
const extras = args.filter((a) => a.endsWith(".mjs"));
mkdirSync(fileURLToPath(new URL("./out", import.meta.url)), { recursive: true });
if (!noBuild || !existsSync("storybook-static/index.json")) {
  const b = spawnSync("npx", ["storybook", "build", "--quiet"], { stdio: "inherit" });
  if (b.status !== 0) process.exit(b.status ?? 1);
}
const server = await serve(8123).catch((err) => {
  console.error(err.code === "EADDRINUSE" ? "port 8123 is taken — stop whatever is serving there (lsof -ti tcp:8123 | xargs kill) and rerun" : err);
  process.exit(1);
});
let failed = false;
// spawn (not spawnSync): the static server lives in this process, so the event loop must stay free.
const run = (script) =>
  new Promise((resolve) => {
    const child = spawn("node", [fileURLToPath(new URL(`./${script}`, import.meta.url))], { stdio: "inherit" });
    child.on("close", (code) => resolve(code ?? 1));
  });
for (const script of ["sweep-stories.mjs", "sweep-docs.mjs", ...extras]) {
  console.log(`\n▶ ${script}`);
  if ((await run(script)) !== 0) failed = true;
}
server.close();
process.exit(failed ? 1 : 0);
