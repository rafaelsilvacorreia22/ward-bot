// Anúncios do Ward para o #novidades do servidor de suporte. O dono do bot
// posta pelo /admin/anunciar?id=...&canal=... (cada anúncio sai uma vez só
// por canal).

import { CORES, texto, galeria, divisoria, mensagemEmBloco } from "./visual.js";

export const ANUNCIOS = {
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
};
