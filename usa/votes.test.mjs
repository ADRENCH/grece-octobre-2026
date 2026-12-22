import test from "node:test"; import assert from "node:assert/strict";
import { handle } from "./netlify/lib/votes.mjs"; import { memoryStore } from "./dev.mjs";
const K = (c) => c.repeat(24), post = (st, b) => handle(new Request("http://x", { method: "POST", body: typeof b === "string" ? b : JSON.stringify(b) }), st), get = async (st) => (await handle(new Request("http://x"), st)).json();

test("deux personnes votent en même temps sans s'écraser", async () => {
  const st = memoryStore();
  await Promise.all([post(st, { key: K("a"), name: "Erwan", votes: { "nola-city-park": 2 } }), post(st, { key: K("b"), name: "Paul", votes: { "nola-city-park": -1 } })]);
  const { voters } = await get(st);
  assert.deepEqual(voters.map((v) => [v.name, v.votes["nola-city-park"]]).sort(), [["Erwan", 2], ["Paul", -1]]);
});
test("la clé secrète n'est jamais renvoyée", async () => {
  const st = memoryStore(), r = await (await post(st, { key: K("a"), name: "Erwan", votes: {} })).text();
  assert.ok(!r.includes(K("a"))); assert.ok(!JSON.stringify(await get(st)).includes(K("a")));
});
test("changer d'avis remplace le vote, et retirer un vote l'efface", async () => {
  const st = memoryStore();
  await post(st, { key: K("a"), name: "Erwan", votes: { "miami-x": 2, "miami-y": 1 } });
  await post(st, { key: K("a"), name: "Erwan", votes: { "miami-x": -1 } });
  const { voters } = await get(st); assert.equal(voters.length, 1); assert.deepEqual(voters[0].votes, { "miami-x": -1 });
});
test("les envois invalides sont refusés", async () => {
  const st = memoryStore();
  for (const b of ["pas du json", { key: "court", name: "A", votes: {} }, { key: K("a"), name: "  ", votes: {} }, { key: K("a"), name: "A", votes: { "miami-x": 5 } }, { key: K("a"), name: "A", votes: { "<script>": 1 } }, { key: K("a"), name: "A", votes: [] }]) assert.equal((await post(st, b)).status, 400);
  assert.equal((await get(st)).voters.length, 0);
});
test("le prénom est nettoyé", async () => {
  const st = memoryStore(); await post(st, { key: K("a"), name: " <b>Jo   Anne</b> ", votes: {} });
  assert.equal((await get(st)).voters[0].name, "bJo Anne/b");
});
test("on peut supprimer sa participation", async () => {
  const st = memoryStore(); await post(st, { key: K("a"), name: "A", votes: {} }); await post(st, { key: K("a"), remove: true });
  assert.equal((await get(st)).voters.length, 0);
});
