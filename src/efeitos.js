// Efeitos de rolagem da página inicial (ver landing em paginas.js).
// Sem JavaScript, ou com "menos animação" no sistema, nada disto vale e a
// página fica completa e parada.
export const EFEITOS_CSS = `
/* Efeitos de rolagem da página inicial. Só valem com o JS ligado e para quem
   não pediu menos animação (classe "com-efeitos" no <html>). */
.palco{position:relative}
.subida{display:none}
.com-efeitos .palco>.heroi{position:sticky;top:0;height:100vh;height:100svh;min-height:0}
.com-efeitos .heroi-dentro{will-change:transform,opacity,filter}
.com-efeitos .heroi-arte{will-change:transform}

/* 1. O celular sobe por cima do título */
.com-efeitos .subida{display:block;position:relative;z-index:2;padding:0 16px 90px;overflow-x:clip;pointer-events:none}
.celular{position:relative;z-index:2;width:min(330px,78vw);margin:0 auto;padding:2px;clip-path:var(--degrau);background:linear-gradient(160deg,var(--latao-claro),var(--latao-escuro) 30%,var(--latao-escuro) 72%,var(--latao));filter:none}
.celular-tela{clip-path:var(--degrau);background:#313338;color:#dbdee1;padding:0 0 26px;font-size:.92rem;line-height:1.45}
.celular-topo{display:flex;align-items:center;gap:8px;padding:20px 24px 13px;background:#2b2d31;font-weight:600;color:#f2f3f5;border-bottom:1px solid #1e1f22}
.celular-topo span{color:#949ba4;font-size:1.2rem;line-height:1}
.celular-msg{display:grid;grid-template-columns:36px 1fr;gap:11px;padding:17px 18px 0}
.celular-msg>img{width:36px;height:36px;border-radius:50%}
.celular-msg p{margin:0}
.celular-nome{font-weight:600;color:#f2f3f5}.celular-nome i{font:600 .62rem/1 sans-serif;background:#5865f2;color:#fff;border-radius:3px;padding:2px 5px;margin:0 6px;vertical-align:2px}.celular-nome small{color:#949ba4;font-weight:400}
.celular-embed{margin-top:7px;background:#2b2d31;border-left:3px solid #c8a24a;padding:11px 12px 12px}
.celular-embed b{display:block;color:#f2dfab;font-size:1rem;margin-bottom:3px}
.celular-embed>img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;margin-top:9px}
.celular-skins{display:grid;grid-template-columns:repeat(4,1fr);gap:3px;margin-top:9px}
.celular-skins img{width:100%;aspect-ratio:3/5;object-fit:cover;object-position:50% 18%;display:block}
.caco{position:absolute;z-index:1;width:clamp(96px,15vw,190px);aspect-ratio:3/4;padding:2px;clip-path:var(--degrau-p);background:var(--latao-escuro);will-change:transform;transform:translate3d(var(--x,0),var(--y,0),0) rotate(var(--g,0deg))}
.caco img{width:100%;height:100%;object-fit:cover;object-position:50% 18%;display:block;clip-path:var(--degrau-p)}
.caco:nth-of-type(1){left:14%;top:3%}.caco:nth-of-type(2){right:14%;top:9%}
.caco:nth-of-type(3){left:21%;top:48%}.caco:nth-of-type(4){right:20%;top:53%}

/* 2. Textos e cartões sobem retos, de baixo para cima, ganhando nitidez.
   Usa translate/scale (e não transform) para não brigar com o :hover. */
.com-efeitos .emergir{opacity:0;translate:0 64px;scale:.96;filter:blur(8px);transition:opacity .8s ease var(--espera,0s),translate 1s cubic-bezier(.2,1.25,.35,1) var(--espera,0s),scale 1s cubic-bezier(.2,1.25,.35,1) var(--espera,0s),filter .8s ease var(--espera,0s)}
.com-efeitos .emergir.chegou{opacity:1;translate:none;scale:none;filter:none}

/* 3. Os itens da build pulam um a um; as skins em volta do celular flutuam */
.com-efeitos .previa .previa-campeoes img{scale:0;transition:scale .55s cubic-bezier(.3,1.7,.5,1)}
.com-efeitos .previa.itens-on .previa-campeoes img{scale:1}
.previa-campeoes img:nth-child(2){transition-delay:.12s!important}.previa-campeoes img:nth-child(3){transition-delay:.24s!important}.previa-campeoes img:nth-child(4){transition-delay:.36s!important}.previa-campeoes img:nth-child(5){transition-delay:.48s!important}.previa-campeoes img:nth-child(6){transition-delay:.6s!important}
.com-efeitos .caco{animation:flutuar 5s ease-in-out infinite alternate}
.com-efeitos .caco:nth-of-type(even){animation-duration:6.4s;animation-direction:alternate-reverse}
@keyframes flutuar{from{translate:0 -9px}to{translate:0 9px}}

/* 4. O ornamento se desenha */
.com-efeitos .risca::before,.com-efeitos .risca::after{transform:scaleX(0);transition:transform .8s cubic-bezier(.2,.7,.3,1) .35s}
.com-efeitos .risca::before{transform-origin:100% 50%}.com-efeitos .risca::after{transform-origin:0 50%}
.com-efeitos .risca i{scale:0;transition:scale .5s cubic-bezier(.3,1.7,.5,1) .2s}
.com-efeitos .risca.chegou::before,.com-efeitos .risca.chegou::after{transform:none}.com-efeitos .risca.chegou i{scale:1}

@media (max-width:760px){
 .com-efeitos .subida{padding-bottom:56px}
 .caco{width:88px}
 .caco:nth-of-type(1){left:-3%}.caco:nth-of-type(2){right:-3%}.caco:nth-of-type(3){left:-5%}.caco:nth-of-type(4){right:-5%}
 .com-efeitos .emergir{translate:0 40px;filter:none}
}

/* O link "Ver o que ele faz" para com o título à vista, abaixo do menu */
#funcoes{scroll-margin-top:44px}
`;

