{
const { STAGES, ACTS, ROUTES, PHOTOS, INFO } = TRIP;
const $ = (i) => document.getElementById(i), esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const byId = new Map(ACTS.map((a) => [a.id, a])), stageOf = (a) => STAGES.findIndex((s) => s.id === a.s);
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, small = matchMedia("(max-width:899px)");
const CATS = { nature: "Nature", eau: "Plage et eau", culture: "Ville et culture", food: "À table", soir: "Le soir", fun: "Très américain" };
const P = {
  nature: "M12 21v-9M12 15c-5 0-7-3-7-8 5 0 7 3 7 6 0-4 2-7 7-7 0 5-2 9-7 9", eau: "M3 9q2.300-3 4.500 0t4.500 0 4.500 0 4.500 0M3 15q2.300-3 4.500 0t4.500 0 4.500 0 4.500 0", culture: "M4 20h16M5 9h14L12 4zM7 9v8M12 9v8M17 9v8M5 17h14",
  food: "M7 3v7a2 2 0 0 1-4 0V3M5 12v9M5 3v5M17 3c-3 1-4 4-4 8h4zM17 3v18", soir: "M9 18V6l10-2v12M9 18a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0zM19 16a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0z", fun: "M12 3.500l2.600 5.500 6 .8-4.400 4.200 1.100 6-5.300-2.900L6.700 20l1.100-6-4.400-4.200 6-.8z",
  love: "M12 20.500C5 15.500 3 12 3 8.800A4.700 4.700 0 0 1 12 7a4.700 4.700 0 0 1 9 1.800c0 3.200-2 6.700-9 11.700z", ok: "M7 11v9H3v-9zM7 11l4-8c2 0 3 1.500 2.500 3.500L13 9h5.500a2 2 0 0 1 2 2.400l-1.400 7A2 2 0 0 1 17.100 20H7", no: "M6 6l12 12M18 6L6 18",
  route: "M6 19a2 2 0 1 0 0-.1M18 5a2 2 0 1 0 0 .1M8 19h7a3.500 3.500 0 0 0 0-7H9a3.500 3.500 0 0 1 0-7h7", map: "M9 4L3 6.500v13L9 17l6 3 6-2.500v-13L15 7zM9 4v13M15 7v13", vote: "M12 20.500C5 15.500 3 12 3 8.800A4.700 4.700 0 0 1 12 7a4.700 4.700 0 0 1 9 1.800c0 3.200-2 6.700-9 11.700z", rank: "M5 20v-7M12 20V4M19 20v-11", info: "M12 11v6M12 7.500v.1M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z",
  time: "M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z", when: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4", price: "M12 3v18M16.500 7c-1-1.500-2.500-2-4.500-2-2.500 0-4.500 1-4.500 3.300 0 4.700 9.500 2.300 9.500 7.200C17 18 15 19 12 19c-2.300 0-4-.8-5-2.500", back: "M15 5l-7 7 7 7", all: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" };
const ic = (k) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[k]}"/></svg>`;
const shield = (n) => `<svg class="shield" viewBox="0 0 46 46" aria-hidden="true"><path d="M8 3q7 4 15 0 8 4 15 0 6 7 5 16-2 17-20 25Q5 36 3 19 2 10 8 3z" fill="#0a4f9c" stroke="#fff" stroke-width="2.500"/><path d="M8 3q7 4 15 0 8 4 15 0 3 4 4.300 9H3.700Q5 7 8 3z" fill="#d81b5e"/><text x="23" y="32">${n}</text></svg>`;
const hm = (h) => { const m = Math.round(h * 4) * 15; return Math.floor(m / 60) + " h" + (m % 60 ? " " + m % 60 : ""); };
const nuits = (n) => n + (n > 1 ? " nuits" : " nuit"), pl = (n, w) => n + " " + w + (n > 1 ? "s" : "");
const photo = (a, eager) => PHOTOS[a.id] ? `<img src="img/${a.id}.webp" width="480" height="360" alt="" ${eager ? "" : 'loading="lazy"'} decoding="async">` : `<span class="noph" style="--c:var(--${a.c})">${ic(a.c)}</span>`;
const big = (s) => `<img src="img/${s.id}-g.webp" width="1200" height="600" alt="${esc(s.city)}">`;
const credit = (k) => PHOTOS[k] ? `<figcaption>${PHOTOS[k].il ? "Photo d'illustration" : "Photo"} : ${esc(PHOTOS[k].by)}, ${esc(PHOTOS[k].lic)}</figcaption>` : "";
const face = (n) => { let h = 0; for (const c of n) h = (h * 31 + c.charCodeAt(0)) % 360; return `<span class="face" style="--h:${h}" title="${esc(n)}">${esc([...n][0]?.toUpperCase() || "?")}</span>`; };
const gmap = (a) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(a.q);
const VOTES = [[-1, "no", "Sans moi", "var(--mut)"], [1, "ok", "Pourquoi pas", "var(--eau)"], [2, "love", "J'y tiens", "var(--pink)"]];

