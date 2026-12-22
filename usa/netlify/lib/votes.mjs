// Votes du groupe. Une fiche par personne : deux personnes qui votent en même temps ne s'écrasent jamais.
// La clé secrète reste sur l'appareil ; seul son condensé est stocké et montré aux autres.
import { createHash } from "node:crypto";

const NO_STORE = { "cache-control": "no-store" };
const MAX_VOTERS = 60, MAX_VOTES = 500;
const idOf = (key) => createHash("sha256").update(key).digest("hex").slice(0, 16);
const fail = (msg, status = 400) => Response.json({ error: msg }, { status, headers: NO_STORE });

async function readAll(store) {
  const { blobs } = await store.list();
  const rows = await Promise.all(blobs.map((b) => store.get(b.key, { type: "json" })));
  return rows.filter(Boolean).sort((a, b) => a.since - b.since).map(({ id, name, votes }) => ({ id, name, votes }));
}

function clean(votes) {
  if (!votes || typeof votes !== "object" || Array.isArray(votes)) return null;
  const list = Object.entries(votes);
  if (list.length > MAX_VOTES) return null;
  if (!list.every(([k, v]) => /^[a-z0-9-]{3,90}$/.test(k) && [2, 1, -1].includes(v))) return null;
  return Object.fromEntries(list);
}

export async function handle(req, store) {
  if (req.method === "GET") return Response.json({ voters: await readAll(store) }, { headers: NO_STORE });
  if (req.method !== "POST") return fail("Méthode non autorisée", 405);

  const text = await req.text();
  if (text.length > 60000) return fail("Envoi trop volumineux", 413);
  let body;
  try { body = JSON.parse(text); } catch { return fail("Envoi illisible"); }

  const key = String(body?.key ?? "");
  if (!/^[a-zA-Z0-9-]{20,64}$/.test(key)) return fail("Identifiant invalide");
  const id = idOf(key);

  if (body.remove === true) {
    await store.delete(id);
    return Response.json({ me: null, voters: await readAll(store) }, { headers: NO_STORE });
  }

  const name = String(body.name ?? "").replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 24);
  if (!name) return fail("Prénom manquant");
  const votes = clean(body.votes);
  if (!votes) return fail("Votes invalides");

  const before = await store.get(id, { type: "json" });
  if (!before && (await store.list()).blobs.length >= MAX_VOTERS) return fail("Trop de participants", 409);
  const now = Date.now();
  await store.setJSON(id, { id, name, votes, since: before?.since ?? now, at: now });
  return Response.json({ me: id, voters: await readAll(store) }, { headers: NO_STORE });
}