// String.raw: as barras das expressões regulares chegam inteiras ao navegador.
export const EFEITOS_JS = String.raw`
(function () {
  var raiz = document.documentElement;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  raiz.classList.add("com-efeitos");
  var todos = function (s, d) { return Array.prototype.slice.call((d || document).querySelectorAll(s)); };

  // Prepara: textos, cartões e ornamentos. Quem ganha o efeito novo sai da
  // revelação simples, para não ter duas animações na mesma peça.
  function sobe(e, espera) {
    e.classList.remove("revelar");
    e.classList.add("emergir");
    if (espera) e.style.setProperty("--espera", espera.toFixed(2) + "s");
  }
  todos("main > .faixa .revelar").forEach(function (r) {
    r.classList.remove("revelar");
    if (r.matches(".previa, .wr-inicial, .comunidades")) sobe(r);
    todos("p, .acoes", r).forEach(function (t, i) { if (!r.matches(".previa, .comunidades")) sobe(t, 0.25 + i * 0.15); });
  });
  todos("main > .faixa h2").forEach(function (t) { sobe(t, t.closest(".wr-inicial") ? 0.15 : 0); });
  todos(".funcoes, .comandos, .numeros").forEach(function (g) {
    g.classList.remove("escalonar");
    // Cada fileira sobe inteira; os comandos, um embaixo do outro.
    var passo = g.matches(".comandos") ? 0.12 : 0;
    Array.prototype.forEach.call(g.children, function (f, i) { sobe(f, i * passo); });
  });
  // Outras páginas marcam no HTML: data-sobe="atraso em segundos".
  todos("[data-sobe]").forEach(function (e) { sobe(e, Number(e.getAttribute("data-sobe")) || 0); });
  todos(".faixa .ornamento, .sobre-topo .ornamento").forEach(function (o) { o.classList.add("risca"); });

  var NUMEROS = ".numero-ward strong, .sobre-numero strong";

  // Os números contam de zero até o valor. O texto final é o que veio pronto.
  function contar(e) {
    var fim = e.textContent, alvo = Number(fim.replace(/\D/g, "")), inicio;
    if (!alvo) return;
    requestAnimationFrame(function passo(t) {
      inicio = inicio || t;
      var p = Math.min(1, (t - inicio) / 1700);
      e.textContent = p < 1 ? Math.round(alvo * (1 - Math.pow(1 - p, 4))).toLocaleString("pt-BR") : fim;
      if (p < 1) requestAnimationFrame(passo);
    });
  }

  var olho = new IntersectionObserver(function (lista) {
    lista.forEach(function (x) {
      if (!x.isIntersecting) return;
      olho.unobserve(x.target);
      if (x.target.matches(NUMEROS)) contar(x.target);
      else x.target.classList.add("chegou");
      if (x.target.matches(".previa")) setTimeout(function () { x.target.classList.add("itens-on"); }, 700);
      // Terminou: volta ao estilo normal, sem deixar camada extra na página.
      if (x.target.matches(".emergir")) setTimeout(function () { x.target.classList.remove("emergir", "chegou"); }, 2600);
    });
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.05 });
  todos(".emergir, .risca, " + NUMEROS).forEach(function (e) { olho.observe(e); });

  // A capa fica presa enquanto o celular sobe: o título desfoca e encolhe,
  // as artes abrem para os lados e as skins entram pelas laterais.
  var dentro = document.querySelector(".heroi-dentro"), subida = document.querySelector(".subida");
  if (!dentro || !subida) return;
  var esq = document.querySelector(".heroi-arte:not(.dir)"), dir = document.querySelector(".heroi-arte.dir");
  var seta = document.querySelector(".rolar"), cacos = todos(".caco", subida);
  var pequeno = window.matchMedia("(max-width: 760px)"), marcado = false;
  var lados = [[-1, -13, 0.2], [1, 11, 0.32], [-1, 9, 0.42], [1, -10, 0.55]];
  function mexer() {
    marcado = false;
    var alto = window.innerHeight, p = Math.min(1, Math.max(0, window.scrollY / (alto * 0.85)));
    if (window.scrollY > alto * 2.6) return;
    dentro.style.opacity = p ? Math.max(0, 1 - p * 1.05) : "";
    dentro.style.transform = p ? "scale(" + (1 - p * 0.2) + ")" : "";
    dentro.style.filter = p && !pequeno.matches ? "blur(" + (p * 11).toFixed(1) + "px)" : "";
    dentro.style.pointerEvents = p > 0.5 ? "none" : "";
    dentro.style.visibility = p >= 1 ? "hidden" : "";
    if (seta) seta.style.opacity = p ? Math.max(0, 1 - p * 4) : "";
    esq.style.transform = "translate3d(" + -p * 26 + "%,0,0)";
    dir.style.transform = "translate3d(" + p * 26 + "%,0,0)";
    var topo = subida.getBoundingClientRect().top, alt = subida.offsetHeight;
    cacos.forEach(function (c, i) {
      var l = lados[i], q = Math.min(1, Math.max(0, (alto * (1 - l[2] * 0.35) - topo - alt * (i > 1 ? 0.3 : 0)) / (alto * 0.62)));
      var falta = Math.pow(1 - q, 2);
      c.style.setProperty("--x", l[0] * falta * 60 + "vw");
      c.style.setProperty("--y", falta * 140 - q * 26 + "px");
      c.style.setProperty("--g", l[1] * 0.55 + l[1] * 3 * falta + "deg");
    });
  }
  function agendar() { if (!marcado) { marcado = true; requestAnimationFrame(mexer); } }
  window.addEventListener("scroll", agendar, { passive: true });
  window.addEventListener("resize", agendar);
  mexer();
})();
`;

