// Anúncios do Ward para o #novidades do servidor de suporte. O dono do bot
// posta pelo /admin/anunciar?id=...&canal=... (cada anúncio sai uma vez só
// por canal).

import { CORES, texto, galeria, divisoria, mensagemEmBloco } from "./visual.js";
import { mensagensDoPatch, opcoesDoPatch } from "./patchnotes.js";

// Coloca uma legenda ("Exemplo: Resumido") em cima de uma mensagem pronta.
const comLegenda = (legenda, mensagem) => ({ ...mensagem, components: [texto(legenda), ...mensagem.components] });

// Cada anúncio devolve uma mensagem ou uma lista delas (pode ser assíncrono).
// `ajuda.patch()` entrega { versao, notas } do patch atual, para exemplos.
export const ANUNCIOS = {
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
  "permissoes-comandos": () =>
    mensagemEmBloco(CORES.noticia, [
      texto(
        [
          "## 🔒 Quem pode usar cada comando",
          "Para ninguém mexer nos avisos do seu servidor sem permissão, a configuração do Ward agora fica **só com a equipe**.",
          "",
          "**Para todo mundo** (consulta, como no site):",
          "`/build` · `/build-aram` · `/counter` · `/patch`",
          "",
          "**Só para quem pode Gerenciar servidor** (ou é Administrador):",
          "`/avisos` · `/dashboard`",
          "",
          "O `/dashboard` some da lista para os membros comuns. E o painel do site agora confere a permissão **na hora de salvar**: quem perdeu o cargo não consegue mais mudar nada.",
          "",
          "**Não precisa fazer nada:** seus avisos continuam iguais.",
          "-# Quer liberar o `/dashboard` para outro cargo? Configurações do servidor → Integrações → Ward.",
        ].join("\n")
      ),
    ]),
};
