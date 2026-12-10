// Quem pode usar cada comando: consulta para todos, configuração só para
// quem pode Gerenciar servidor.
import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFINICOES, COMANDOS } from "../src/comandos.js";

test("só /avisos e /dashboard pedem Gerenciar servidor; consultas ficam livres", () => {
  const restritos = DEFINICOES.filter((d) => d.default_member_permissions === "32").map((d) => d.name).sort();
  assert.deepEqual(restritos, ["avisos", "dashboard"]);
  for (const d of DEFINICOES.filter((d) => !restritos.includes(d.name))) {
    assert.ok(["patch", "build", "build-aram", "counter"].includes(d.name), `comando novo sem decisão de permissão: /${d.name}`);
  }
});

test("/dashboard recusa quem não gerencia, mesmo se liberado nas Integrações", async () => {
  const membro = await COMANDOS.dashboard.executar({}, { guild_id: "1", member: { permissions: "0" } }, "https://x");
  assert.match(membro.data.content, /Gerenciar servidor/);
  const admin = await COMANDOS.dashboard.executar({}, { guild_id: "1", member: { permissions: "8" } }, "https://x");
  assert.match(admin.data.content, /\/dashboard\/1/);
});
