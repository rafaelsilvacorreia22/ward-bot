// Post de novidades do PBE.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mensagensDoPbe, linhasDosIcones, arquivoDoPbe, IMAGEM_DO_PBE } from "../src/pbe.js";

const skins = [
  { id: 92073, name: "Riven Vitoriosa", rarity: "kNoRarity", uncenteredSplashPath: "/lol-game-data/assets/ASSETS/Characters/Riven/Skins/Skin73/Images/riven_splash_uncentered_73.SKINS_Riven_Skin73.jpg" },
  { id: 267069, name: "Nami Inverno Mágico", rarity: "kEpic", uncenteredSplashPath: "/lol-game-data/assets/ASSETS/Characters/Nami/Skins/Skin69/Images/nami_splash_uncentered_69.SKINS_Nami_Skin69.jpg" },
];
const icones = [
  { id: 7357, title: "Ícone Moldura Nami Inverno Mágico", imagePath: "/lol-game-data/assets/v1/profile-icons/7357.jpg" },
  ...["Ouro", "Prata", "Bronze"].map((e, i) => ({ id: 7360 + i, title: `Temporada 2026 – Ícone ${e}`, imagePath: `/lol-game-data/assets/v1/profile-icons/${7360 + i}.jpg` })),
];

test("caminho do cliente vira arquivo do PBE em minúsculas", () => {
  const u = arquivoDoPbe(skins[1].uncenteredSplashPath);
  assert.equal(u, "https://raw.communitydragon.org/pbe/plugins/rcp-be-lol-game-data/global/default/assets/characters/nami/skins/skin69/images/nami_splash_uncentered_69.skins_nami_skin69.jpg");
  assert.match(u, IMAGEM_DO_PBE);
  assert.doesNotMatch("https://exemplo.com/a.jpg", IMAGEM_DO_PBE);
});

test("ícones da mesma leva viram uma linha", () => {
  assert.deepEqual(linhasDosIcones(icones), ["• Moldura Nami Inverno Mágico", "• **Temporada 2026** · 3 ícones"]);
});

