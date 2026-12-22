// Serveur local : la page + le même code de vote que Netlify, avec un stockage en mémoire.
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { handle } from "./netlify/lib/votes.mjs";
export function memoryStore() {
  const m = new Map();
  return { list: async () => ({ blobs: [...m.keys()].map((key) => ({ key })) }), get: async (k) => (m.has(k) ? JSON.parse(m.get(k)) : null), setJSON: async (k, v) => void m.set(k, JSON.stringify(v)), delete: async (k) => void m.delete(k) };
}
const T = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".webp": "image/webp", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".png": "image/png" };
export function serve(port, store = memoryStore()) {
  const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "site");
  return http.createServer(async (q, s) => {
    const u = new URL(q.url, "http://x");
    if (u.pathname === "/api/votes") {
      const b = []; for await (const c of q) b.push(c);
      const r = await handle(new Request("http://x/api/votes", { method: q.method, body: q.method === "POST" ? Buffer.concat(b) : undefined }), store);
      s.writeHead(r.status, Object.fromEntries(r.headers)); return s.end(await r.text());
    }
    const f = path.normalize(path.join(root, decodeURIComponent(u.pathname === "/" ? "/index.html" : u.pathname)));
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end("404"); }
    s.writeHead(200, { "content-type": T[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(s);
  }).listen(port);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { serve(+process.env.PORT || 8766); console.log("http://localhost:" + (process.env.PORT || 8766)); }
