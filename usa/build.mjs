// Assemble usa/site. Usage : node usa/build.mjs
import fs from "node:fs";
const u = (p) => new URL(p, import.meta.url), read = (p) => fs.readFileSync(u(p), "utf8"), json = (p) => JSON.parse(read(p));
const slug = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase();
const { STAGES, ACTS } = new Function(read("./voyage.js") + ";return {STAGES,ACTS}")();
const CATS = ["nature", "eau", "culture", "food", "soir", "fun"], pb = [];
const clean = (a) => Object.fromEntries(Object.entries(a).map(([k, v]) => [k, typeof v === "string" ? v.replace(/’/g, "'") : v]));
const plus = fs.readdirSync(u("./data/")).filter((f) => /^plus-\d\.json$/.test(f)).map((f) => json("./data/" + f));
const more = new Map(plus.flatMap((p) => p.existing.map(clean)).map((e) => [e.name, e]));
const fix = fs.existsSync(u("./data/corrections.json")) ? json("./data/corrections.json") : { drop: [], set: {} };
const geo = fs.existsSync(u("./data/geo.json")) ? json("./data/geo.json") : {};
let acts = ACTS.map((a) => { const e = more.get(a.name); if (!e && plus.length) pb.push("sans enrichissement : " + a.name); return { ...a, c: { ville: "culture", usa: "fun" }[a.c] || a.c, ...(e ? { c: e.c, why: e.why, dur: e.dur, when: e.when } : {}) }; }).concat(plus.flatMap((p) => p.new.map((a) => ({ ...clean(a), ll: geo[a.s + "|" + a.name] || [a.lat, a.lng] }))));
const km = (a, b) => { const r = Math.PI / 180; return Math.hypot((b[1] - a[1]) * r * Math.cos(a[0] * r), (b[0] - a[0]) * r) * 6371; };
acts.forEach((a) => { const st = STAGES.find((s) => s.id === a.s); if (st && km(a.ll, st.ll) > 40 && !/Tortugas/.test(a.name)) a.route = true; });
acts.forEach((a) => (a.id = a.s + "-" + slug(a.name)));
acts = acts.filter((a) => !fix.drop.includes(a.id)).map((a) => ({ ...a, ...(fix.set[a.id] || {}) }));
if (fix.top) { acts.forEach((a) => (a.top = fix.top.includes(a.name) ? 1 : 0)); fix.top.filter((n) => !acts.some((a) => a.name === n)).forEach((n) => pb.push("incontournable inconnu : " + n)); }
const seen = new Set();
for (const a of acts) {
  if (seen.has(a.id)) pb.push("doublon : " + a.id); seen.add(a.id);
  if (!STAGES.some((s) => s.id === a.s)) pb.push("étape inconnue : " + a.id); if (!CATS.includes(a.c)) pb.push("catégorie : " + a.id + " " + a.c);
  if (!(a.ll?.[0] > 24 && a.ll[0] < 34 && a.ll[1] < -79 && a.ll[1] > -99.5)) pb.push("coordonnées : " + a.id + " " + a.ll);
}
const out = acts.map(({ id, s, c, top, name, ll, txt, why, price, dur, when, route, q, src }) => ({ id, s, c, top: top ? 1 : 0, name, ll, txt, why, price, dur, when, ...(route ? { route: 1 } : {}), q, ...(src?.length ? { src } : {}) }));
const days = fs.existsSync(u("./data/jours.json")) ? json("./data/jours.json") : {};
STAGES.forEach((s) => s.days.forEach((d) => { d[2] = (days[d[0]] || []).map((n) => { const a = acts.find((x) => x.name === n); if (!a) pb.push("jour " + d[0] + " : " + n); return a?.id; }).filter(Boolean); }));
const ph = json("./data/photos.json"), PHOTOS = Object.fromEntries(Object.entries(ph).filter(([k]) => (k[0] === "@" || seen.has(k)) && fs.existsSync(u("./site/img/" + k.replace("@", "") + ".webp"))).map(([k, v]) => [k, { by: v.by, lic: v.lic, url: v.url, ...(v.il ? { il: 1 } : {}) }]));
const TRIP = { STAGES, ACTS: out, ROUTES: json("./data/routes.json"), PHOTOS, INFO: read("./app/infos.html") };
fs.mkdirSync(u("./site/"), { recursive: true });
fs.writeFileSync(u("./site/data.js"), "// Généré par build.mjs\nconst TRIP=" + JSON.stringify(TRIP) + ";\n");
const det = json("./data/detail.json"); fs.writeFileSync(u("./site/fond.json"), JSON.stringify({ states: json("./data/states.json"), detail: Object.fromEntries(Object.entries(det).map(([k, d]) => [k, { g: d.g, p: d.p, w: d.w }])) }));
for (const f of ["index.html", "style.css", "app.js", "icon.png"]) fs.copyFileSync(u("./app/" + f), u("./site/" + f));
console.log(out.length + " activités,", Object.keys(PHOTOS).length + " photos,", STAGES.map((s) => s.id + " " + out.filter((a) => a.s === s.id).length).join(", "));
if (pb.length) console.log("À CORRIGER :\n - " + pb.join("\n - "));