/* ---------------- votes ---------------- */
const KEY = "usa2027-moi";
let me = { key: "", name: "", votes: {}, id: null, dirty: false }, voters = [], online = null, timer;
try {
  me = { ...me, ...JSON.parse(localStorage.getItem(KEY) || "{}") };
  if (!me.old) { JSON.parse(localStorage.getItem("usa2027-choix") || "[]").forEach((k) => { if (byId.has(k) && !me.votes[k]) me.votes[k] = 2; }); me.old = 1; }
} catch {}
if (!me.key) me.key = [...crypto.getRandomValues(new Uint8Array(20))].map((b) => b.toString(16).padStart(2, "0")).join("");
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch {} };
const crew = () => { const o = voters.filter((v) => v.id !== me.id); return me.name ? [{ id: "moi", name: me.name, votes: me.votes, me: true }, ...o] : o; };
const tally = (id) => { const t = { 2: [], 1: [], "-1": [] }; crew().forEach((v) => { if (v.votes[id]) t[v.votes[id]].push(v.name); }); return { love: t[2], ok: t[1], no: t[-1], n: t[2].length + t[1].length + t[-1].length, score: t[2].length * 2 + t[1].length - t[-1].length }; };
const nVotes = (v) => Object.keys(v.votes).filter((k) => byId.has(k)).length;
async function api(body) {
  const r = await fetch("api/votes", { ...(body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(12000) });
  if (!r.ok || !/json/.test(r.headers.get("content-type") || "")) throw Error(r.status);
  return r.json();
}
async function sync() {
  if (location.protocol === "file:" || /claude/.test(location.hostname)) { online = false; return refresh(); }
  try {
    const sent = JSON.stringify(me.votes), d = me.dirty && me.name ? await api({ key: me.key, name: me.name, votes: me.votes }) : await api();
    if (d.me) { me.id = d.me; if (JSON.stringify(me.votes) === sent) me.dirty = false; store(); }
    const changed = JSON.stringify(d.voters) !== JSON.stringify(voters) || online !== true; voters = d.voters; online = true; if (changed) refresh();
  } catch { const was = online; online = false; if (was !== false) { refresh(); if (me.dirty) toast("Pas de réseau : tes votes partiront tout seuls plus tard."); } }
}
function vote(id, v) { me.votes[id] === v || !v ? delete me.votes[id] : (me.votes[id] = v); me.dirty = true; store(); patch(id); clearTimeout(timer); timer = setTimeout(sync, 700); }
let after = null;
const needName = (fn) => { if (me.name) return fn(); after = fn; $("whon").value = ""; $("who").showModal(); };
$("whof").addEventListener("submit", () => { const n = $("whon").value.trim(); if (!n) return; me.name = n.slice(0, 24); me.dirty = true; store(); const f = after; after = null; f?.(); sync(); });
$("whox").addEventListener("click", () => { after = null; $("who").close(); });
let tt; const toast = (t) => { $("toast").textContent = t; $("toast").classList.add("on"); clearTimeout(tt); tt = setTimeout(() => $("toast").classList.remove("on"), 3200); };

/* ---------------- morceaux ---------------- */
const meta = (a) => [a.dur, a.price].filter(Boolean).map(esc).join(" · ").replace(" · ", ", ");
const tl = (a) => { const n = tally(a.id).love.length; return n ? `<span class="tally">${ic("love")}${n}</span>` : ""; };
const loveB = (a) => `<button class="love" type="button" data-love="${a.id}" aria-pressed="${me.votes[a.id] === 2}" aria-label="J'y tiens : ${esc(a.name)}">${ic("love")}</button>`;
const card = (a) => `<article class="card" style="--c:var(--${a.c})" data-card="${a.id}"><button class="o" type="button" data-open="${a.id}"><span class="pic">${photo(a)}<span class="cat">${ic(a.c)}</span><span data-tl>${tl(a)}</span></span><b>${esc(a.name)}</b><small>${a.top ? '<span class="must">Incontournable</span> ' : ""}${meta(a)}</small></button>${loveB(a)}</article>`;
const chips = (list, cur) => { const n = (c) => list.filter((a) => a.c === c).length; return `<div class="chips" role="group" aria-label="Filtrer">${[["all", "Tout", list.length], ...Object.entries(CATS).map(([k, l]) => [k, l, n(k)])].filter((x) => x[2]).map(([k, l, c]) => `<button class="chip" type="button" data-f="${k}" aria-pressed="${cur === k}" style="--c:var(--${k})">${ic(k)}<span>${l} ${c}</span></button>`).join("")}</div>`; };
const rib = (i) => `<nav class="rib" aria-label="Étapes">${STAGES.map((s, k) => `<a href="#${s.id}" aria-current="${k === i}">${esc(s.short || s.city)}</a>`).join("")}</nav>`;
const sorted = (l) => [...l].sort((a, b) => tally(b.id).score - tally(a.id).score || b.top - a.top || !!a.route - !!b.route);

/* ---------------- écrans ---------------- */
let route = "trajet", cur = -1, filter = "all", deckStage = "top", history_ = [];
const TOP = ACTS.filter((a) => a.top), inDeck = (a) => deckStage === "all" || (deckStage === "top" ? a.top : a.s === deckStage), nTop = (v) => TOP.filter((a) => v.votes[a.id]).length;
const V = {
  trajet() {
    const c = crew(), mine = nVotes(me);
    return `<div class="cover"><img src="img/keys-g.webp" width="1200" height="600" alt="" fetchpriority="high"><div><h1>De Miami à Dallas</h1><p>Du 31 juillet au 21 août 2027</p></div></div>
    <div class="go"><div><b data-go-t>${mine ? `Tu as donné ton avis sur ${pl(mine, "activité")}` : "Choisis ce que tu veux faire"}</b><p>${c.length ? (c.length > 1 ? `${c.length} personnes ont commencé à voter.` : `${esc(c[0].name)} a commencé à voter.`) : `${ACTS.length} activités sur la route. Commence par les ${TOP.length} incontournables, cinq minutes suffisent.`}</p></div><a class="cta" href="#voter">${mine ? "Continuer à voter" : "Commencer à voter"}</a></div>
    <p class="lead">21 nuits, 12 étapes et environ 3 500 km par la côte du golfe : les plages des Keys, les sources de Floride, le jazz, les bayous, la NASA et un rodéo pour finir.</p>
    <div class="legs">${STAGES.map((s, i) => { const l = sorted(ACTS.filter((a) => a.s === s.id)).sort((a, b) => !!PHOTOS[b.id] - !!PHOTOS[a.id]), r = ROUTES[s.leg];
      return `${r ? `<p class="drive">${hm(r.h)} de route, ${r.km} km</p>` : ""}<a class="leg" href="#${s.id}"><span class="ph"><img src="img/${s.id}-g.webp" width="1200" height="600" alt="" loading="lazy" decoding="async"><span class="nm">${shield(i + 1)}<span><b>${esc(s.city)}</b><span>${s.dates}, ${nuits(s.n)}</span></span></span></span>
      <span class="pk">${l.slice(0, 4).map((a, k) => `<span>${photo(a)}${k === 3 ? `<em>${l.length} idées</em>` : ""}</span>`).join("")}</span></a>`; }).join("")}</div>`;
  },
  etape() {
    const i = cur, s = STAGES[i], r = ROUTES[s.leg], p = STAGES[i - 1], n = STAGES[i + 1], all = ACTS.filter((a) => a.s === s.id), l = all.filter((a) => filter === "all" || a.c === filter);
    const here = l.filter((a) => !a.route), road = l.filter((a) => a.route);
    return `${rib(i)}<figure class="hero">${big(s)}${credit("@" + s.id)}</figure><div class="stage"><div class="sh">${shield(i + 1)}<h2>${esc(s.city)}</h2></div>
    <div class="facts"><span>${s.dates}, ${nuits(s.n)}</span>${r ? `<a href="https://www.google.com/maps/dir/?api=1&origin=${p.ll}&destination=${s.ll}&travelmode=driving" target="_blank" rel="noopener">${r.km} km depuis ${esc(p.city)}, ${hm(r.h)}</a>` : "<span>Arrivée en avion</span>"}</div>
    <p class="intro">${esc(s.intro)}</p>
    <h3 class="t">Le programme proposé</h3>${s.days.map((d) => `<div class="day"><b>${d[0]}</b><p>${esc(d[1])}</p>${d[2]?.length ? `<div class="dch">${d[2].map((k) => byId.get(k)).filter(Boolean).map((a) => `<button type="button" data-open="${a.id}">${photo(a)}<span>${esc(a.name)}</span></button>`).join("")}</div>` : ""}</div>`).join("")}
    <p class="sleep"><b>Où dormir :</b> ${esc(s.sleep)}</p>
    <h3 class="t">${all.length} choses à faire</h3>${chips(all, filter)}
    ${here.length ? `<div class="grid">${sorted(here).map(card).join("")}</div>` : ""}${road.length ? `<h3 class="t">Sur la route</h3><div class="grid">${sorted(road).map(card).join("")}</div>` : ""}
    <div class="next">${p ? `<a href="#${p.id}"><img src="img/${p.id}.webp" alt="" loading="lazy"><span><small>Avant</small>${esc(p.short || p.city)}</span></a>` : ""}${n ? `<a href="#${n.id}"><img src="img/${n.id}.webp" alt="" loading="lazy"><span><small>Ensuite</small>${esc(n.short || n.city)}</span></a>` : ""}</div></div>`;
  },
  voter() {
    const pool = ACTS.filter(inDeck), left = pool.filter((a) => !me.votes[a.id]), a = left[0], b = left[1];
    const head = `<div class="dh"><div><h2>Voter</h2><p>${left.length ? `Encore ${left.length} sur ${pool.length}` : "Tout est voté"}</p></div><select id="dsel" aria-label="Étape à trier"><option value="top">Les incontournables</option><option value="all" ${deckStage === "all" ? "selected" : ""}>Tout le trajet</option>${STAGES.map((s) => `<option value="${s.id}" ${s.id === deckStage ? "selected" : ""}>${esc(s.city)}</option>`).join("")}</select></div><div class="prog"><i style="transform:scaleX(${pool.length ? 1 - left.length / pool.length : 0})"></i></div>`;
    const undo = `<div class="undo"><button type="button" id="undo" ${history_.length ? "" : "disabled"}>Annuler le dernier vote</button></div>`;
    if (!a) { const nx = STAGES.find((s) => ACTS.some((x) => x.s === s.id && !me.votes[x.id])); return `<div class="deckv">${head}<div class="done"><h2>${nx ? (deckStage === "top" ? "Incontournables triés" : "C'est trié") : "Tu as tout trié"}</h2><p>${nx ? `Tu peux t'arrêter là, ou creuser étape par étape. La suite : ${esc(nx.city)}.` : "Regarde ce que le groupe préfère, et relance ceux qui n'ont pas fini."}</p><div class="links">${nx ? `<button class="cta" type="button" data-deck="${nx.id}">Continuer</button>` : ""}<a class="${nx ? "ghost" : "cta"}" href="#classement">Voir le classement</a></div></div>${undo}</div>`; }
    const dk = (x, top) => `<div class="dk" style="--c:var(--${x.c})" ${top ? `id="dk" data-id="${x.id}"` : 'aria-hidden="true"'}><div class="im">${photo(x, true)}</div>${top ? '<span class="stamp y">J\'y tiens</span><span class="stamp n">Sans moi</span>' : ""}<div class="tx"><h3>${esc(x.name)}</h3><p class="m">${esc(STAGES[stageOf(x)].city)}${meta(x) ? ", " + meta(x) : ""}</p><p>${esc(x.txt)}</p>${x.why ? `<p class="w">${esc(x.why)}</p>` : ""}</div></div>`;
    return `<div class="deckv">${head}<div class="deck" id="deck">${dk(a, true)}${b ? dk(b) : ""}</div><div class="dbtn">${VOTES.map(([v, k, l, c]) => `<button type="button" data-dv="${v}" style="--k:${c}">${ic(k)}${l}</button>`).join("")}</div>${undo}</div>`;
  },
  classement() {
    const c = crew(), N = c.length;
    const line = (a) => { const t = tally(a.id), w = (n) => `width:${(n / Math.max(N, 1)) * 100}%`; return `<button class="line" type="button" data-open="${a.id}">${photo(a)}<span><b>${esc(a.name)}</b><span class="bar" aria-hidden="true"><i style="${w(t.love.length)};background:var(--pink)"></i><i style="${w(t.ok.length)};background:var(--eau)"></i><i style="${w(t.no.length)};background:var(--mut)"></i></span><small>${N > 1 && t.love.length * 2 > N ? '<span class="win">Le groupe y tient</span>' : ""}${t.love.length ? `<span>${t.love.length} y tien${t.love.length > 1 ? "nent" : "t"}</span>` : ""}${t.ok.length ? `<span>${t.ok.length} pourquoi pas</span>` : ""}${t.no.length ? `<span>${t.no.length} sans</span>` : ""}</small></span></button>`; };
    const blocks = STAGES.map((s) => { const l = ACTS.filter((a) => a.s === s.id && tally(a.id).n).sort((a, b) => tally(b.id).score - tally(a.id).score || tally(b.id).love.length - tally(a.id).love.length); return l.length ? `<h3 class="t">${esc(s.city)}</h3>${l.slice(0, 8).map(line).join("")}${l.length > 8 ? `<details><summary>Voir les ${l.length - 8} autres</summary>${l.slice(8).map(line).join("")}</details>` : ""}` : ""; }).join("");
    return `<div class="rk"><h2>Le classement du groupe</h2>
    ${N ? `<div class="crew">${c.map((v) => `<div>${face(v.name)}<span>${esc(v.name)}${v.me ? " (toi)" : ""}<span class="prog"><i style="transform:scaleX(${nTop(v) / TOP.length})"></i></span></span><small>${pl(nVotes(v), "vote")}</small></div>`).join("")}</div>` : `<p class="intro">Personne n'a encore voté. Lance le mouvement, puis envoie le lien au groupe.</p>`}
    <div class="links"><a class="cta" href="#voter">${nVotes(me) ? "Continuer à voter" : "Commencer à voter"}</a><button class="ghost" type="button" id="share">Inviter le groupe</button></div>
    ${online === false ? `<p class="fine">${/claude/.test(location.hostname) || location.protocol === "file:" ? "Ceci est un aperçu : tes votes restent sur cet appareil. Le vote commun fonctionne sur le site en ligne." : "Hors ligne pour l'instant. Tes votes sont gardés ici et partiront dès le retour du réseau."}</p>` : ""}
    ${blocks}${me.name ? `<p class="fine">Tu votes sous le nom ${esc(me.name)}. <button type="button" id="rename" style="text-decoration:underline;min-height:44px">Changer de prénom</button></p>` : ""}</div>`;
  },
  infos: () => `<div class="info">${INFO}<details><summary>Crédits photos (${Object.keys(PHOTOS).length})</summary><ul>${Object.entries(PHOTOS).map(([k, c]) => `<li><a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(k[0] === "@" ? STAGES.find((s) => "@" + s.id === k)?.city : byId.get(k)?.name)}</a> : ${esc(c.by)}, ${esc(c.lic)}</li>`).join("")}</ul></details></div>`,
  carte: () => "",
};
const NAV = [["trajet", "Trajet", "route"], ["carte", "Carte", "map"], ["voter", "Voter", "vote"], ["classement", "Classement", "rank"], ["infos", "Infos", "info"]];
function nav() { $("nav").innerHTML = NAV.filter(([k]) => k !== "carte" || small.matches).map(([k, l, i]) => `<a href="#${k}" ${(route === "etape" ? "trajet" : route) === k ? 'aria-current="page"' : ""}>${ic(i)}<span>${l}</span></a>`).join(""); }
function render(keep) {
  const y = scrollY; $("view").innerHTML = V[route](); $("app").className = "app" + (route === "carte" ? " map" : "");
  if (!keep) scrollTo(0, 0); else scrollTo(0, y);
  const r = document.querySelector(".rib [aria-current=true]"); if (r) r.parentNode.scrollLeft = r.offsetLeft - r.parentNode.clientWidth / 2 + r.offsetWidth / 2;
  if (route === "voter") swipe();
}
function patch(id) {
  document.querySelectorAll(`[data-love="${id}"]`).forEach((b) => b.setAttribute("aria-pressed", me.votes[id] === 2));
  document.querySelectorAll(`[data-card="${id}"] [data-tl]`).forEach((e) => (e.innerHTML = tl(byId.get(id))));
  if ($("sheet").open && $("sheet").dataset.id === id) votesIn(id);
}
/* de nouveaux votes sont arrivés : on met à jour sans déranger la lecture */
function refresh() {
  if (["classement", "trajet"].includes(route)) render(true);
  else document.querySelectorAll("[data-card]").forEach((c) => (c.querySelector("[data-tl]").innerHTML = tl(byId.get(c.dataset.card))));
  if ($("sheet").open) votesIn($("sheet").dataset.id);
}
function go() {
  const h = decodeURIComponent(location.hash.slice(1)) || "trajet", a = byId.get(h), i = STAGES.findIndex((s) => s.id === (a ? a.s : h)), was = route + cur;
  if (a && (route === "carte" || route === "classement" || route === "voter" || (route === "etape" && cur === i))) { openSheet(a); return; }
  closeSheet(); route = i >= 0 ? "etape" : V[h] && h !== "etape" ? h : "trajet"; if (route === "carte" && !small.matches) route = "trajet"; if (was !== route + i) filter = "all"; cur = i;
  if (route === "carte" && mapStage < -1) mapStage = -1;
  nav(); render(); mapView(); if (a) openSheet(a);
}

/* ---------------- fiche ---------------- */
let opener = null, pushed = false, base = "trajet";
const votesIn = (id) => { const t = tally(id), e = $("shv"); if (!e) return; e.innerHTML = `<div class="v3" role="group" aria-label="Ton vote">${VOTES.map(([v, k, l, c]) => `<button type="button" data-v3="${v}" aria-pressed="${me.votes[id] === v}" style="--k:${c}">${ic(k)}${l}</button>`).join("")}</div>${t.n ? `<div class="ppl">${[["love", "var(--pink)"], ["ok", "var(--eau)"], ["no", "var(--mut)"]].filter(([k]) => t[k].length).map(([k, c]) => `<div style="--k:${c}">${ic(k)}<span>${t[k].map(esc).join(", ")}</span></div>`).join("")}</div>` : ""}`; };
function openSheet(a) {
  const d = $("sheet"), s = STAGES[stageOf(a)]; d.dataset.id = a.id; d.style.setProperty("--c", `var(--${a.c})`);
  d.innerHTML = `<figure class="big">${photo(a, true)}${credit(a.id)}</figure><button class="x" type="button" data-close aria-label="Fermer">${ic("no")}</button>
  <div class="sb"><h2 id="shname">${esc(a.name)}</h2><div class="kv"><span class="k">${ic(a.c)}${CATS[a.c]}</span><span>${esc(s.city)}${a.route ? ", sur la route" : ""}</span>${a.dur ? `<span>${ic("time")}${esc(a.dur)}</span>` : ""}${a.when ? `<span>${ic("when")}${esc(a.when)}</span>` : ""}${a.price ? `<span>${ic("price")}${esc(a.price)}</span>` : ""}</div>
  <div id="shv"></div><p class="d">${esc(a.txt)}</p>${a.why ? `<p class="why"><b>Pourquoi y aller</b>${esc(a.why)}</p>` : ""}
  <div class="links"><a class="ghost" href="${gmap(a)}" target="_blank" rel="noopener">Google Maps</a>${small.matches && route !== "carte" ? `<button class="ghost" type="button" data-onmap="${a.id}">Voir sur la carte</button>` : ""}</div>
  ${a.src?.length ? `<p class="src">Vérifié en décembre 2026 : ${a.src.slice(0, 2).map((u) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(new URL(u).hostname.replace("www.", ""))}</a>`).join(", ")}</p>` : ""}</div>`;
  votesIn(a.id); if (!d.open) { opener = document.activeElement; small.matches ? d.showModal() : d.show(); } d.scrollTop = 0; d.querySelector(".x").focus({ preventScroll: true }); pickOnMap(a);
}
function closeSheet() { const d = $("sheet"); if (d.open) { d.close(); opener?.focus?.({ preventScroll: true }); opener = null; pickOnMap(null); } }
const leave = () => { if (pushed) { pushed = false; history.back(); } else { closeSheet(); try { history.replaceState(null, "", "#" + (cur >= 0 ? STAGES[cur].id : route)); } catch {} } };
$("sheet").addEventListener("cancel", (e) => { e.preventDefault(); leave(); });
$("sheet").addEventListener("click", (e) => { if (e.target === $("sheet") && small.matches) leave(); });
/* tirer la fiche vers le bas pour la fermer */
{ let y0 = null, dy = 0; const d = $("sheet");
  d.addEventListener("touchstart", (e) => { y0 = small.matches && d.scrollTop <= 0 ? e.touches[0].clientY : null; dy = 0; }, { passive: true });
  d.addEventListener("touchmove", (e) => { if (y0 === null) return; dy = e.touches[0].clientY - y0; if (dy > 0 && d.scrollTop <= 0) { d.style.transition = "none"; d.style.transform = `translateY(${dy}px)`; } }, { passive: true });
  d.addEventListener("touchend", () => { if (y0 === null) return; d.style.transition = "transform .3s var(--out)"; d.style.transform = ""; if (dy > 110 && d.scrollTop <= 0) leave(); y0 = null; }); }

/* ---------------- cartes à trier ---------------- */
function cast(v) { const e = $("dk"); if (!e || e.dataset.out) return; const id = e.dataset.id; needName(() => { e.dataset.out = 1; history_.push(id); if (navigator.vibrate) try { navigator.vibrate(8); } catch {}
  const end = () => { vote(id, v); render(true); mapView(); }; if (calm) return end(); e.style.transition = "transform .28s ease-in,opacity .28s"; e.style.transform = v === 1 ? "translateY(-110%)" : `translateX(${v > 0 ? 130 : -130}%) rotate(${v > 0 ? 14 : -14}deg)`; e.style.opacity = .3; setTimeout(end, 230); }); }
function swipe() {
  const e = $("dk"); if (!e) return; let x0, dx = 0, id = null;
  const back = () => { e.style.transition = "transform .4s var(--out)"; e.style.transform = ""; e.querySelectorAll(".stamp").forEach((s) => (s.style.opacity = 0)); };
  e.addEventListener("pointerdown", (v) => { if (v.button) return; x0 = v.clientX; dx = 0; id = v.pointerId; e.setPointerCapture(id); e.style.transition = "none"; });
  e.addEventListener("pointermove", (v) => { if (v.pointerId !== id) return; dx = v.clientX - x0; e.style.transform = `translateX(${dx}px) rotate(${dx / 22}deg)`; e.querySelector(".y").style.opacity = Math.max(0, Math.min(1, dx / 90)); e.querySelector(".n").style.opacity = Math.max(0, Math.min(1, -dx / 90)); });
  const up = (v) => { if (v.pointerId !== id) return; id = null; if (v.type === "pointerup" && Math.abs(dx) > 90) { if (!me.name) back(); cast(dx > 0 ? 2 : -1); } else { back(); if (v.type === "pointerup" && Math.abs(dx) < 6) location.hash = e.dataset.id, (pushed = true); } };
  e.addEventListener("pointerup", up); e.addEventListener("pointercancel", up);
}

/* ---------------- carte ---------------- */
let map = null, mapWait = null, mapStage = -1, mapCat = "all", sat = false, marks = [], picked = null, railLock = 0;
const dark = () => getComputedStyle(document.documentElement).colorScheme.includes("dark") && (document.documentElement.dataset.theme === "dark" || (document.documentElement.dataset.theme !== "light" && matchMedia("(prefers-color-scheme:dark)").matches));
const probe = document.createElement("i"); probe.hidden = true; document.body.append(probe);
const col = (v) => { probe.style.color = `var(--${v})`; const c = getComputedStyle(probe).color; return c; };
const load = (src) => new Promise((ok, ko) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = ko; document.head.append(s); });
const GEO = (f) => ({ type: "geojson", data: { type: "FeatureCollection", features: f } });
const decode = (s) => { const o = []; let i = 0, p = [0, 0]; while (i < s.length) { for (const k of [0, 1]) { let b, h = 0, r = 0; do { b = s.charCodeAt(i++) - 63; r |= (b & 31) << h; h += 5; } while (b >= 32); p[k] += r & 1 ? ~(r >> 1) : r >> 1; } o.push([p[1] / 1e4, p[0] / 1e4]); } return o; };
async function style() {
  try {
    const r = await fetch(`https://tiles.openfreemap.org/styles/${dark() ? "dark" : "liberty"}`, { signal: AbortSignal.timeout(6000) }); if (!r.ok) throw 0; const s = await r.json();
    if (dark()) s.layers.forEach((l) => { const p = (l.paint ||= {}), i = l.id;
      if (i === "background") p["background-color"] = "#0f343d"; else if (i === "water") p["fill-color"] = "#0a4f5e"; else if (/building/.test(i)) p["fill-color"] = "#164550"; else if (/park|wood/.test(i)) p["fill-color"] = "#12443f"; else if (/residential/.test(i)) p["fill-color"] = "#123c46";
      else if (l.type === "line" && /motorway/.test(i)) p["line-color"] = /casing/.test(i) ? "#0f343d" : "#5b97a1"; else if (l.type === "line" && /major/.test(i)) p["line-color"] = /casing/.test(i) ? "#0f343d" : "#3d7580"; else if (l.type === "line" && /minor|path/.test(i)) p["line-color"] = "#25545f"; else if (/waterway/.test(i) && l.type === "line") p["line-color"] = "#0a4f5e";
      if (l.type === "symbol") { p["text-color"] = /water/.test(i) ? "#7fc3cd" : "#d5e9ec"; p["text-halo-color"] = "#0a2a32"; p["text-halo-width"] = 1.2; } });
    else { s.layers = s.layers.filter((l) => l.id !== "natural_earth"); s.layers.forEach((l) => { if (l.id === "background") l.paint["background-color"] = "#fbfaf4"; if (l.id === "water") l.paint["fill-color"] = "#9fdbe0"; if (/^waterway/.test(l.id) && l.type === "line") l.paint["line-color"] = "#9fdbe0"; }); }
    s.layers.forEach((l) => { const t = l.layout?.["text-field"]; if (t && /name/.test(JSON.stringify(t)) && !/ref/.test(JSON.stringify(t))) l.layout["text-field"] = ["coalesce", ["get", "name:fr"], ["get", "name:latin"], ["get", "name"]]; });
    return s;
  } catch { /* aperçu sans accès aux tuiles : fond local, tiré du recensement américain */
    const m = await (await fetch("fond.json")).json(), line = (k) => Object.values(m.detail).flatMap((d) => d[k].map((l) => ({ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: decode(l) } })));
    const water = Object.values(m.detail).flatMap((d) => d.w.map((p) => ({ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: p.map((r) => { const c = decode(r); return [...c, c[0]]; }) } })));
    return { version: 8, local: true, sources: { land: { type: "geojson", data: m.states }, water: GEO(water), g: GEO(line("g")), p: GEO(line("p")) }, layers: [{ id: "background", type: "background", paint: { "background-color": col("sea") } }, { id: "land", type: "fill", source: "land", paint: { "fill-color": dark() ? "#174a50" : "#fbfaf4", "fill-outline-color": dark() ? "#3c7f89" : "#6fb9c1" } }, { id: "water", type: "fill", source: "water", minzoom: 6.5, paint: { "fill-color": col("sea") } }, { id: "p", type: "line", source: "p", minzoom: 10, paint: { "line-color": dark() ? "#2b6269" : "#dfe6e0", "line-width": 1.2 } }, { id: "g", type: "line", source: "g", minzoom: 7.5, paint: { "line-color": dark() ? "#3b7178" : "#c3d0cb", "line-width": ["interpolate", ["linear"], ["zoom"], 8, .8, 13, 3] } }] };
  }
}
const bounds = (l) => { let [a, b, c, d] = [180, 90, -180, -90]; l.forEach(([y, x]) => { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); }); return [[a, b], [c, d]]; };
const dist = (a, b) => { const r = Math.PI / 180; return Math.hypot((b[1] - a[1]) * r * Math.cos(a[0] * r), (b[0] - a[0]) * r) * 6371; };
const allB = bounds(Object.values(ROUTES).flatMap((r) => r.line));
async function boot() {
  if (map) return map; if (mapWait) return mapWait;
  return (mapWait = (async () => {
    await load("https://cdnjs.cloudflare.com/ajax/libs/maplibre-gl/4.7.1/maplibre-gl.js");
    map = new maplibregl.Map({ container: "map", style: await style(), bounds: allB, fitBoundsOptions: { padding: 40 }, minZoom: 3, maxZoom: 18, attributionControl: false, dragRotate: false, pitchWithRotate: false, fadeDuration: calm ? 0 : 150 });
    map.touchZoomRotate.disableRotation(); map.addControl(new maplibregl.AttributionControl({ compact: false })); map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");
    await new Promise((ok) => map.on("load", ok)); layers();
    $("mapbox").classList.toggle("dark", dark());
    new ResizeObserver(() => map.resize()).observe($("map"));
    const theme = async () => { map.setStyle(await style()); map.once("styledata", () => { layers(); $("mapbox").classList.toggle("dark", dark()); }); };
    matchMedia("(prefers-color-scheme:dark)").addEventListener("change", theme); new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    map.on("click", "dots", (e) => openFrom(e.features[0].properties.id)); map.on("mouseenter", "dots", () => (map.getCanvas().style.cursor = "pointer")); map.on("mouseleave", "dots", () => (map.getCanvas().style.cursor = ""));
    map.on("zoomend", density);
    return map;
  })().catch((e) => { mapWait = null; $("map").innerHTML = '<p class="boot">La carte ne se charge pas. Vérifie ta connexion, puis rouvre cet onglet.</p>'; throw e; }));
}
function layers() {
  const first = map.getStyle().layers.find((l) => l.type === "symbol")?.id;
  map.addSource("sat", { type: "raster", tiles: ["https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/{z}/{y}/{x}"], tileSize: 256, maxzoom: 16, attribution: "Images : USGS" });
  map.addLayer({ id: "sat", type: "raster", source: "sat", layout: { visibility: sat ? "visible" : "none" } }, first);
  map.addSource("route", { ...GEO(Object.entries(ROUTES).map(([k, r]) => ({ type: "Feature", properties: { k }, geometry: { type: "LineString", coordinates: r.line.map(([a, b]) => [b, a]) } }))), attribution: "OSRM" });
  const w = (a, b) => ["interpolate", ["linear"], ["zoom"], 4, a, 12, b], lay = { "line-cap": "round", "line-join": "round" };
  map.addLayer({ id: "rc", type: "line", source: "route", layout: lay, paint: { "line-color": dark() ? "#06262d" : "#ffffff", "line-width": w(6, 11) } }, first);
  map.addLayer({ id: "r", type: "line", source: "route", layout: lay, paint: { "line-color": dark() ? "#ff7ba6" : "#d81b5e", "line-width": w(3, 6) } }, first);
  const c = ["match", ["get", "c"], ...Object.keys(CATS).flatMap((k) => [k, col(k)]), "#888"];
  map.addSource("dots", GEO(ACTS.map((a) => ({ type: "Feature", properties: { id: a.id, c: a.c, s: a.s }, geometry: { type: "Point", coordinates: [a.ll[1], a.ll[0]] } }))));
  map.addLayer({ id: "dots", type: "circle", source: "dots", paint: { "circle-color": c, "circle-radius": ["interpolate", ["linear"], ["zoom"], 4, 3, 8, 7, 12, 10], "circle-stroke-color": dark() ? "#06262d" : "#fff", "circle-stroke-width": 1.5 } });
  drawMarks();
}
const openFrom = (id) => { if (location.hash.slice(1) === id) return; pushed = true; location.hash = id; };
function addMark(html, ll, cls, fn, label) { const e = document.createElement("button"); e.type = "button"; e.className = cls; e.innerHTML = html; e.setAttribute("aria-label", label); e.addEventListener("click", (v) => { v.stopPropagation(); fn(); }); const m = new maplibregl.Marker({ element: e }).setLngLat([ll[1], ll[0]]).addTo(map); marks.push(m); return m; }
const shownActs = () => ACTS.filter((a) => (mapStage < 0 || a.s === STAGES[mapStage].id) && (mapCat === "all" || a.c === mapCat));
function drawMarks() {
  if (!map?.getLayer("dots")) return; marks.forEach((m) => m.remove()); marks = []; const l = shownActs();
  map.setFilter("dots", ["all", ...(mapStage >= 0 ? [["!=", ["get", "s"], STAGES[mapStage].id]] : []), ...(mapCat !== "all" ? [["==", ["get", "c"], mapCat]] : [])]);
  if (mapStage >= 0) l.forEach((a) => { const m = addMark(PHOTOS[a.id] ? `<img src="img/${a.id}.webp" alt="" width="46" height="46" decoding="async">` : ic(a.c), a.ll, "am", () => pickMark(a), a.name); m.a = a; m.getElement().style.setProperty("--c", `var(--${a.c})`); });
  STAGES.forEach((s, i) => { if (i !== mapStage) addMark(shield(i + 1) + `<span>${esc(s.short || s.city)}</span>`, s.ll, "sm p-" + s.pos, () => (small.matches ? ((mapStage = i), mapView()) : (location.hash = s.id)), "Étape " + (i + 1) + ", " + s.city); }); density();
}
/* sur un petit écran dézoomé, on ne garde que les noms utiles */
function density() {
  const z = map.getZoom(), put = [];
  marks.forEach((m) => { const e = m.getElement(), t = e.querySelector("span"); if (e.classList.contains("sm") && t) t.hidden = z < 5.1 && !["Miami", "Dallas", "N.-Orléans", "Destin", "Key West"].includes(t.textContent); });
  /* deux photos au même endroit : la moins demandée devient un point, qu'on peut toujours toucher */
  marks.filter((m) => m.a).sort((x, y) => (y.a === picked) - (x.a === picked) || tally(y.a.id).score - tally(x.a.id).score || y.a.top - x.a.top || !!PHOTOS[y.a.id] - !!PHOTOS[x.a.id]).forEach((m) => { const q = map.project(m.getLngLat()), near = put.some((o) => Math.hypot(o.x - q.x, o.y - q.y) < 40); m.getElement().classList.toggle("mini", near); if (!near) put.push(q); });
}
function pickMark(a) { if (small.matches) { pickOnMap(a); const c = $("mrail").querySelector(`[data-mc="${a.id}"]`); if (c) { railLock = Date.now() + 700; c.scrollIntoView({ behavior: calm ? "auto" : "smooth", inline: "start", block: "nearest" }); } } else openFrom(a.id); }
function pickOnMap(a, move = true) { if (!map) return; picked = a; marks.forEach((m) => m.a && (m.getElement().classList.toggle("on", m.a === a))); density(); if (a && move) { const p = map.project([a.ll[1], a.ll[0]]), c = map.getContainer(), out = p.x < 60 || p.y < 90 || p.x > c.clientWidth - 60 || p.y > c.clientHeight - 170; if (out || map.getZoom() < 9) map.easeTo({ center: [a.ll[1], a.ll[0]], zoom: Math.max(map.getZoom(), 11), duration: calm ? 0 : 600, offset: [0, small.matches ? -40 : 0] }); } }
async function mapView() {
  if (small.matches && route !== "carte") return;
  if (!small.matches) { mapStage = cur; mapCat = route === "etape" ? filter : "all"; const a = route === "voter" && $("dk") ? byId.get($("dk").dataset.id) : null; if (a) mapStage = stageOf(a); $("mseg").innerHTML = mapStage >= 0 || route !== "trajet" ? '<button type="button" data-ms="-1">Tout le trajet</button>' : ""; await boot(); drawMarks(); if (a) { map.easeTo({ center: [a.ll[1], a.ll[0]], zoom: 11, duration: calm ? 0 : 700 }); pickOnMap(a, false); return; } const o = $("sheet").open && byId.get($("sheet").dataset.id); return o ? (map.jumpTo({ center: [o.ll[1], o.ll[0]], zoom: 11.5 }), pickOnMap(o, false)) : frame(); }
  const base = ACTS.filter((a) => mapStage < 0 || a.s === STAGES[mapStage].id);
  $("mseg").innerHTML = `${mapStage >= 0 ? '<button type="button" data-ms="-1">Tout le trajet</button>' : ""}${[["all", "Tout"], ...Object.entries(CATS)].filter(([k]) => k === "all" || base.some((a) => a.c === k)).map(([k, l]) => `<button type="button" data-mf="${k}" ${mapCat === k ? 'style="background:var(--ink);color:var(--bg)"' : ""}>${l}</button>`).join("")}`;
  $("mrail").innerHTML = mapStage < 0 && mapCat === "all" ? STAGES.map((s, i) => `<button class="mc" type="button" data-ms="${i}"><img src="img/${s.id}.webp" alt="" loading="lazy"><div><b>${esc(s.city)}</b><small>${s.dates}, ${ACTS.filter((a) => a.s === s.id).length} idées</small></div></button>`).join("") : sorted(shownActs()).map((a) => `<button class="mc" type="button" data-mc="${a.id}">${photo(a)}<div><b>${esc(a.name)}</b><small>${[STAGES[stageOf(a)].city, a.dur, a.price].filter(Boolean).map(esc).join(", ")}</small></div></button>`).join("");
  $("mrail").scrollLeft = 0; await boot(); map.resize(); drawMarks(); frame();
}
function frame() { const o = { padding: small.matches ? { top: 80, bottom: 150, left: 40, right: 40 } : 70, duration: calm ? 0 : 800, maxZoom: 13.5 }; if (mapStage < 0) return map.fitBounds(allB, o); const s = STAGES[mapStage]; const l = shownActs().map((a) => [dist(a.ll, s.ll), a.ll]).filter((x) => x[0] < 45).sort((x, y) => x[0] - y[0]); map.fitBounds(bounds([s.ll, ...l.slice(0, Math.max(3, Math.ceil(l.length * .72))).map((x) => x[1])]), o); }
{ let t; $("mrail").addEventListener("scroll", () => { clearTimeout(t); t = setTimeout(() => { if (Date.now() < railLock || !map) return; const r = $("mrail"), c = [...r.querySelectorAll("[data-mc]")].find((e) => e.offsetLeft + e.offsetWidth / 2 > r.scrollLeft); if (c && byId.get(c.dataset.mc) !== picked) pickOnMap(byId.get(c.dataset.mc)); }, 130); }, { passive: true }); }
$("msat").addEventListener("click", () => { sat = !sat; $("msat").setAttribute("aria-pressed", sat); map?.getLayer("sat") && map.setLayoutProperty("sat", "visibility", sat ? "visible" : "none"); });

