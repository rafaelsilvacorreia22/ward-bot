// Builds do Wild Rift. O jogo de celular tem itens, runas e meta próprios, e
// o OP.GG (fonte do /build do LoL) não cobre: a partida normal vem do
// WR-META e o ARAM do Wild Rift Tools.
//
// Nenhum comando espera por esses sites. O cron visita um campeão por vez e
// guarda a build já lida no banco; o comando só lê o banco. Assim a resposta
// é imediata, os sites recebem um pedido a cada poucos minutos, e se um deles
// sair do ar (ou mudar o HTML) a última build boa continua valendo.

import { normalizarNome } from "./riot.js";

export const SITE_NORMAL = "https://wr-meta.com";
export const SITE_ARAM = "https://wildrifttools.com";

const AGENTE = { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0 Safari/537.36" };

export const ROTAS_WR = { TOP: "Barão", JUNGLE: "Selva", MIDDLE: "Meio", BOTTOM: "Dragão", UTILITY: "Suporte" };

// Número da rota no WR-META -> nossa rota.
const ROTA_DO_SITE = { 1: "MIDDLE", 2: "TOP", 3: "BOTTOM", 4: "UTILITY", 5: "JUNGLE" };

// Endereços com nome diferente do campeão (erros de digitação do próprio site).
const NOME_NO_SITE = { vejgar: "veigar", vukong: "wukong", nunuampwillump: "nunuwillump", nunu: "nunuwillump" };

export function chaveDoCampeao(texto) {
  const chave = normalizarNome(texto);
  return NOME_NO_SITE[chave] ?? chave;
}

export function decodificar(s) {
  return String(s)
    .replace(/&#0?39;|&#x27;|&rsquo;|’/gi, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .trim();
}

// ---------- partida normal (WR-META) ----------

const rotulos = (html, classe) =>
  [...html.matchAll(new RegExp(`class="[^"]*${classe}[^"]*"[^>]*? aria-label="([^"]+)"`, "g"))].map((m) => decodificar(m[1]));

// O pedaço de uma etapa ("CORE", "BOOTS"...): do título até a próxima seção.
function etapa(html, titulo) {
  const i = html.indexOf(`<h4>${titulo}</h4>`);
  if (i < 0) return "";
  const fim = html.indexOf("<h4>", i + 4);
  const secao = html.indexOf("</section>", i);
  const limite = Math.min(...[fim, secao].filter((n) => n > 0), html.length);
  return html.slice(i, limite);
}

const unicos = (lista) => [...new Set(lista)];

export function lerBuildNormal(html) {
  let cabecalho = {};
  try {
    cabecalho = JSON.parse(html.match(/data-wrm2-guide-header-data>(\{[\s\S]*?\})<\/script>/)?.[1] ?? "{}");
  } catch {}
  // "1" é a faixa mais ampla que o site mede (Diamante para cima).
  const numeros = cabecalho.buckets?.["1"] ?? {};

  const rotas = [];
  for (const pedaco of html.split('data-wrm2-legacy-build="').slice(1)) {
    const numero = pedaco.match(/data-wrm2-legacy-role="(\d)"/)?.[1];
    const rota = ROTA_DO_SITE[numero];
    if (!rota || rotas.some((r) => r.rota === rota)) continue;

    const itens = (titulo) => unicos(rotulos(etapa(pedaco, titulo), "wrm2-game-icon--item"));
    const final = itens("EXAMPLE BUILD");
    if (final.length < 4) continue; // seção sem build de verdade

    const runas = pedaco.slice(pedaco.indexOf("champ-full-runes"));
    const fimRunas = runas.indexOf("champ-skill-matrix-head");
    const nomesRunas = unicos(rotulos(fimRunas > 0 ? runas.slice(0, fimRunas) : runas.slice(0, 40000), "champ-rune-game-node"));

    const maximo = pedaco.match(/class="champ-max-order">([\s\S]*?)<\/span>/)?.[1] ?? "";
    const ordem = [...maximo.matchAll(/<b[^>]*>([QWER1-4])<\/b>/g)].map((m) => m[1]);
    const sequencia = Array(15).fill("");
    for (const linha of pedaco.split('class="champ-skill-row ').slice(1, 5)) {
      const celulas = linha.slice(linha.indexOf("</button>")).split("</div>")[0];
      [...celulas.matchAll(/<span(?: class="active")?>(?:<b>([QWER])<\/b>)?<\/span>/g)].slice(0, 15).forEach((m, i) => {
        if (m[1]) sequencia[i] = m[1];
      });
    }

    const n = numeros[numero];
    rotas.push({
      rota,
      feiticos: itens("SUMMONER SPELLS").slice(0, 2),
      inicio: itens("START").filter((i) => !/trinket|ward/i.test(i)),
      nucleo: itens("CORE"),
      botas: itens("BOOTS"),
      final: final.slice(0, 6),
      runas: nomesRunas.slice(0, 6),
      ordem,
      sequencia: sequencia.every(Boolean) ? sequencia.join("") : "",
      tier: n?.tier ?? null,
      vitoria: n ? parseFloat(n.win) || null : null,
      escolha: n ? parseFloat(n.pick) || null : null,
      banimento: n ? parseFloat(n.ban) || null : null,
    });
  }
  if (!rotas.length) return null;
  // A rota mais jogada primeiro: é a que sai quando ninguém escolhe.
  rotas.sort((a, b) => (b.escolha ?? 0) - (a.escolha ?? 0));
  return { patch: String(cabecalho.patch ?? "").toLowerCase() || null, rotas };
}

// ---------- ARAM (Wild Rift Tools) ----------

export function lerBuildAram(html) {
  const texto = decodificar(html.slice(html.indexOf('<div id="root">')).replace(/<\/p>/g, "\n").replace(/<[^>]+>/g, " "));
  const lista = (s) => (s ?? "").split(",").map((i) => i.trim()).filter(Boolean);
  const m = texto.match(/Patch ([\w.]+) reviewed ARAM build:\s*([^\n]+?)\.\s*ARAM runes:\s*([^\n]+?)\.\s*(?:\n|$)/);
  if (!m) return null;
  const caotico = texto.match(/Reviewed AAA ARAM build:\s*([^\n]+?)\.\s*(?:\n|$)/)?.[1];
  const itens = lista(m[2]);
  if (itens.length < 3) return null;
  return { patch: m[1].toLowerCase(), itens, runas: lista(m[3]), aaa: lista(caotico) };
}

// ---------- coleta em segundo plano ----------

async function baixar(url) {
  const res = await fetch(url, { headers: AGENTE });
  if (!res.ok) throw new Error(`${new URL(url).hostname} -> ${res.status}`);
  return res.text();
}

// Quem existe no Wild Rift: a lista de endereços do Wild Rift Tools (só tem
// campeão já lançado) casada com a da página inicial do WR-META. Campeão novo
// entra sozinho; nunca apaga ninguém, mesmo que uma lista venha incompleta.
export async function atualizarElenco(env, campeoesDoLol) {
  const [mapa, inicial] = await Promise.all([baixar(`${SITE_ARAM}/sitemap-champions.xml`), baixar(`${SITE_NORMAL}/`)]);
  const elenco = juntarElenco(mapa, inicial, campeoesDoLol);
  if (elenco.length < 100) throw new Error(`lista de campeões do Wild Rift veio com só ${elenco.length}`);
  const consultas = [];
  for (let i = 0; i < elenco.length; i += 20) {
    const grupo = elenco.slice(i, i + 20);
    consultas.push(
      env.DB.prepare(
        `INSERT INTO wr_builds (campeao, nome, arquivo, url_normal, url_aram) VALUES ${grupo.map(() => "(?, ?, ?, ?, ?)").join(",")}
         ON CONFLICT(campeao) DO UPDATE SET nome = excluded.nome, arquivo = excluded.arquivo,
           url_normal = COALESCE(excluded.url_normal, url_normal), url_aram = excluded.url_aram`
      ).bind(...grupo.flatMap((c) => [c.campeao, c.nome, c.arquivo, c.urlNormal, c.urlAram]))
    );
  }
  await env.DB.batch(consultas);
  return elenco.length;
}

export function juntarElenco(mapa, inicial, campeoesDoLol) {
  const normais = new Map();
  for (const m of inicial.matchAll(/https:\/\/wr-meta\.com\/\d+-([a-z0-9-]+)\.html/g)) normais.set(chaveDoCampeao(m[1]), m[0]);
  const doLol = new Map();
  for (const c of campeoesDoLol) for (const n of [c.nome, c.arquivoImagem]) doLol.set(normalizarNome(n), c);
  const vistos = new Map();
  for (const m of mapa.matchAll(/https:\/\/wildrifttools\.com\/champions\/([a-z0-9-]+)\//g)) {
    const campeao = chaveDoCampeao(m[1]);
    const lol = doLol.get(campeao) ?? doLol.get(campeao.replace("willump", ""));
    vistos.set(campeao, {
      campeao,
      // Só do celular (Norra): o nome vem do endereço.
      nome: lol?.nome ?? m[1].split("-").map((p) => p[0].toUpperCase() + p.slice(1)).join(" "),
      arquivo: lol?.arquivoImagem ?? null,
      urlNormal: normais.get(campeao) ?? null,
      urlAram: m[0],
    });
  }
  return [...vistos.values()];
}

// Atualiza o campeão lido há mais tempo. Build que não veio (site fora, HTML
// mudado) não apaga a que já estava guardada.
export async function atualizarProximaBuild(env) {
  const alvo = await env.DB.prepare("SELECT campeao, url_normal, url_aram FROM wr_builds ORDER BY lido_em IS NOT NULL, lido_em LIMIT 1").first();
  if (!alvo) return { vazio: true };
  const erros = [];
  const ler = async (url, leitor) => {
    if (!url) return null;
    try {
      const build = leitor(await baixar(url));
      if (!build) erros.push(`${url}: não achei a build na página`);
      return build;
    } catch (err) {
      erros.push(err.message);
      return null;
    }
  };
  const [normal, aram] = await Promise.all([ler(alvo.url_normal, lerBuildNormal), ler(alvo.url_aram, lerBuildAram)]);
  await env.DB.prepare(
    "UPDATE wr_builds SET normal = COALESCE(?, normal), aram = COALESCE(?, aram), lido_em = datetime('now') WHERE campeao = ?"
  )
    .bind(normal ? JSON.stringify(normal) : null, aram ? JSON.stringify(aram) : null, alvo.campeao)
    .run();
  return { campeao: alvo.campeao, erros };
}

// ---------- consulta (o que os comandos usam) ----------

let elencoEmMemoria = null;
let elencoValeAte = 0;

export async function elencoWR(env) {
  if (elencoEmMemoria && Date.now() < elencoValeAte) return elencoEmMemoria;
  const { results } = await env.DB.prepare("SELECT campeao, nome FROM wr_builds").all();
  if (results?.length) {
    elencoEmMemoria = results;
    elencoValeAte = Date.now() + 10 * 60_000;
  }
  return results ?? [];
}

export async function buildWR(env, texto) {
  const alvo = chaveDoCampeao(texto);
  if (!alvo) return null;
  const elenco = await elencoWR(env);
  const achado =
    elenco.find((c) => c.campeao === alvo || normalizarNome(c.nome) === alvo) ??
    elenco.find((c) => normalizarNome(c.nome).startsWith(alvo));
  if (!achado) return null;
  const linha = await env.DB.prepare("SELECT * FROM wr_builds WHERE campeao = ?").bind(achado.campeao).first();
  const ler = (t) => {
    try {
      return JSON.parse(t ?? "null");
    } catch {
      return null;
    }
  };
  return linha && { ...linha, normal: ler(linha.normal), aram: ler(linha.aram) };
}

// ---------- para o site ----------

// Todos os campeões com as builds normais, para a lista /wild-rift.
export async function resumoWR(env) {
  const { results } = await env.DB.prepare("SELECT campeao, nome, arquivo, normal FROM wr_builds").all();
  return (results ?? []).map((l) => {
    let normal = null;
    try {
      normal = JSON.parse(l.normal ?? "null");
    } catch {}
    return { ...l, normal };
  });
}

// O patch da maioria: na virada, os campeões são relidos aos poucos.
export function patchWR(linhas) {
  const contagem = new Map();
  for (const l of linhas) if (l.normal?.patch) contagem.set(l.normal.patch, (contagem.get(l.normal.patch) ?? 0) + 1);
  return [...contagem].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

// Quem mais ganha em cada rota, entre os bastante escolhidos (taxa de vitória
// alta com pouca gente jogando não diz nada).
const ESCOLHA_MINIMA = 3;
export function melhoresWR(linhas) {
  return Object.entries(ROTAS_WR).flatMap(([rota, nomeRota]) => {
    const melhor = linhas
      .flatMap((l) => (l.normal?.rotas ?? []).filter((r) => r.rota === rota && r.vitoria != null && r.escolha >= ESCOLHA_MINIMA).map((r) => ({ nome: l.nome, taxa: r.vitoria / 100 })))
      .sort((a, b) => b.taxa - a.taxa)[0];
    return melhor ? [{ rota: nomeRota, ...melhor }] : [];
  });
}