// Quem somos: a gata mascote, o fantasma que flutua, ícones vivos e confete.
export const ALEGRIA_CSS = `
/* Fixa no canto de baixo; só a gata recebe clique, o resto deixa passar. */
.sobre-palco{position:fixed;right:6px;bottom:12px;z-index:30;display:flex;flex-direction:column;align-items:center;gap:6px;pointer-events:none}
.mascote{appearance:none;background:none;border:0;padding:0;margin:0;cursor:pointer;pointer-events:auto;width:112px;flex:none;position:relative;display:block;-webkit-tap-highlight-color:transparent}
.mascote img{display:block;width:100%;height:auto;transform-origin:50% 96%;filter:drop-shadow(0 10px 12px #0007)}
.mascote:focus-visible{outline:2px solid var(--verde);outline-offset:4px}
.balao{position:relative;margin:0;width:114px;transition:opacity .35s ease,translate .35s ease;padding:1.5px;clip-path:var(--degrau-p);background:var(--latao);color:var(--texto)}
.balao span{display:block;padding:8px 8px;clip-path:var(--degrau-p);background:var(--superficie-2);font-size:.85rem;line-height:1.3;text-align:center}
.pilar-icone{display:block;width:40px;height:40px;margin-bottom:10px;color:var(--verde)}
.pilar-icone svg{width:100%;height:100%;display:block;overflow:visible}
.confete{position:fixed;z-index:70;pointer-events:none;width:9px;height:9px;left:0;top:0}

.com-efeitos .mascote{animation:gata-chega 1s cubic-bezier(.3,1.5,.45,1) .25s both}
.com-efeitos .mascote img{animation:gata-respira 3.4s ease-in-out infinite}
.com-efeitos .mascote.pula img{animation:gata-pula .85s cubic-bezier(.3,.7,.4,1)}
.com-efeitos .mascote:hover:not(.pula) img{animation-duration:1.5s}
@keyframes gata-chega{from{opacity:0;translate:0 90px;scale:.7}}
@keyframes gata-respira{0%,100%{transform:scale(1,1) rotate(0)}50%{transform:scale(1.015,.975) rotate(-1.4deg)}}
@keyframes gata-pula{0%{transform:scale(1.08,.86)}30%{transform:translateY(-44px) scale(.95,1.07) rotate(-7deg)}55%{transform:translateY(-24px) rotate(6deg)}78%{transform:translateY(0) scale(1.1,.86)}90%{transform:translateY(-9px) scale(.98,1.02)}100%{transform:none}}
@media (min-width:1341px){.com-efeitos .balao{animation:balao-abre .6s cubic-bezier(.3,1.7,.5,1) 1.1s backwards}}
@keyframes balao-abre{from{opacity:0;scale:.4;translate:0 30px}}
.com-efeitos .balao span{transition:opacity .22s ease,translate .3s ease}
.com-efeitos .balao.troca span{opacity:0;translate:0 9px}
.balao.quieto{opacity:0;translate:0 8px}

/* o fantasma só flutua */
.com-efeitos .perfil-avatar img{animation:fantasma 4.2s ease-in-out infinite}
@keyframes fantasma{0%,100%{transform:scale(1.12) translateY(5px)}50%{transform:scale(1.12) translateY(-11px)}}

/* selos e ícones vivos */
.com-efeitos .perfil-selos li{transition:translate .25s cubic-bezier(.3,1.7,.5,1),border-color .2s,color .2s}
.com-efeitos .perfil-selos li:hover{translate:0 -5px;border-color:var(--latao);color:var(--latao-claro)}
.com-efeitos .ic-coracao{animation:bate 1.5s ease-in-out infinite;transform-origin:50% 60%}
@keyframes bate{0%,40%,100%{transform:scale(1)}12%{transform:scale(1.2)}24%{transform:scale(1.02)}32%{transform:scale(1.13)}}
.com-efeitos .ic-raio{animation:raio 2.6s ease-in-out infinite;transform-origin:50% 50%}
@keyframes raio{0%,70%,100%{transform:none}76%{transform:rotate(-11deg) scale(1.14)}84%{transform:rotate(9deg) scale(1.14)}92%{transform:rotate(-4deg)}}
.com-efeitos .ic-tampa{animation:tampa 2.8s cubic-bezier(.3,1.4,.5,1) infinite;transform-origin:10% 40%}
@keyframes tampa{0%,55%,100%{transform:none}68%,82%{transform:translateY(-4px) rotate(-13deg)}}
.com-efeitos .sobre-pilar{transition:translate .3s cubic-bezier(.3,1.6,.5,1)}
.com-efeitos .sobre-pilar:not(.emergir):hover{translate:0 -6px}
.com-efeitos .sobre-numero.pop strong{animation:numero-pop .5s cubic-bezier(.3,1.7,.5,1)}
@keyframes numero-pop{40%{transform:scale(1.16)}}
.sobre-numero strong{transform-origin:0 60%}

/* Sem margem livre ao lado do conteúdo, o balão começa recolhido. */
@media (max-width:1340px){.balao:not(.falou){opacity:0}}
@media (max-width:760px){
 .sobre-palco{right:4px;bottom:8px;gap:2px;align-items:flex-end}
 .mascote{width:78px}
 main.conteudo{padding-bottom:96px}
 .pilar-icone{width:32px;height:32px;margin-bottom:7px}
}
/* Easter egg: a gata perde a paciência */
.mascote{touch-action:manipulation;user-select:none}
.veia{position:absolute;right:4%;top:0;width:27%;height:auto;opacity:0;scale:.3;transition:opacity .2s,scale .3s cubic-bezier(.3,1.7,.5,1)}
.mascote.irritada .veia,.mascote.furiosa .veia{opacity:1;scale:1}
.com-efeitos .mascote.irritada img{animation:brava .28s linear infinite;filter:saturate(1.3) drop-shadow(0 0 8px #ff4d3d99)}
.com-efeitos .mascote.furiosa img{animation:brava .14s linear infinite;filter:sepia(.35) saturate(2.4) hue-rotate(-28deg) drop-shadow(0 0 16px #ff4d3d)}
.com-efeitos.so-convite .mascote.furiosa img{animation-duration:.5s}
@keyframes brava{0%,100%{transform:translateX(-2px) rotate(-2deg)}50%{transform:translateX(2px) rotate(2deg)}}
.balao.bravo{background:#ff4d3d}
.balao.bravo span{font-weight:700}
.tremendo main{animation:treme .16s linear 6}
/* Durante a troca de cena nada cria barra de rolagem. */
.em-cena{overflow:hidden}
.desmontando,.desmontando body{overflow-x:clip}
.desmontando .progresso{opacity:0;transition:opacity .3s}
@keyframes treme{25%{translate:-4px 2px}75%{translate:4px -2px}}
.so-convite body>header,.so-convite main.conteudo>:not(.sobre-fins,.sobre-palco,.desculpa),.so-convite .sobre-fins .cartao:not(.convite){display:none}
.so-convite main.conteudo{min-height:100svh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding-top:24px;padding-bottom:24px}
.so-convite .sobre-palco{position:static;order:0;align-items:center}
.so-convite .mascote{width:150px;margin-bottom:-22px;z-index:1}
.so-convite .balao{width:auto;max-width:240px}
.so-convite .balao span{font-size:1rem;padding:10px 16px}
.so-convite main.conteudo .sobre-fins{order:1;display:block;width:min(560px,100%);margin:0}
.so-convite .convite .botao{animation:chama 1.3s ease-in-out 1.6s infinite}
@keyframes chama{50%{scale:1.07}}
.desculpa{order:2;appearance:none;background:none;border:0;padding:12px;font:inherit;font-size:.95rem;color:var(--texto-fraco);text-decoration:underline;text-underline-offset:3px;cursor:pointer;animation:surge .5s ease 1.7s backwards}
@keyframes surge{from{opacity:0}}
.desculpa:hover{color:var(--latao-claro)}
@media (prefers-reduced-motion:reduce){.mascote{cursor:default}}
`;

