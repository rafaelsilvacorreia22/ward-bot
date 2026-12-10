import { test } from "node:test";
import assert from "node:assert/strict";
import { editarResposta } from "../src/discord.js";

test("editarResposta tenta de novo quando o Discord ainda não registrou o adiamento", async () => {
  const original = globalThis.fetch;
  let chamadas = 0;
  globalThis.fetch = async () => {
    chamadas++;
    if (chamadas < 3) return new Response('{"message": "Unknown Webhook", "code": 10015}', { status: 404 });
    return new Response('{"id":"1"}', { status: 200 });
  };
  try {
    const r = await editarResposta({ application_id: "a", token: "t" }, { content: "oi" }, [1, 1, 1]);
    assert.equal(r.id, "1");
    assert.equal(chamadas, 3);
  } finally {
    globalThis.fetch = original;
  }
});
