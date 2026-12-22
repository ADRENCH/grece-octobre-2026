// Choisit une photo libre pour chaque activité qui n'en a pas : article Wikipédia du lieu, sinon une illustration (plat, genre de lieu).
// Écrit data/photos-choix.json et data/photos-il.json (liste des simples illustrations). Usage : node usa/photos-choisir.mjs
import fs from "node:fs";
const R = new URL("./data/", import.meta.url), J = (f, d) => (fs.existsSync(new URL(f, R)) ? JSON.parse(fs.readFileSync(new URL(f, R), "utf8")) : d);
const slug = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase();
const L = fs.readdirSync(R).filter((f) => /^plus-\d/.test(f)).flatMap((f) => J(f).new), choix = J("photos-choix.json", {}), il = new Set(J("photos-il.json", []));
// "=" devant un titre : c'est bien le lieu ; sinon c'est une illustration
const M = J("photos-titres.json", {});
const want = L.map((a) => ({ id: a.s + "-" + slug(a.name), t: [...(M[a.name] || "").split("|").filter(Boolean), ...(a.wiki && !(M[a.name] || "").startsWith("!") ? ["=" + a.wiki] : [])].map((x) => x.replace(/^!/, "")) })).filter((w) => !choix[w.id] && w.t.length);
const H = { headers: { "User-Agent": "trip-page-build/1.0" } }, wait = (ms) => new Promise((r) => setTimeout(r, ms)), chunk = (a, n) => (a.length ? [a.slice(0, n), ...chunk(a.slice(n), n)] : []);
const get = async (h, p) => { for (let t = 0; t < 5; t++) { try { const j = JSON.parse(await (await fetch(`https://${h}/w/api.php?format=json&formatversion=2&${new URLSearchParams(p)}`, H)).text()); if (j.query) return j; } catch {} await wait(1500 * (t + 1)); } throw Error("limite " + h); };
const titles = [...new Set(want.flatMap((w) => w.t.map((x) => x.replace(/^=/, ""))))], file = {};
for (const c of chunk(titles, 50)) { const j = await get("en.wikipedia.org", { action: "query", titles: c.join("|"), prop: "pageimages", piprop: "name", pilimit: 50, redirects: 1 }), back = {}; for (const m of [...(j.query.normalized || []), ...(j.query.redirects || [])]) back[m.to] = [...(back[m.to] || []), m.from, ...(back[m.from] || [])]; for (const p of j.query.pages) for (const t of [p.title, ...(back[p.title] || [])]) if (p.pageimage) file[t] = p.pageimage; await wait(400); }
const ok = {}; for (const c of chunk([...new Set(Object.values(file))], 40)) { const j = await get("commons.wikimedia.org", { action: "query", titles: c.map((f) => "File:" + f).join("|"), prop: "imageinfo", iiprop: "size|extmetadata", iiextmetadatafilter: "LicenseShortName" }), n = Object.fromEntries((j.query.normalized || []).map((m) => [m.to, m.from])); for (const p of j.query.pages) { const i = p.imageinfo?.[0], f = (n[p.title] || p.title).slice(5); ok[f] = i && i.width >= 480 && /jpe?g|png|webp$/i.test(f) && /CC|Public domain|PD/i.test(i.extmetadata?.LicenseShortName?.value || ""); } await wait(400); }
const none = [];
for (const w of want) { const t = w.t.find((x) => ok[file[x.replace(/^=/, "")]]); if (!t) { none.push(w.id + " [" + w.t.join("|") + "]"); continue; } choix[w.id] = file[t.replace(/^=/, "")]; t[0] === "=" ? il.delete(w.id) : il.add(w.id); }
fs.writeFileSync(new URL("photos-choix.json", R), JSON.stringify(choix, null, 1)); fs.writeFileSync(new URL("photos-il.json", R), JSON.stringify([...il], null, 1));
console.log(want.length - none.length, "photos choisies,", il.size, "illustrations"); console.log("RIEN :", none.join("\n "), "\nSANS TITRE :", L.map((a) => a.s + "-" + slug(a.name)).filter((k) => !choix[k] && !none.some((n) => n.startsWith(k + " "))).join(", "));
