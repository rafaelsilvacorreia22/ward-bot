// Anúncios do Ward para o #novidades do servidor de suporte. O dono do bot
// posta pelo /admin/anunciar?id=...&canal=... (cada anúncio sai uma vez só
// por canal).

import { CORES, texto, galeria, divisoria, botaoLink, linhaDeBotoes, mensagemEmBloco } from "./visual.js";
import { mensagensDoPatch, opcoesDoPatch } from "./patchnotes.js";
import { mensagemDoVideo } from "./avisos.js";
import { buscarLojaEA, noticiaDaLojaEA, buscarNoticiasWildRift, mensagensWildRift, buscarNotasWildRift, ehTorneioDaComunidade, ehNotaDeAtualizacao } from "./noticias.js";
import { spotlightsWR, skinEmPortugues, nomeDaSkin, mensagemSkinWR } from "./wrredes.js";
import { comCapa } from "./avisos.js";

// Coloca uma legenda ("Exemplo: Resumido") em cima de uma mensagem pronta.
const comLegenda = (legenda, mensagem) => ({ ...mensagem, components: [texto(legenda), ...mensagem.components] });

// Cada anúncio devolve uma mensagem ou uma lista delas (pode ser assíncrono).
// `ajuda.patch()` entrega { versao, notas } do patch atual, para exemplos.
export const ANUNCIOS = {
  "hotfix-spotlight": () =>
    mensagemEmBloco(CORES.video, [
      texto(
        [
          "## 🛠️ Hotfix: vídeos do Spotlight Brasil",
          "Hoje (31/12) o Ward postou no canal de skins o vídeo **\"1 ANO Sem abrir ESPÓLIOS\"**, que não é de skin. Foi um erro nosso, e já está corrigido:",
          "",
          "• **O post foi apagado** dos canais de skins. Se ele ainda aparecer no seu servidor, pode apagar sem problema.",
          "• **Agora só sai vídeo de skin:** Skin Spotlight, cromas e falas em português.",
          "• **Gameplay, abertura de espólios e outros vídeos do canal** não são mais postados.",
          "",
          "Você não precisa fazer nada: as configurações do seu servidor continuam iguais. Se preferir não receber os vídeos do Spotlight, dá para desligar no painel, no cartão **Skins novas**.",
          "",
          "Desculpa pelo incômodo, e um ótimo ano novo para todo mundo! 💙",
        ].join("\n")
      ),
    ]),

  "hotfix-site-novo": () =>
    mensagemEmBloco(CORES.noticia, [
      texto(
        [
          "## 🛠️ Hotfix: mudanças no site e correção de bugs",
          "O [wardbot.com.br](https://wardbot.com.br) começou em outubro como uma página simples, com um título e três botões. De lá para cá mudou bastante, e hoje ele fica assim:",
        ].join("\n")
      ),
      // Uma por galeria: assim cada foto ocupa a largura toda do post.
      ...[1, 2, 3].map((n) => galeria([{ url: `https://wardbot.com.br/anuncios/site-${n}.png` }])),
      texto(
        [
          "### ✨ O que tem de novo",
          "• **Página inicial** com animações, mostrando o que está no ar agora: patch, promoções e skins.",
          "• **Builds** de League of Legends e de **Wild Rift**, com busca no topo e botão para copiar o link.",
          "• **Counters** de cada campeão, em uma página só deles.",
          "• **Comandos e ajuda**, com tudo o que dá para digitar no Discord.",
          "• **Quem somos** com o ícone do Ward, agora mascote oficial. Só não abuse da paciência dele... (tente clicar várias vezes, bem rápido: tem um easter egg por trás 👀)",
          "",
          "### 🔧 O que foi corrigido",
          "• No celular, botões e textos estavam grandes demais. Agora está tudo no tamanho certo.",
          "• A busca de campeão funciona com ou sem acento.",
          "• Nos vídeos do Wild Rift, um **-#** aparecia escrito no post quando havia cargo marcado. Não aparece mais.",
          "",
          "Você não precisa fazer nada: as configurações do seu servidor continuam iguais. Achou algo estranho no site? Conta pra gente aqui no suporte. 💙",
        ].join("\n")
      ),
      linhaDeBotoes(botaoLink("Ver o site novo", "https://wardbot.com.br"), botaoLink("Conhecer a mascote", "https://wardbot.com.br/quem-somos")),
    ]),

  "hotfix-promocoes": () => [
    mensagemEmBloco(CORES.promocao, [
      texto(
        [
          "## 🛠️ Correção: Skins em promoção",
          "Na madrugada de hoje (22/12) o Ward postou a promoção **antiga, de novembro**, e em alguns servidores ela saiu **duas vezes**. Já está corrigido:",
          "",
          "• **Os posts repetidos foram apagados.** Ficou só um em cada servidor.",
          "• **A promoção desta semana (até 27/12) sai hoje às 12h30 (UTC), 9h30 no horário de Brasília**, já com a nova fonte.",
          "• **Duas fontes de promoções:** o site que o Ward usava travou em novembro. Agora ele confere duas fontes e usa a que trouxer a semana atual primeiro, então não fica mais sem a promoção da semana.",
          "• **Promoção vencida não sai mais**, e a mesma semana não é postada duas vezes, mesmo vindo das duas fontes.",
          "",
          "Você não precisa fazer nada: as configurações do seu servidor continuam iguais. Viu algo estranho? Conta pra gente aqui no suporte.",
        ].join("\n")
      ),
    ]),
  ],

  "videos-spotlight": () => {
    const exemplo = { id: "GjAty6B4oNw", titulo: "Nilah Cosmos Negro - Skin Spotlight PREVIA" };
    const explicacao = mensagemEmBloco(CORES.video, [
      texto(
        [
          "## 🎬 Spotlight Brasil no canal de Skins e formato dos vídeos",
          "**Correção:** os vídeos do **Spotlight Brasil** agora saem no canal de **Skins novas**, e não mais no de Vídeos. Quase todo vídeo do canal é skin nova, então faz mais sentido ficar junto delas.",
          "",
          "**1. Spotlight Brasil, junto das Skins novas**",
          "Cada **skin nova mostrada por completo** e as **falas em português** chegam no mesmo canal das Skins novas, marcando o cargo de Skins (se tiver um).",
          "Já está **ligado** em todo servidor que tem as Skins novas ligadas. Não quer? É só desmarcar a opção no painel, quando quiser.",
          "",
          "**2. Você escolhe o formato do post**",
          "Vale para os **Vídeos** e, separado, para o **Spotlight** nas Skins:",
          "• **Cartão**: capa grande, título e o botão para abrir no YouTube. É o post mais bonito, no visual do Ward.",
          "• **Player**: um post simples com **▶ Assistir** e o player do YouTube embaixo. Dá o play e **o vídeo toca ali mesmo, sem sair do Discord**.",
          "O Spotlight começa no mesmo formato que o seu servidor já usava nos Vídeos.",
        ].join("\n")
      ),
      divisoria(),
      texto(
        [
          "### Como mudar",
          "Entre em [wardbot.com.br](https://wardbot.com.br/dashboard) e abra o seu servidor:",
          "• No cartão **Skins novas**: **Incluir os vídeos do Spotlight Brasil** (marque ou desmarque) e o **Formato dos vídeos do Spotlight**.",
          "• No cartão **Vídeos do YouTube**: o **Formato do post** dos vídeos do canal oficial do LoL.",
          "Salva sozinho assim que você muda.",
        ].join("\n")
      ),
    ]);
    // Os dois formatos de verdade, com o mesmo vídeo, para comparar.
    const cartao = comLegenda("-# 👇 Exemplo do formato **Cartão**", mensagemDoVideo(exemplo, "cartao", "spotlight"));
    const player = mensagemDoVideo(exemplo, "player", "spotlight");
    return [explicacao, cartao, { ...player, content: "-# 👇 Exemplo do formato **Player** (dá o play aqui mesmo)\n" + player.content }];
  },

  "wild-rift-completo": async (ajuda) => {
    const explicacao = mensagemEmBloco(CORES.wildrift, [
      texto(
        [
          "## 📱 O Wild Rift chegou completo no Ward",
          "Builds, patch, novidades, skins e vídeos para quem joga no celular.",
          "",
          "**Tudo vem desligado.** Se o seu servidor é só de LoL no PC, nada muda e você não precisa fazer nada.",
        ].join("\n")
      ),
      divisoria(),
      texto(
        [
          "### 🎮 Builds do Wild Rift",
          "• `/wr-build`: itens, runas, feitiços e ordem das habilidades, por rota.",
          "• `/wr-build-aram`: a build do ARAM e do AAA ARAM.",
          "Os comandos **só aparecem no servidor que ligar**. O `/build` do LoL continua igual, e só quem usa o comando vê a resposta.",
        ].join("\n")
      ),
      divisoria(),
      texto(
        [
          "### 🔔 Os 4 avisos: o que chega em cada um",
          "**📄 Patch**: *só as notas de atualização, sempre*",
          "Sai quando tem versão nova (7.3i, 8.0…). Mostra o que mudou em campeões, itens e modos, com os números de antes e depois. Nada além disso.",
          "",
          "**✨ Novidades**: *os posts do site oficial da Riot.*",
          "O principal: campeão novo, evento, prévia do que vem por aí e comunicados. Cada post do [site do Wild Rift](https://wildrift.leagueoflegends.com/pt-br/news/) chega com imagem, resumo e link.",
          "Quer mais? No mesmo cartão do painel você ativa, separado, os **Torneios de Comunidade** (toda semana) e as **publicações do YouTube** do Wild Rift Brasil (imagens e vídeos curtos).",
          "",
          "**🎨 Skins novas**: *como a skin fica no jogo*",
          "Um vídeo para cada skin, com as animações e os efeitos.",
          "",
          "**🎬 Vídeos**: *trailers e vídeos longos*",
          "Os vídeos do canal oficial brasileiro no YouTube.",
          "",
          "**Na dúvida?** Ligue **Patch** e **Novidades**: com os dois você não perde nada importante.",
        ].join("\n")
      ),
      divisoria(),
      texto(
        [
          "### Como ligar",
          "**1.** Entre em [wardbot.com.br](https://wardbot.com.br/dashboard) e abra o seu servidor.",
          "**2.** Clique na aba **📱 Wild Rift**.",
          "**3.** Ligue só o que quiser e escolha o canal de cada aviso. Salva sozinho.",
          "",
          "Nas **Skins** e nos **Vídeos** dá para escolher o formato: **Cartão** (capa grande) ou **Player** (toca aqui mesmo no Discord).",
          "Prefere ligar pelo Discord? Os avisos também estão no `/avisos ligar`. As builds ligam só pelo site.",
        ].join("\n")
      ),
      galeria([{ url: "https://wardbot.com.br/anuncios/wild-rift-painel.png" }]),
    ]);
    // Exemplos de verdade, do mesmo jeito que chegam no canal. Fonte fora do
    // ar só tira o exemplo dela: a explicação sai de qualquer forma.
    const [novidades, skins] = await Promise.all([buscarNoticiasWildRift(null).catch(() => []), spotlightsWR().catch(() => [])]);
    const publicacao = novidades.filter((n) => !ehNotaDeAtualizacao(n) && !ehTorneioDaComunidade(n)).at(-1);
    const exemplos = [];
    if (publicacao) exemplos.push(comLegenda("-# 👇 Exemplo de **Novidades**", mensagensWildRift(publicacao)[0]));
    if (skins[0]) {
      // De preferência uma com nome oficial em português.
      const recentes = skins.slice(0, 5);
      const nomes = await Promise.all(recentes.map((s) => skinEmPortugues(ajuda.env, s.titulo).catch(() => nomeDaSkin(s.titulo))));
      const i = Math.max(0, nomes.findIndex((n, j) => n !== nomeDaSkin(recentes[j].titulo)));
      exemplos.push(comLegenda("-# 👇 Exemplo de **Skins novas**", mensagemSkinWR(await comCapa(recentes[i]), nomes[i], "cartao")));
    }
    return [explicacao, ...exemplos];
  },

  "wild-rift": async () => {
    const explicacao = mensagemEmBloco(CORES.wildrift, [
      texto(
        [
          "## 📱 Notícias do Wild Rift",
          "Pra quem joga no celular: agora o Ward também avisa as **notícias oficiais do Wild Rift**, direto do site da Riot em português.",
          "",
          "São **dois avisos**, cada um com o seu canal:",
          "• **📄 Patch novo:** cada versão nova (7.3h, 8.0…) com as mudanças de campeões, itens e modos detalhadas. Ao ligar, as notas da versão atual já chegam.",
          "• **📰 Notícias:** skins e trailers, campeões novos, eventos e comunicados.",
          "Cada post sai com a marca **📱 Wild Rift**, então não se mistura com o LoL, mesmo no mesmo canal.",
          "",
          "É opcional e vem **desligado**: nada muda em quem não ligar. Para ativar:",
          "• **No Discord:** no canal onde quer receber, use `/avisos ligar aviso:Wild Rift · Patch` ou `/avisos ligar aviso:Wild Rift · Novidades`. Dá para escolher outro canal e um cargo para marcar.",
          "• **No site:** entre no painel do seu servidor em [wardbot.com.br](https://wardbot.com.br/dashboard), abra a aba **📱 Wild Rift**, ligue os avisos que quiser e escolha o canal de cada um.",
          "",
          "Os **Torneios de Comunidade** saem toda semana, então vêm de fora. Quem quiser recebe ligando a opção no painel.",
          "",
          "Quer ver as notas mais recentes agora? `/avisos postar aviso:Wild Rift · Patch`",
        ].join("\n")
      ),
    ]);
    // Exemplo com a notícia mais recente de verdade (sem os torneios).
    const lista = await buscarNoticiasWildRift(null).catch(() => []);
    const ultima = lista.filter(ehNotaDeAtualizacao).at(-1) ?? lista.filter((n) => !ehTorneioDaComunidade(n)).at(-1);
    if (!ultima) return explicacao;
    const exemplo = mensagensWildRift(ultima, await buscarNotasWildRift(null, ultima));
    return [explicacao, comLegenda("-# 👇 Exemplo de como chega no canal", exemplo[0]), ...exemplo.slice(1)];
  },

  "loja-ea": async () => {
    const explicacao = mensagemEmBloco(CORES.noticia, [
      texto(
        [
          "## 💎 Aviso da Loja de Essências Azuis",
          "Agora o Ward avisa quando a **Loja de Essências Azuis** abre no cliente do LoL: é a loja em que os **cromas** e outros itens que normalmente custam RP saem por **Essência Azul**.",
          "",
          "O post mostra **até quando a loja fica aberta**, o que dá para comprar (cromas por **2.000 EA** cada) e um link com todos os cromas da edição. Cada edição ganha uma arte própria, com a data de fim.",
        ].join("\n")
      ),
      divisoria(),
      texto(
        [
          "### Como receber",
          "O aviso chega no canal de **Notícias**, junto com as notícias oficiais do LoL.",
          "• **Já tem as Notícias ligadas?** Não precisa fazer nada: o aviso chega sozinho no mesmo canal.",
          "• **Ainda não tem?** No site, entre em [wardbot.com.br](https://wardbot.com.br/dashboard), abra o seu servidor e ligue **Notícias**. Ou no Discord: `/avisos ligar aviso:Notícias`.",
          "",
          "-# É uma notícia **não oficial**: a Riot não anuncia a loja em notícia, então as datas vêm do lolskins.io e podem mudar.",
          "",
          "Abaixo, o aviso desta edição 👇",
        ].join("\n")
      ),
    ]);
    const loja = await buscarLojaEA();
    if (!loja) return explicacao;
    return [explicacao, comLegenda("-# 👇 Exemplo: o aviso que saiu hoje", noticiaDaLojaEA(loja, true).mensagem)];
  },

  "formatos-patch": async (ajuda) => {
    const explicacao = mensagemEmBloco(CORES.patch, [
      texto(
        [
          "## 🧩 Novos formatos para o aviso de patch",
          "Agora cada servidor escolhe **como** o post de patch chega no canal.",
          "",
          "**Não precisa fazer nada:** por padrão continua tudo **exatamente como já estava** (o formato Completo). Os formatos novos são só opções a mais.",
        ].join("\n")
      ),
      divisoria(),
      texto(
        [
          "### Os 3 formatos",
          "• **Completo:** o post de sempre, com arte, campeões, itens, skins e o detalhe de cada mudança. Pode ocupar 2 ou 3 mensagens.",
          "• **Resumido:** cabe em 1 mensagem. Mostra a arte, o resumo e só os nomes do que mudou.",
          "• **Compacto:** só o título, os números do patch e o link das notas. Bom para canal de bate-papo.",
          "",
          "No Completo ainda dá para ligar ou desligar partes: **arte e imagem de destaques**, **linha de detalhe de cada mudança** e **skins novas**.",
        ].join("\n")
      ),
      divisoria(),
      texto(
        [
          "### Como trocar",
          "• **No site:** entre em [wardbot.com.br](https://wardbot.com.br/dashboard), abra o seu servidor e, no cartão **Aviso de patch novo**, escolha o **Formato do post**. Clique em **Ver prévia** para ver como fica antes. Salva sozinho.",
          "• **No Discord:** `/avisos ligar aviso:Patch formato:Resumido` (ou Completo, ou Compacto).",
          "• **Para testar:** `/avisos postar aviso:Patch` posta o patch atual no formato escolhido.",
          "",
          "Abaixo, exemplos de verdade com o patch atual 👇",
        ].join("\n")
      ),
    ]);
    const { versao, notas } = await ajuda.patch();
    const resumido = mensagensDoPatch(versao, notas, opcoesDoPatch({ patch_formato: "resumido" }))[0];
    const compacto = mensagensDoPatch(versao, notas, opcoesDoPatch({ patch_formato: "compacto" }))[0];
    return [
      explicacao,
      comLegenda("-# 👇 Exemplo do formato **Resumido**", resumido),
      comLegenda("-# 👇 Exemplo do formato **Compacto**", compacto),
    ];
  },

  "spoilers-avisos-site": () =>
    mensagemEmBloco(CORES.pbe, [
      texto(
        [
          "## Novidades do Ward",
          "### 🧪 Spoilers",
          "O Ward agora avisa quando skins e ícones novos aparecem no **PBE**, o servidor de testes da Riot. É o que costuma chegar ao jogo nas próximas atualizações, com a arte de cada skin.",
          "",
          "É opcional e vem desligado. Para ativar:",
          "• **No Discord:** use `/avisos ligar aviso:Spoilers` no canal onde quer receber. Dá para escolher outro canal e um cargo para marcar.",
          "• **No site:** entre no painel do seu servidor em wardbot.com.br, ligue **Spoilers** e escolha o canal.",
          "",
          "Quer ver o mais recente agora? `/avisos postar aviso:Spoilers`",
        ].join("\n")
      ),
      divisoria(),
      texto(
        [
          "### ⌨️ Comando /avisos",
          "Tudo o que o painel do site faz, agora direto no Discord:",
          "• `/avisos ver`: o que está ligado e em qual canal",
          "• `/avisos ligar` e `/avisos desligar`: patch, notícias, promoções, skins novas, vídeos e spoilers",
          "• `/avisos postar`: posta agora o último aviso do tipo que você escolher",
          "-# Só quem pode Gerenciar servidor vê o comando.",
        ].join("\n")
      ),
      divisoria(),
      texto(
        [
          "### 🌐 Site",
          "O fim da página inicial do [wardbot.com.br](https://wardbot.com.br) agora mostra os números do Ward ao vivo: **servidores ativos**, **jogadores alcançados** (somando os membros de todos os servidores) e **comandos usados**, junto com as comunidades que usam o bot.",
          "Também tem a página [Quem somos](https://wardbot.com.br/quem-somos), com a história do projeto e o link deste servidor.",
        ].join("\n")
      ),
    ]),

  "natal-2026": () =>
    mensagemEmBloco(CORES.noticia, [
      galeria([{ url: "https://wardbot.com.br/anuncios/feliz-natal-2026.png" }]),
      texto(
        [
          "## 🎄 Feliz Natal!",
          "Que o seu Natal seja cheio de paz, de boa companhia e, claro, de muitas vitórias no Rift.",
          "",
          "E um feliz ano novo para todo mundo. Nos vemos em 2027! 💙",
        ].join("\n")
      ),
    ]),

  "30-mil": () =>
    mensagemEmBloco(CORES.noticia, [
      galeria([{ url: "https://wardbot.com.br/anuncios/30-mil.png" }]),
      texto(
        [
          "## 30 mil pessoas! 🎉",
          "O Ward já chega a **mais de 30 mil pessoas** nos servidores que usam o bot.",
          "",
          "Ele começou como uma ideia simples: saber do patch e das novidades do LoL sem sair da call. Ver tanta comunidade adotando o Ward é muito gratificante.",
          "",
          "**Obrigado** a cada servidor que adicionou, a quem mandou sugestão e a quem avisou de erro. É isso que faz o Ward melhorar.",
          "",
          "Tem uma ideia para o próximo passo? Manda em <#1580310580655300669>.",
        ].join("\n")
      ),
    ]),
};
