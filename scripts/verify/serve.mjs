// Static server for storybook-static on :8123 (what every verify script targets).
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".otf": "font/otf", ".ico": "image/x-icon", ".map": "application/json" };
export function serve(port = 8123, root = "storybook-static") {
  const server = createServer(async (req, res) => {
    try {
      let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
      if (path.endsWith("/")) path += "index.html";
      const file = normalize(join(root, path));
      if (!file.startsWith(normalize(root) + sep)) throw new Error("outside root"); // root + separator: a bare prefix let a sibling folder through
      const s = await stat(file);
      if (s.isDirectory()) throw new Error("dir");
      res.writeHead(200, { "Content-Type": types[extname(file)] ?? "application/octet-stream" });
      res.end(await readFile(file));
    } catch {
      res.writeHead(404); res.end("not found");
    }
  });
  return new Promise((resolve, reject) => { server.once("error", reject); server.listen(port, "localhost", () => resolve(server)); /* this machine only: it used to answer the whole network */ });
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) { const root = process.argv[2] ?? "storybook-static"; await serve(8123, root); console.log(`serving ${root} on http://localhost:8123`); }
