import test from "node:test";
import assert from "node:assert/strict";
import { mensagemWildRift, ehTorneioDaComunidade } from "../src/noticias.js";

const noticia = {
  titulo: "Notas da Atualização 7.3h do Wild Rift",
  resumo: "Balanceamentos para campeões.",
  categoria: "Atualizações do jogo",
  data: "2026-12-09T15:00:00Z",
  url: "https://wildrift.leagueoflegends.com/pt-br/news/game-updates/wild-rift-patch-notes-7-3h",
  imagem: "https://exemplo/img.jpg",
};

test("Wild Rift: post traz a marca do jogo e o link do site", () => {
  const texto = JSON.stringify(mensagemWildRift(noticia));
  assert.match(texto, /📱 Wild Rift · Atualizações do jogo/);
  assert.match(texto, /Ler no site do Wild Rift/);
  assert.match(texto, /wild-rift-patch-notes-7-3h/);
});

test("Wild Rift: vídeo do YouTube vira botão de assistir", () => {
  const texto = JSON.stringify(mensagemWildRift({ ...noticia, url: "https://www.youtube.com/watch?v=abc" }));
  assert.match(texto, /Assistir no YouTube/);
});

test("Wild Rift: reconhece os torneios semanais da comunidade", () => {
  assert.equal(ehTorneioDaComunidade({ titulo: "Wild Rift - Torneios de Comunidade - 11/12 a 17/12" }), true);
  assert.equal(ehTorneioDaComunidade(noticia), false);
});

test("Wild Rift: notas de atualização viram lista de mudanças por campeão e seção", async () => {
  const { lerNotasWildRift, mensagensWildRift } = await import("../src/noticias.js");
  const blades = [
    {
      type: "characterChanges",
      title: "Campeão",
      characters: [
        {
          character: { name: "REK'SAI" },
          changes: [{ title: "Atributos base", description: { body: "<ul><li>Velocidade: 3,45&nbsp;→ 3,5</li><li>Vida: 600 → 620</li></ul>" } }],
        },
      ],
    },
    {
      type: "articleRichText",
      richText: { body: "<h3>Itens</h3><h4>Cinzas do Destino</h4><p>Explicação longa da mudança.</p><ul><li>Preço: 900 → 800</li></ul>" },
    },
  ];
  const notas = lerNotasWildRift(blades);
  assert.equal(notas[0].grupos[0].nome, "Rek'Sai");
  const texto = JSON.stringify(mensagensWildRift({ ...noticia }, notas));
  assert.match(texto, /🦸 Campeões \(1\)/);
  assert.match(texto, /\*\*Rek'Sai\*\*\\n▸ \*Atributos base\* · Velocidade: 3,45 → \*\*3,5\*\*\\n▸ \*Atributos base\* · Vida: 600 → \*\*620\*\*/);
  assert.match(texto, /🗡️ Itens\\n\\n\*\*Cinzas do Destino\*\*\\n▸ \*Preço\* · 900 → \*\*800\*\*/);
  const daRiot = JSON.stringify(mensagensWildRift({ ...noticia, imagem: "https://cmsassets.rgpub.io/sanity/x.jpg" }));
  assert.match(daRiot, /wardbot\.com\.br\/arte\/wildrift\.jpg\?v=2&fundo=https%3A%2F%2Fcmsassets/);
});

test("notas de atualização ficam separadas das notícias do Wild Rift", async () => {
  const { ehNotaDeAtualizacao } = await import("../src/noticias.js");
  const base = "https://wildrift.leagueoflegends.com/pt-br/news/game-updates/";
  assert.equal(ehNotaDeAtualizacao({ url: base + "wild-rift-patch-notes-7-3h", titulo: "Notas da Atualização 7.3h" }), true);
  assert.equal(ehNotaDeAtualizacao({ url: base + "wild-rift-patch-8-0-treasure-mall-launch", titulo: "Atualização 8.0 do Wild Rift: Lançamento do Shopping dos Tesouros" }), false);
});