export const ALEGRIA_JS = String.raw`
(function () {
  var raiz = document.documentElement;
  if (!raiz.classList.contains("com-efeitos")) return;
  var todas = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var gata = document.querySelector(".mascote"), balao = document.querySelector(".balao"), fala = balao && balao.firstElementChild;

  // Confete em losangos, como o enfeite dos títulos, nas cores do site.
  function confete(e, quantos) {
    if (!e.animate) return;
    var r = e.getBoundingClientRect(), cores = ["--latao", "--latao-claro", "--verde"], estilo = getComputedStyle(raiz);
    for (var i = 0; i < quantos; i++) (function () {
      var c = document.createElement("i");
      c.className = "confete";
      c.style.background = estilo.getPropertyValue(cores[i % 3]);
      document.body.appendChild(c);
      var x = r.left + r.width / 2, y = r.top + r.height * 0.4, ang = Math.random() * Math.PI * 2, f = 70 + Math.random() * 130;
      var dx = Math.cos(ang) * f, dy = Math.sin(ang) * f - 70, g = Math.random() * 720 - 360, t = 0.6 + Math.random() * 0.9;
      var em = function (px, py, s, rot) { return "translate(" + (x + px) + "px," + (y + py) + "px) rotate(" + (45 + rot) + "deg) scale(" + s + ")"; };
      c.animate(
        [{ transform: em(0, 0, 0, 0), opacity: 1 }, { transform: em(dx, dy, t, g * 0.5), opacity: 1, offset: 0.4 }, { transform: em(dx * 1.25, dy + 230, t * 0.7, g), opacity: 0 }],
        { duration: 1300 + Math.random() * 700, easing: "cubic-bezier(.15,.7,.4,1)", fill: "both" }
      ).onfinish = function () { c.remove(); };
    })();
  }

  // O balão fala um pouco e se recolhe. Com margem livre ao lado do conteúdo
  // ele volta de tempos em tempos; em tela estreita, só com um clique.
  var falas = ["Miau! Eu sou a mascote do Ward.", "Patch novo? Eu aviso no seu canal!", "Digite /build e bora pra partida.", "Skin em promoção? Já vi!", "GG! Clica em mim de novo."], vez = 0, relogio;
  var pequeno = window.matchMedia("(max-width: 1340px)");
  function calar() {
    balao.classList.add("quieto");
    clearTimeout(relogio);
    if (!pequeno.matches) relogio = setTimeout(falar, 9000);
  }
  function falar() {
    clearTimeout(relogio);
    vez = (vez + 1) % falas.length;
    balao.classList.add("troca", "falou");
    setTimeout(function () { fala.textContent = falas[vez]; balao.classList.remove("troca", "quieto"); }, 230);
    relogio = setTimeout(calar, 4800);
  }
  function repetir(e, classe, tempo) {
    if (e.classList.contains(classe)) return false;
    e.classList.add(classe);
    setTimeout(function () { e.classList.remove(classe); }, tempo);
    return true;
  }
  if (gata && fala) {
    relogio = setTimeout(calar, 5600);
    setTimeout(function () { if (!document.hidden) confete(gata, 26); }, 950);
    gata.addEventListener("click", clicar);
  }

  // Easter egg: clicar rápido, sem parar, tira a paciência da gata. Ela avisa, fica
  // vermelha e derruba a página peça por peça, até sobrar só o convite. O
  // botão de desculpas (ou Esc) devolve tudo.
  var AVISOS = { 5: "Ei, devagar aí!", 7: "Isso cansa, sabia?", 9: "Última chance, hein..." }, LIMITE = 11;
  var cliques = 0, ultimo = 0, furia = false, pecas = [], desculpa, esfria, altura = 0;
  var RAPIDO = 420; // ms entre cliques: mais devagar que isso a conta recomeça
  function dizer(texto, fica) {
    clearTimeout(relogio);
    fala.textContent = texto;
    balao.classList.remove("troca", "quieto");
    balao.classList.add("falou");
    if (!fica) relogio = setTimeout(calar, 4800);
  }
  function humor(nivel) {
    gata.classList.toggle("irritada", nivel === 1);
    gata.classList.toggle("furiosa", nivel === 2);
    balao.classList.toggle("bravo", nivel > 0);
  }
  function clicar() {
    if (furia) return;
    var agora = Date.now();
    cliques = agora - ultimo < RAPIDO ? cliques + 1 : 1;
    ultimo = agora;
    clearTimeout(esfria);
    if (cliques === 1) humor(0);
    if (cliques >= LIMITE) return explodir();
    if (cliques >= 5) {
      if (AVISOS[cliques]) dizer(AVISOS[cliques]);
      humor(1);
      esfria = setTimeout(function () { humor(0); dizer("Ufa. Assim está melhor."); }, 3500);
      return;
    }
    if (repetir(gata, "pula", 850)) { confete(gata, 22); falar(); }
  }
  function naTela(e) {
    var r = e.getBoundingClientRect();
    return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight;
  }
  // Enquanto a página desmonta, rolar mostraria o que ainda não caiu.
  function segura(ev) { ev.preventDefault(); }
  function travar(sim) {
    ["wheel", "touchmove"].forEach(function (t) {
      window[sim ? "addEventListener" : "removeEventListener"](t, segura, { passive: false });
    });
  }
  // Cada peça se solta de um lado, balança pendurada e despenca para fora da
  // tela, com a gravidade acelerando.
  function derrubar(e, i) {
    var r = e.getBoundingClientRect(), lado = i % 2 ? 1 : -1, giro = r.width > 500 ? 5 : 11;
    var chao = window.innerHeight - r.top + r.width * 0.25 + 60;
    e.style.transformOrigin = lado > 0 ? "0 0" : "100% 0";
    var t = function (y, g) { return "translateY(" + y + "px) rotate(" + g * lado + "deg)"; };
    e.animate(
      [
        { transform: t(0, 0), easing: "cubic-bezier(.4,0,.6,1)" },
        { transform: t(0, giro), offset: 0.2, easing: "ease-in-out" },
        { transform: t(0, giro * 0.45), offset: 0.33, easing: "ease-in-out" },
        { transform: t(0, giro * 0.8), offset: 0.44, easing: "cubic-bezier(.55,0,.95,.55)" },
        { transform: t(chao, giro * 2.6) }
      ],
      { duration: 1150, fill: "forwards", id: "queda" }
    );
    confete(e, 5);
    // A gata dá um tapa no ar a cada peça.
    gata.animate([{ transform: "none" }, { transform: "translateY(-16px) rotate(" + 9 * lado + "deg)" }, { transform: "none" }], { duration: 240, easing: "ease-out" });
  }
  function centro(e) {
    var r = e.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, l: r.width };
  }
  // Leva a peça de onde estava até onde ficou depois da troca de layout, para
  // o olho seguir um movimento só. "salto" faz ela ir pelo alto.
  function levar(e, de, salto, tempo, atraso) {
    var para = centro(e), dx = de.x - para.x, dy = de.y - para.y, s = de.l / para.l;
    var t = function (x, y, sx, sy) { return "translate(" + x + "px," + y + "px) scale(" + sx + "," + sy + ")"; };
    var quadros = salto
      ? [
          { transform: t(dx, dy, s, s), easing: "ease-out" },
          { transform: t(dx, dy + 10, s * 1.1, s * 0.82), offset: 0.16, easing: "cubic-bezier(.2,.6,.4,1)" },
          { transform: t(dx * 0.42, Math.min(dy, 0) - salto, (1 + s) / 2 * 0.95, (1 + s) / 2 * 1.08), offset: 0.52, easing: "cubic-bezier(.6,0,.8,.5)" },
          { transform: t(0, 0, 1.12, 0.84), offset: 0.84, easing: "ease-out" },
          { transform: t(0, -8, 0.97, 1.04), offset: 0.92, easing: "ease-in" },
          { transform: "none" }
        ]
      : [{ transform: t(dx, dy, s, s) }, { transform: "none" }];
    return e.animate(quadros, { duration: tempo, delay: atraso || 0, fill: "backwards", easing: salto ? "linear" : "cubic-bezier(.3,1.25,.4,1)" });
  }
  function explodir() {
    furia = true;
    altura = window.scrollY;
    humor(2);
    dizer("CHEGA!", true);
    travar(true);
    raiz.classList.add("tremendo", "desmontando");
    // Só cai o que está na tela. O menu fica para o fim.
    pecas = todas(".sobre-topo > *, .sobre-numeros, .voltar, .sobre-abre ~ .sobre-titulo, .perfil, .outros, .sobre-pilar, .sobre-fins .cartao:not(.convite), main footer").filter(naTela).concat(todas("body > header"));
    // Começa devagar e vai acelerando, como quem pega gosto.
    var quando = 750;
    pecas.forEach(function (e, i) {
      setTimeout(function () { derrubar(e, i); }, quando);
      quando += Math.max(130, 400 - i * 38);
    });
    setTimeout(function () { raiz.classList.remove("tremendo"); dizer("Tira isso. E isso. E isso também!", true); }, 1300);
    // Cala antes da troca de cena, para o balão velho não aparecer no meio.
    setTimeout(function () { clearTimeout(relogio); balao.classList.add("quieto"); }, quando + 450);
    setTimeout(cenaFinal, quando + 950);
  }
  function cenaFinal() {
    var cartao = document.querySelector(".convite"), visivel = naTela(cartao), deGata = centro(gata), deCartao = centro(cartao);
    raiz.classList.add("so-convite", "em-cena");
    window.scrollTo({ top: 0, behavior: "instant" });
    // Se o convite estava na tela, ele desliza dali; se não, sobe de baixo.
    var fim = centro(cartao);
    levar(cartao, visivel ? deCartao : { x: fim.x, y: window.innerHeight + 160, l: fim.l }, 0, 850);
    levar(gata, deGata, 110, 1150, 350);
    desculpa = document.createElement("button");
    desculpa.type = "button";
    desculpa.className = "desculpa";
    desculpa.textContent = "Desculpa, Ward. Traz tudo de volta?";
    desculpa.addEventListener("click", perdoar);
    document.querySelector(".sobre-fins").insertAdjacentElement("afterend", desculpa);
    // Pousou: o cartão sente o peso, e só então ela fala.
    setTimeout(function () {
      if (!desculpa) return;
      cartao.animate([{ transform: "none" }, { transform: "translateY(9px)" }, { transform: "none" }], { duration: 320, easing: "ease-out" });
      confete(gata, 20);
      dizer("Pronto. Agora é só clicar AQUI.", true);
    }, 1320);
    setTimeout(function () { raiz.classList.remove("em-cena"); }, 1700);
  }
  function perdoar() {
    if (!desculpa) return;
    var cartao = document.querySelector(".convite"), deGata = centro(gata), deCartao = centro(cartao);
    desculpa.remove();
    desculpa = null;
    travar(false);
    raiz.classList.remove("so-convite", "em-cena");
    window.scrollTo({ top: altura, behavior: "instant" });
    // Tudo volta voando para o lugar, na ordem contrária da queda.
    pecas.slice().reverse().forEach(function (e, i) {
      e.getAnimations().forEach(function (q) { if (q.id === "queda") q.cancel(); });
      e.style.transformOrigin = "";
      e.animate(
        [{ transform: "translateY(70vh) rotate(" + (i % 2 ? 8 : -8) + "deg)", opacity: 0 }, { transform: "none", opacity: 1 }],
        { duration: 750, delay: i * 55, fill: "backwards", easing: "cubic-bezier(.25,1.2,.4,1)" }
      );
    });
    pecas = [];
    if (naTela(cartao)) levar(cartao, deCartao, 0, 700);
    levar(gata, deGata, 90, 1000);
    humor(0);
    furia = false;
    cliques = 0;
    balao.classList.add("quieto");
    setTimeout(function () { if (!furia) { dizer("Tá bom, passou. Miau!"); confete(gata, 26); raiz.classList.remove("desmontando"); } }, 950);
    gata.focus({ preventScroll: true, focusVisible: false });
  }
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") perdoar(); });

  // Quando a contagem termina, cada número dá um pulinho, um atrás do outro.
  var quadro = document.querySelector(".sobre-numeros");
  if (quadro) new IntersectionObserver(function (l, o) {
    if (!l[0].isIntersecting) return;
    o.disconnect();
    Array.prototype.forEach.call(quadro.children, function (n, i) { setTimeout(function () { repetir(n, "pop", 520); }, 1750 + i * 160); });
  }).observe(quadro);
})();
`;