/* ---------------- gestes ---------------- */
async function share() { const d = { title: "Miami → Dallas", text: "Vote pour ce que tu veux faire pendant le road trip :", url: location.href.split("#")[0] }; try { if (navigator.share) return await navigator.share(d); } catch (e) { if (e.name === "AbortError") return; } try { await navigator.clipboard.writeText(d.url); toast("Lien copié. Colle-le dans la conversation du groupe."); } catch { toast(d.url); } }
document.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  if (d.open) openFrom(d.open);
  else if (d.love) needName(() => { vote(d.love, 2); });
  else if (d.v3) needName(() => vote($("sheet").dataset.id, +d.v3));
  else if ("close" in d) leave();
  else if (d.f) { filter = d.f; const top = document.querySelector(".chips").getBoundingClientRect().top; render(true); const n = document.querySelector(".chips"); scrollBy(0, n.getBoundingClientRect().top - top); n.scrollLeft = n.querySelector(`[data-f="${d.f}"]`).offsetLeft - 60; n.querySelector(`[data-f="${d.f}"]`).focus({ preventScroll: true }); mapView(); }
  else if (d.dv) cast(+d.dv);
  else if (d.deck) { deckStage = d.deck; render(); mapView(); }
  else if (b.id === "undo") { const id = history_.pop(); if (id) { if (!inDeck(byId.get(id))) deckStage = "all"; vote(id, 0); ACTS.sort((x, y) => (x.id === id ? -1 : y.id === id ? 1 : 0)); render(true); mapView(); } }
  else if (d.ms) { mapStage = +d.ms; mapCat = "all"; if (small.matches) mapView(); else location.hash = "trajet"; }
  else if (d.mf) { mapCat = d.mf; mapView(); }
  else if (d.mc) openFrom(d.mc);
  else if (d.onmap) { const a = byId.get(d.onmap); pushed = false; closeSheet(); mapStage = stageOf(a); mapCat = "all"; route = "carte"; cur = -1; try { history.pushState(null, "", "#carte"); } catch {} nav(); render(); mapView().then(() => setTimeout(() => pickMark(a), 300)); }
  else if (b.id === "share") share();
  else if (b.id === "rename") { after = () => render(true); $("whon").value = me.name; $("who").showModal(); }
});
document.addEventListener("change", (e) => { if (e.target.id === "dsel") { deckStage = e.target.value; render(); mapView(); } });
document.addEventListener("keydown", (e) => { if (route !== "voter" || $("sheet").open || $("who").open || /SELECT|INPUT/.test(e.target.tagName)) return; const v = { ArrowRight: 2, ArrowLeft: -1, ArrowUp: 1 }[e.key]; if (v) { e.preventDefault(); cast(v); } });
addEventListener("hashchange", go); small.addEventListener("change", go);
addEventListener("online", sync); document.addEventListener("visibilitychange", () => { if (!document.hidden) sync(); }); setInterval(() => { if (!document.hidden) sync(); }, 20000);
addEventListener("claude:export", (e) => e.detail.setRows("#view", ACTS.map((a) => ({ Étape: STAGES[stageOf(a)].city, Type: CATS[a.c], Nom: a.name, Description: a.txt, Durée: a.dur, Prix: a.price, "Mon vote": VOTES.find((v) => v[0] === me.votes[a.id])?.[2] || "", Lien: gmap(a) }))));
/* L'hébergeur gratuit pose son badge en bas à droite. On ne le masque pas : la barre et la carte
   remontent de sa hauteur, et redescendent si le visiteur le ferme. */
const OURS = "header,#app,dialog,#toast";
function clearBadge() {
  if (document.hidden || document.querySelector("dialog:modal")) return;
  let h = 0;
  for (const x of [24, 70, 120]) for (let y = 3; y < 132; y += 6) {
    const e = document.elementFromPoint(innerWidth - x, innerHeight - y);
    if (e && e !== document.body && e !== document.documentElement && !e.closest(OURS)) h = Math.max(h, y);
  }
  if (h > 110) return; /* badge déplié par le visiteur : on ne bouge pas */
  if (h) h += 10;
  if (h + "px" !== document.documentElement.style.getPropertyValue("--lift")) document.documentElement.style.setProperty("--lift", h + "px");
}
go(); sync(); clearBadge(); setInterval(clearBadge, 1200); addEventListener("resize", clearBadge);
}