test("post do PBE: tudo numa mensagem só, sem cara de patch", () => {
  const comImagem = skins.map((x) => ({ ...x, description: "Uma feiticeira de gelo.", imagem: arquivoDoPbe(x.uncenteredSplashPath) }));
  comImagem[0].imagem = null; // Riven ainda sem arte
  const msgs = mensagensDoPbe({ versao: "16.24", skins: comImagem, icones });
  assert.equal(msgs.length, 1, "uma mensagem para a leva inteira");
  const json = JSON.stringify(msgs[0]);
  assert.match(json, /## Skins e ícones novos no PBE/);
  assert.match(json, /2 skins novas e 4 ícones novos/);
  assert.ok(json.indexOf("Nami Inverno") < json.indexOf("Riven Vitoriosa"), "a mais rara vem primeiro");
  assert.match(json, /\*\*Nami Inverno Mágico\*\* · Épica\\n-# Uma feiticeira de gelo\./);
  assert.match(json, /nami_splash/);
  assert.doesNotMatch(json, /riven_splash/, "skin sem imagem fica fora das fotos");
  assert.match(json, /Riven Vitoriosa\*\*\\n-# Uma feiticeira de gelo\.\\n-# 🖼️ Ainda não há imagens desta skin/);
  assert.match(json, /\*\*Ícones novos:\*\* Moldura Nami Inverno Mágico · \*\*Temporada 2026\*\* · 3 ícones/);
  assert.match(json, /profile-icons\/7357\.jpg/);
  assert.doesNotMatch(json, /"type":14/, "sem divisórias de seção como no patch");
});

test("ícones lidos direto do texto: só os que não eram conhecidos", async () => {
  const { iconesDoTexto } = await import("../src/pbe.js");
  const bruto = '[{"id":9,"contentId":"a","title":"Ícone Adagas","x":1},{"id":7357,"contentId":"b","title":"Moldura \\"Nami\\"","x":1}]';
  const { ids, novos } = iconesDoTexto(bruto, new Set([9]));
  assert.deepEqual(ids, [9, 7357]);
  assert.equal(novos.length, 1);
  assert.equal(novos[0].title, 'Moldura "Nami"');
  assert.equal(iconesDoTexto(bruto, null).novos.length, 0, "sem lista de conhecidos ainda, só aprende");
});

test("varredura do PBE: primeira volta só aprende, a segunda acha a novidade", async () => {
  const { varrerPbe } = await import("../src/pbe.js");
  const estado = new Map();
  const db = { pegarEstado: async (_e, k) => estado.get(k) ?? null, salvarEstado: async (_e, k, v) => void estado.set(k, v) };
  let versao = "16.24.1+x";
  let icones = '[{"id":1,"contentId":"a","title":"Um"}]';
  let skins = [{ id: 1000, isBase: true, name: "Annie" }, { id: 1001, name: "Annie Gótica", rarity: "kNoRarity" }];
  const original = globalThis.fetch;
  globalThis.fetch = async (url) => {
    const corpo = url.endsWith("content-metadata.json") ? { version: versao }
      : url.endsWith("summoner-icons.json") ? icones
      : url.endsWith("champion-summary.json") ? [{ id: -1 }, { id: 1 }]
      : { skins };
    return new Response(typeof corpo === "string" ? corpo : JSON.stringify(corpo));
  };
  try {
    const rodar = async () => { let r; do { r = await varrerPbe({}, db); } while (r.etapa); return r; };
    assert.deepEqual(await rodar(), { aprendeu: true });
    assert.deepEqual(await varrerPbe({}, db), { completo: true }, "mesma versão: não faz nada");
    versao = "16.24.2+x";
    icones = '[{"id":1,"contentId":"a","title":"Um"},{"id":2,"contentId":"b","title":"Ícone Dois"}]';
    skins = [...skins, { id: 1069, name: "Annie Inverno", rarity: "kEpic", uncenteredSplashPath: "/lol-game-data/assets/ASSETS/x.jpg" }];
    const r = await rodar();
    assert.equal(r.skins, 1);
    assert.equal(r.icones, 1);
    assert.equal(r.dados.skins[0].name, "Annie Inverno");
  } finally {
    globalThis.fetch = original;
  }
});

test("post do PBE cita todas as skins, mesmo com muitas", () => {
  const skins = Array.from({ length: 25 }, (_, i) => ({
    id: 1000 + i,
    name: `Skin Teste ${i}`,
    rarity: "kEpic",
    description: "Uma descrição oficial bem comprida da skin, com detalhes da temática e do universo dela. ".repeat(3),
    imagem: null,
  }));
  const [msg] = mensagensDoPbe({ versao: "16.24", skins });
  const textoTodo = JSON.stringify(msg);
  for (let i = 0; i < 25; i++) assert.ok(textoTodo.includes(`Skin Teste ${i}**`) || textoTodo.includes(`Skin Teste ${i} (`), `falta a skin ${i}`);
  assert.doesNotMatch(textoTodo, /e mais \d+ skins/);
  const caracteres = msg.components[0].components.filter((c) => c.type === 10).reduce((n, c) => n + c.content.length, 0);
  assert.ok(caracteres <= 4000, `texto com ${caracteres} caracteres`);
});

test("ícone sem tradução: usa o nome em inglês e nunca mostra a chave crua", async () => {
  const { nomesEmIngles, linhasDosIcones, corrigirPostsSemNome } = await import("../src/pbe.js");
  const ingles = '[{"id":7373,"contentId":"a","title":"Star Scorcher Icon"},{"id":7380,"contentId":"b","title":"Ravenous Entity Icon"}]';
  const icones = nomesEmIngles(
    [{ id: 7373, title: "summoner_icon_title_7373" }, { id: 7374, title: "summoner_icon_title_7374" }, { id: 1, title: "Ícone Poro" }],
    ingles
  );
  const linhas = linhasDosIcones(icones).join(" ");
  assert.ok(linhas.includes("Star Scorcher Icon"));
  assert.ok(linhas.includes("1 ícone ainda sem nome"));
  assert.ok(!linhas.includes("summoner_icon_title"));
  const post = corrigirPostsSemNome([{ content: "summoner_icon_title_7380" }], ingles);
  assert.equal(post[0].content, "Ravenous Entity Icon");
});

test("tradução chega depois: troca o inglês pelo português na mensagem já postada", async () => {
  const { traducoesQueChegaram, mensagemTraduzida } = await import("../src/pbe.js");
  const pendentes = { 7374: "Star Scorcher Icon", 7380: "Ravenous Entity Icon" };
  const ptBr = '[{"id":7374,"contentId":"a","title":"Ícone Abrasador Estelar"},{"id":7380,"contentId":"b","title":"summoner_icon_title_7380"}]';
  const trocas = traducoesQueChegaram(pendentes, ptBr);
  assert.deepEqual(trocas, { "Star Scorcher Icon": "Abrasador Estelar" }, "só o que já foi traduzido");

  const postada = {
    id: "1",
    components: [
      {
        type: 17,
        id: 1,
        components: [
          { type: 10, id: 2, content: "**Ícones novos:** Star Scorcher Icon · Ravenous Entity Icon" },
          { type: 12, id: 3, items: [{ media: { url: "https://x/a.jpg", proxy_url: "https://p", width: 10, height: 10 } }] },
        ],
      },
    ],
  };
  const edicao = mensagemTraduzida(postada, trocas);
  const [texto, galeria] = edicao.components[0].components;
  assert.equal(texto.content, "**Ícones novos:** Abrasador Estelar · Ravenous Entity Icon");
  assert.deepEqual(galeria.items[0].media, { url: "https://x/a.jpg" }, "imagem volta só com a url");
});
