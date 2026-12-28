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
  todos(".faixa .ornamento").forEach(function (o) { o.classList.add("risca"); });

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
      if (x.target.matches(".numero-ward strong")) contar(x.target);
      else x.target.classList.add("chegou");
      if (x.target.matches(".previa")) setTimeout(function () { x.target.classList.add("itens-on"); }, 700);
      // Terminou: volta ao estilo normal, sem deixar camada extra na página.
      if (x.target.matches(".emergir")) setTimeout(function () { x.target.classList.remove("emergir", "chegou"); }, 2600);
    });
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.05 });
  todos(".emergir, .risca, .numero-ward strong").forEach(function (e) { olho.observe(e); });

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
