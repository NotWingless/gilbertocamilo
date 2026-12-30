{
const { pega, palavras, limpa } = Busca;
const $ = (s, em = document) => em.querySelector(s), $$ = (s, em = document) => [...em.querySelectorAll(s)];
const tela = $('#conteudo'), campo = $('#q'), corpo = document.body, raiz = document.documentElement;
// FORA: onde a biblioteca funciona inteira, para a prévia do Claude (que não toca vídeo) apontar. FIXO: já é o endereço definitivo, pode ser mandado para os outros.
const NOME = 'Biblioteca Gilberto Camilo', FORA = 'https://notwingless.github.io/gilbertocamilo/', FIXO = true;
const CANAL = 'https://www.youtube.com/@gilbertocamilojr', BLOG = 'https://gilbertocamilo.blogspot.com/';
const LOCAL = { P: 'Porto Alegre', G: 'Gramado', V: 'Arena Videira', U: 'Auditório Araújo Vianna' };
const MES = 'janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'.split(' ');
const calma = matchMedia('(prefers-reduced-motion: reduce)'), largo = matchMedia('(min-width: 900px)'), vivao = matchMedia('(min-width: 1080px)'), toque = matchMedia('(hover: none)');
// palavras do dia a dia que levam a um tema
const LEVA = {}; Object.entries({ 0: 'fe', 1: 'graca justica favor justificacao', 2: 'espirito uncao linguas dons pentecostes', 3: 'oracao orar jejum jejuar', 4: 'adoracao adorar louvor louvar presenca', 5: 'prosperidade oferta ofertas dizimo dizimos primicias dinheiro financas dividas trabalho riqueza',
  6: 'palavra palavras confissao declarar', 7: 'cura curar milagre milagres doenca doencas enfermidade', 8: 'identidade', 9: 'familia casamento marido esposa filhos pais mae relacionamento relacionamentos amizade', 10: 'mente emocoes sentimentos ansiedade ansioso depressao tristeza triste medo preocupacao angustia',
  11: 'vitoria batalha diabo', 12: 'igreja missao celula lider lideranca evangelismo', 13: 'cruz ressurreicao pascoa natal ceia sangue', 14: 'carater santidade pecado humildade orgulho', 15: 'sabedoria direcao decisao decisoes proposito', 16: 'promessa promessas restituicao heranca', 17: 'apocalipse arrebatamento fim', 18: 'amor perdao' })
  .forEach(([k, ws]) => ws.split(' ').forEach(w => (LEVA[w] = +k)));
// momentos escolhidos a dedo: mensagem-momento
const DESTAQUES = '302-0 302-1 303-0 304-0 306-1 309-1 309-3 310-0 310-1 311-0 313-2 315-2 315-4 318-1 318-4 320-0 320-2 321-2 324-0 329-1 331-0 337-1 340-2 341-3 342-3 345-2 348-3 348-4 349-2 360-3 364-0 366-0 372-2 373-3 375-4 376-1 378-3 382-2 385-3 390-3'.split(' ').map(x => x.split('-').map(Number));
const SUGERE = ['ansiedade', 'cura', 'casamento', 'medo', 'dívidas', 'perdão', 'filhos', 'esperar em Deus'];
const CUIDADO = /\b(suicid\w*|me matar|morrer|depress\w*|nao aguento|tirar a vida|desesper\w*)\b/;

let acervo = [], por = new Map(), info, textos = [], ultima = null;

// ---------- miudezas ----------
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slug = s => limpa(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const tempo = Player.tempoTxt;
const duracao = s => { const m = Math.max(1, Math.round(s / 60)); return m >= 60 ? Math.floor(m / 60) + 'h' + String(m % 60).padStart(2, '0') : m + ' min'; };
const horas = s => { const h = s / 3600; return h < 10 ? duracao(s) : Math.round(h) + ' horas'; };
const dia = d => { const [a, m, x] = d.split('-'); return +x + ' de ' + MES[m - 1] + ' de ' + a; };
const diaCurto = d => { const [a, m, x] = d.split('-'); return +x + ' ' + MES[m - 1].slice(0, 3) + ' ' + a; };
const lista = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1];
const quantos = (n, um, varios) => n.toLocaleString('pt-BR') + ' ' + (n === 1 ? um : varios);
const youtube = (v, s) => 'https://www.youtube.com/watch?v=' + encodeURIComponent(v) + (s ? '&t=' + s + 's' : '');
const zap = t => 'https://wa.me/?text=' + encodeURIComponent(t);
const fora = 'target="_blank" rel="noopener"';
const ic = (n, c = '') => `<svg class="ic ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const base = () => Player.previa ? FORA : location.origin + location.pathname.replace(/[^/]*$/, '');
const linkDe = (i, s, g) => Player.previa && !FIXO ? youtube(por.get(i).r[g || 0][0], Math.floor(s || 0)) : base() + 'm/' + i + '/' + (FIXO ? '' : 'index.html') + (s ? '?t=' + Math.floor(s) + (g ? '&g=' + g : '') : '');
const total = c => c.r[0][2];
const aberta = c => c.r.findIndex(r => !r[5]);
const corDe = v => Capa.arte(v[0]).cor;
const marcado = (t, formas) => Busca.pedacos(t, formas).map(([p, m]) => m ? `<mark>${esc(p)}</mark>` : esc(p)).join('');
const sorteia = (l, n, s) => { l = [...l]; const o = []; while (o.length < n && l.length) { s = (s * 1103515245 + 12345) & 0x7fffffff; o.push(l.splice(s % l.length, 1)[0]); } return o; };
const hoje = () => { const d = new Date(); return d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate(); };
let tRecado; function recado(t) { const e = $('#recado'); e.textContent = t; e.classList.add('ve'); clearTimeout(tRecado); tRecado = setTimeout(() => e.classList.remove('ve'), 3200); }
const bloco = (k, tag = 'h2') => { const ls = info.blocos[k]; return `<${tag} class="bloco">${ls.map(([t, w, s]) => `<span${/[ÀÁÂÃÉÊÍÓÔÕÚ]/.test(t) ? ' class="ac"' : ''} style="--w:${w};--s:${s}">${esc(t)}</span> `).join('')}</${tag}>`; };

// ---------- o que fica guardado neste aparelho ----------
const G = Object.assign({ p: {}, s: [], w: {}, n: {}, b: [], cfg: {} }, (() => { try { return JSON.parse(localStorage.getItem('gc1')) || {}; } catch { return {}; } })());
const grava = () => { try { localStorage.setItem('gc1', JSON.stringify(G)); } catch {} };
const andamento = c => { const p = G.p[c.i]; return p && p[1] && p[0] / p[1] < .96 && p[0] > 20 ? p : null; };
const vistas = ids => ids.filter(i => G.w[i]).length;
function alternaSalva(i) { const k = G.s.indexOf(i); if (k < 0) G.s.unshift(i); else G.s.splice(k, 1); grava(); return k < 0; }
function alternaVista(i) { if (G.w[i]) delete G.w[i]; else G.w[i] = Date.now(); grava(); return !!G.w[i]; }

// ---------- filas: trilha (c-), série (s-) ou tema (t-) ----------
const trilha = k => info.trilhas.find(t => t[0] === k), serie = k => info.series.find(s => s[0] === k), tema = k => info.temas.findIndex(t => t[0] === k);
function fila(k) {
  if (!k) return null; const [t, n] = [k[0], k.slice(2)];
  if (t === 'c' && trilha(n)) return { k, nome: trilha(n)[1], ids: trilha(n)[5].map(a => a[0]), porque: Object.fromEntries(trilha(n)[5]), href: '#trilha-' + n, tipo: 'Trilha' };
  if (t === 's' && serie(n)) return { k, nome: serie(n)[1], ids: acervo.filter(c => c.e.includes(n)).map(c => c.i), href: '#serie-' + n, tipo: 'Série' };
  if (t === 't' && tema(n) >= 0) return { k, nome: info.temas[tema(n)][1], ids: acervo.filter(c => c.h.includes(tema(n))).map(c => c.i).reverse(), href: '#tema-' + n, tipo: 'Tema' };
  return null;
}
let filaAtual = null;
const filaDe = c => (filaAtual && fila(filaAtual)?.ids.includes(c.i) ? fila(filaAtual) : null) || fila(c.e[0] ? 's-' + c.e[0] : c.h.length ? 't-' + info.temas[c.h[0]][0] : null);

// ---------- peças ----------
function cartaz(c, o = {}) {
  const p = andamento(c), v = G.w[c.i];
  return `<a class="cartaz ${o.classe || ''}" href="#m-${c.i}" data-toca${o.fila ? ` data-fila="${o.fila}"` : ''} aria-label="${esc(c.t)}, ${dia(c.d)}, ${duracao(total(c))}${v ? ', já assistida' : ''}">${Capa.html(c.v)}<span class="leg"><span>${o.leg ? esc(o.leg(c)) : diaCurto(c.d)}</span><span>${v ? ic('certo') : ''}${duracao(total(c))}</span></span>${p ? `<span class="anda" style="--f:${(p[0] / p[1]).toFixed(3)}"></span>` : ''}</a>`;
}
// fileira que corre para o lado, com setas
const correr = (html, nome, classe = '') => `<div class="corre ${classe}"><button type="button" class="seta" data-anda="-1" aria-label="Voltar em ${esc(nome)}" disabled>${ic('esq')}</button><div class="faixa-corre" tabindex="0" role="group" aria-label="${esc(nome)}">${html}</div><button type="button" class="seta" data-anda="1" aria-label="Avançar em ${esc(nome)}">${ic('dir')}</button></div>`;
const etiquetas = c => c.h.map(t => `<a class="et" href="#tema-${info.temas[t][0]}">${esc(info.temas[t][1])}</a>`).join('');
const fichaTxt = c => `<span>${dia(c.d)}</span><span>${lista([...new Set(c.r.map(r => LOCAL[r[1]]))])}</span><span>${duracao(total(c))}</span>`;
const linha = (c, o = {}) => `<li class="aula${o.n ? '' : ' sem-num'}${G.w[c.i] ? ' vista' : ''}${o.atual ? ' atual' : ''}"><a href="#m-${c.i}" data-toca${o.fila ? ` data-fila="${o.fila}"` : ''}${o.atual ? ' aria-current="true"' : ''}>${o.n ? `<span class="num">${G.w[c.i] ? ic('certo') : o.n}</span>` : ''}${Capa.html(c.v)}<span class="aula-txt"><b>${esc(c.t)}</b><span>${esc(o.pq || (o.resumo ? c.s : diaCurto(c.d)))}</span></span><span class="aula-dur">${duracao(total(c))}</span></a></li>`;
function momento([c, j], o = {}) {
  const [s, t] = c.m[j];
  return `<li class="momento" data-momento="${c.i}-${j}" style="${Capa.estilo(c.v[0], c.v[1])}"><a href="#m-${c.i}-0-${s}" data-toca aria-label="Tocar: ${esc(t)}, aos ${tempo(s)} de ${esc(c.t)}"><span class="momento-foto" aria-hidden="true"></span><blockquote></blockquote><h3>${esc(t)}</h3><p>${esc(c.t)}</p><span class="momento-toca">${ic('toca')}${tempo(s)}</span></a></li>`;
}
async function falas(em = tela) {
  const l = $$('[data-momento]:not([data-pronto])', em), anos = new Set(l.map(e => por.get(+e.dataset.momento.split('-')[0]).d.slice(0, 4)));
  for (const a of anos) {
    let m; try { m = new Map((await pega('mo' + a)).map(x => [x[0] + '-' + x[1], x[2]])); } catch { continue; }
    for (const e of l) { const x = m.get(e.dataset.momento); if (x) { const q = $('blockquote', e); if (q) q.textContent = x; e.dataset.pronto = 1; } }
  }
}

// ==================== INÍCIO ====================
let parede = null, vigias = [];
function inicio() {
  const novo = acervo[acervo.length - 1], seg = acervo.reduce((n, c) => n + c.r.reduce((a, r) => a + r[2], 0), 0);
  const anda = Object.entries(G.p).map(([i, p]) => [por.get(+i), p]).filter(([c]) => c && andamento(c)).sort((a, b) => b[1][2] - a[1][2]).slice(0, 12).map(x => x[0]);
  const conta = info.temas.map((_, k) => { const l = acervo.filter(c => c.h.includes(k)); return [l.length, l.reduce((n, c) => n + total(c), 0)]; });
  const asas = fila('s-asas'), moms = sorteia(DESTAQUES.map(([i, j]) => [por.get(i), j]).filter(([c, j]) => c?.m[j]), 12, hoje());
  const soEscrito = textos.filter(t => !t.m).length;
  tela.innerHTML = `
  <section class="abre" aria-label="Abertura">
    <canvas id="parede" aria-hidden="true"></canvas><div class="abre-sombra" aria-hidden="true"></div>
    <div class="abre-txt">
      <div class="abre-pilha"><div class="abre-frase">${bloco('h1', 'h1')}
      <p class="abre-p">São ${Math.round(seg / 3600)} horas de mensagens do Pr. Gilberto Camilo, com as falas transcritas. Escreva um assunto e veja onde ele falou disso.</p></div><div class="abre-achou" id="achou" aria-live="polite"></div></div>
      <form class="campo" id="campo" role="search"><input type="search" id="q1" autocomplete="off" enterkeyhint="search" aria-label="Escreva um assunto, uma frase ou um texto bíblico" placeholder="Um assunto ou uma frase"><button type="submit" aria-label="Procurar">${ic('busca')}</button></form>
      <div class="sugere" id="sugere">${SUGERE.map(s => `<button type="button" data-diz="${esc(s)}">${esc(s)}</button>`).join('')}</div>
      <p class="acoes abre-acoes" id="abre-acoes"><a class="bt cheio" href="#m-${novo.i}" data-toca>${ic('toca')}Assistir à mais recente</a><a class="bt" href="#trilhas">Escolher uma trilha</a></p>
    </div>
    <p class="abre-nome" id="abre-nome" aria-hidden="true"></p>
  </section>
  ${anda.length ? `<section class="sec" aria-labelledby="h-anda"><h2 id="h-anda" class="h2">Continue de onde parou</h2>${correr(anda.map(c => cartaz(c, { leg: c => 'Parou em ' + tempo(G.p[c.i][0]) })).join(''), 'mensagens em andamento', 'cartazes')}</section>` : ''}
  <section class="cartaz-dia" style="${Capa.estilo(novo.v[0], novo.v[1])}">
    <div class="cd-foto" aria-hidden="true" style="background-image:url(arte/l/${novo.v[0]}.webp)"></div>
    <div class="cd-txt">
      <h2 class="letreiro" aria-label="${esc(novo.t)}">${letras(novo.v[3])}</h2>
      <p class="ficha">${fichaTxt(novo)}</p>
      <p class="cd-res">${esc(novo.s)}</p>
      <p class="acoes"><a class="bt cheio" href="#m-${novo.i}" data-toca>${ic('toca')}Assistir</a>${btSalva(novo.i)}</p>
    </div>
    ${novo.m.length ? `<ol class="cd-moms" aria-label="Melhores momentos">${novo.m.map(([s, t]) => `<li><a href="#m-${novo.i}-0-${s}" data-toca><span>${tempo(s)}</span>${esc(t)}</a></li>`).join('')}</ol>` : ''}
  </section>
  <section class="sec vive" aria-label="Trilhas">${bloco('vivendo')}<p class="sub">Dez trilhas de seis mensagens, em ordem, para o momento em que você está.</p>${vive()}</section>
  <section class="sec" aria-label="Temas"><div class="cab">${bloco('temas')}<a class="mais-link" href="#temas">Ver os 19 temas</a></div>
    ${correr(info.temas.map((t, k) => [t, k]).sort((a, b) => conta[b[1]][0] - conta[a[1]][0]).map(([t, k]) => `<a class="cartaz grande" href="#tema-${t[0]}" aria-label="${esc(t[1])}, ${conta[k][0]} mensagens">${Capa.html(t[3])}<span class="leg"><span>${quantos(conta[k][0], 'mensagem', 'mensagens')}</span><span>${horas(conta[k][1])}</span></span></a>`).join(''), 'temas', 'cartazes grandes')}</section>
  <section class="asas" style="${Capa.estilo('aguia', 0)}" aria-label="Série em destaque"><div class="asas-foto" aria-hidden="true" style="background-image:url(arte/l/aguia.webp)"></div>
    <div class="asas-txt">${bloco('asas')}<p class="sub">Uma mensagem por dia no Salmo 91, gravadas em abril de 2020. Os dias que você assistir ficam marcados.</p>
    <ol class="dias">${asas.ids.map((i, k) => `<li><a href="#m-${i}" data-toca data-fila="s-asas" class="${G.w[i] ? 'vista' : ''}" aria-label="Dia ${k + 1}: ${esc(por.get(i).t.replace(/^.*?: /, ''))}${G.w[i] ? ', assistido' : ''}" title="${esc(por.get(i).t.replace(/^.*?: /, ''))}">${k + 1}</a></li>`).join('')}</ol>
    <p class="acoes"><a class="bt cheio" href="#serie-asas">Ver os 21 dias</a><span class="conta">${vistas(asas.ids) ? vistas(asas.ids) + ' de 21 assistidos' : horas(asas.ids.reduce((n, i) => n + total(por.get(i)), 0)) + ' no total'}</span></p></div></section>
  <section class="sec" aria-label="Séries"><div class="cab">${bloco('series')}<a class="mais-link" href="#series">Ver as ${info.series.length} séries</a></div>
    ${correr(info.series.filter(s => s[0] !== 'asas').map(cartazSerie).join(''), 'séries', 'cartazes')}</section>
  <section class="fala" id="fala" aria-label="Transcrição que acompanha o vídeo"><div class="fala-txt">${bloco('fala')}<p class="sub">Toque em qualquer frase e o vídeo pula para aquele segundo. Dá para procurar dentro da mensagem, anotar no minuto e mandar o trecho no WhatsApp.</p><p class="acoes"><a class="bt" id="fala-ver" href="#m-${novo.i}" data-toca>${ic('toca')}Assistir deste ponto</a></p></div><div class="fala-corre" id="fala-corre" aria-hidden="true"></div></section>
  <section class="sec" aria-label="Melhores momentos"><div class="cab">${bloco('momentos')}<a class="mais-link" href="#momentos">Ver todos</a></div>${correr(moms.map(m => momento(m)).join(''), 'melhores momentos', 'moms')}</section>
  <section class="sec duas" aria-label="Textos do pastor"><div>${bloco('textos')}<p class="sub">O pastor também escreve o que prega. O texto dele abre dentro de cada mensagem, direto do blog, e ${soEscrito} textos existem só por escrito.</p><p class="acoes"><a class="bt" href="#textos">Ver os ${textos.length} textos</a></p></div>
    <ol class="escritos">${textos.filter(t => t.k !== 1).slice(0, 7).map(itemTexto).join('')}</ol></section>
  <section class="sec duas" aria-label="Perguntas">${bloco('faq')}<div class="faq">${faq(seg)}</div></section>`;
  ligaParede(); demoFala(novo); falas();
  const ob = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { fotoVive(); ob.disconnect(); } }, { rootMargin: '400px' }); ob.observe($('.vive')); vigias.push(() => ob.disconnect());
}
const letras = ls => ls.map(([t, w, s]) => `<span${/[ÀÁÂÃÉÊÍÓÔÕÚ]/.test(t) ? ' class="ac"' : ''} style="--w:${w};--s:${s}">${esc(t)}</span>`).join('');
const btSalva = (i, txt = true) => { const s = G.s.includes(i); return `<button type="button" class="bt" data-salva="${i}" aria-pressed="${s}">${ic(s ? 'lista-cheia' : 'lista')}${txt ? `<span>${s ? 'Na sua lista' : 'Salvar na lista'}</span>` : ''}</button>`; };
const cartazSerie = s => { const l = acervo.filter(c => c.e.includes(s[0])), v = vistas(l.map(c => c.i)); return `<a class="cartaz" href="#serie-${s[0]}" aria-label="${esc(s[1])}, ${l.length} mensagens">${Capa.html(s[4])}<span class="leg"><span>${quantos(l.length, 'mensagem', 'mensagens')}</span><span>${v ? v + ' vistas' : horas(l.reduce((n, c) => n + total(c), 0))}</span></span></a>`; };
const cartazTrilha = t => { const ids = t[5].map(a => a[0]), v = vistas(ids); return `<a class="cartaz grande" href="#trilha-${t[0]}" aria-label="${esc(t[1])}, ${ids.length} mensagens">${Capa.html(t[4])}<span class="leg"><span>${esc(t[2])}</span><span>${v ? v + ' de ' + ids.length : horas(ids.reduce((n, i) => n + total(por.get(i)), 0))}</span></span></a>`; };
const itemTexto = t => `<li><a href="${t.m ? '#m-' + t.m + '-texto' : '#x-' + textos.indexOf(t)}"><span class="num">${t.n ? String(t.n).padStart(4, '0') : ''}</span><b>${esc(t.t)}</b><span>${diaCurto(t.d)}</span></a></li>`;
// lista de frases na primeira pessoa; a trilha aberta mostra as aulas ao lado
function vive(aberta = 0) {
  return `<ul class="vive-lista">${info.trilhas.map((t, k) => { const ids = t[5].map(a => a[0]); return `<li class="${k === aberta ? 'aberta' : ''}" style="--cor:${corDe(t[4])}"><h3><button type="button" data-vive="${k}" aria-expanded="${k === aberta}" aria-controls="vive-${k}">${esc(t[1])}</button></h3>
    <div class="vive-foto" data-foto="${t[4][0]}" aria-hidden="true"></div>
    <div class="vive-painel" id="vive-${k}"><p class="vive-desc">${esc(t[3])}</p><ol class="aulas">${t[5].map(([i, p], n) => linha(por.get(i), { n: n + 1, pq: p, fila: 'c-' + t[0] })).join('')}</ol>${t[6] ? `<p class="cuida">${esc(t[6])}</p>` : ''}<p class="acoes"><a class="bt cheio" href="#m-${ids.find(i => !G.w[i]) || ids[0]}" data-toca data-fila="c-${t[0]}">${ic('toca')}${vistas(ids) ? 'Continuar' : 'Começar'}</a><span class="conta">${vistas(ids) ? vistas(ids) + ' de ' + ids.length + ' assistidas' : horas(ids.reduce((n, i) => n + total(por.get(i)), 0)) + ' no total'}</span></p></div></li>`; }).join('')}</ul>`;
}
const faq = seg => [
  ['Preciso pagar ou criar conta?', 'Não. É só abrir e assistir.'],
  ['De onde vêm os vídeos?', `Do canal do pastor no YouTube. Eles tocam aqui dentro, no player do próprio YouTube, por isso o nome do YouTube aparece no canto do vídeo. Alguns vídeos de 2020 e 2021 estão fechados para tocar fora de lá e abrem no canal.`],
  ['Quem escreveu os resumos?', `Uma inteligência artificial, a partir da transcrição automática do YouTube ou do texto do pastor. Os temas, as trilhas e os títulos dos momentos também. Pode haver erro: o que vale é o que está no vídeo.`],
  ['Como acho uma frase que ouvi?', `Escreva a frase na busca. São ${quantos(info.rec.length, 'gravação transcrita', 'gravações transcritas')}. Com aspas, a busca procura a frase exata.`],
  ['O que eu salvo e anoto fica onde?', 'Só neste aparelho. Se você limpar os dados do navegador ou trocar de celular, a lista e as anotações não vão junto.'],
  ['Funciona no celular?', 'Sim. O vídeo fica preso no alto da tela enquanto você lê a transcrição, o texto do pastor ou as suas anotações.'],
].map(([p, r]) => `<details><summary>${p}${ic('mais')}</summary><p>${r}</p></details>`).join('') + `<p class="acoes"><a class="bt" href="#sobre">Como a biblioteca foi feita</a></p>`;

function ligaParede() {
  const cv = $('#parede'), sec = $('.abre'), nome = $('#abre-nome'); if (!cv) return;
  const semParede = () => { sec.classList.add('parada'); };
  const larga = innerWidth >= 900 && !navigator.connection?.saveData;
  try {
    parede = window.Parede && Parede(cv, { total: acervo.length, calma: calma.matches, avif: !Player.previa, leve: 'arte/parede-p', nitido: larga || devicePixelRatio > 2 && innerWidth > 500 ? 'arte/parede-g' : null, cores: acervo.map(c => corDe(c.v)), falhou: semParede,
      aponta: i => { nome.textContent = i < 0 ? '' : acervo[i].t; sec.classList.toggle('mira', i >= 0); } });
  } catch (e) { console.warn(e); parede = null; }
  if (!parede) semParede();
  else {
    const lig = new IntersectionObserver(([e]) => e.isIntersecting ? parede?.liga() : parede?.desliga()); lig.observe(cv);
    const ro = new ResizeObserver(() => parede?.mede()); ro.observe(cv);
    const mexe = e => { if (e.pointerType !== 'mouse') return; const r = cv.getBoundingClientRect(); parede?.ponteiro(e.clientX - r.left, e.clientY - r.top); nome.style.transform = `translate(${Math.min(e.clientX - r.left + 18, r.width - 300)}px, ${e.clientY - r.top + 20}px)`; };
    const sai = () => parede?.ponteiro(null); let aperto = 0;
    sec.addEventListener('pointermove', mexe); sec.addEventListener('pointerleave', sai);
    sec.addEventListener('click', e => { if (e.target.closest('.abre-txt')) return; const r = cv.getBoundingClientRect(), i = parede?.clicada(e.clientX - r.left, e.clientY - r.top); if (i >= 0) vai('m-' + acervo[i].i, { toca: true, de: cv }); });
    vigias.push(() => { lig.disconnect(); ro.disconnect(); parede?.desliga(); parede = null; });
  }
  // escrever acende a parede
  const q = $('#q1'), achou = $('#achou'), acoes = $('#abre-acoes'), acoesIni = acoes.innerHTML; let espera, vez = 0;
  const procura = async () => {
    const t = q.value.trim(), minha = ++vez;
    for (const b of $$('#sugere button')) b.setAttribute('aria-pressed', b.dataset.diz === t);
    if (t.length < 2) { parede?.acende(null); achou.innerHTML = ''; acoes.innerHTML = acoesIni; sec.classList.remove('procurando'); return; }
    let r; try { r = await acha(t); } catch { achou.innerHTML = '<p>A busca não carregou. Verifique a internet e tente de novo.</p>'; return; }
    if (minha !== vez || !achou.isConnected) return;
    sec.classList.add('procurando'); acoes.innerHTML = r.l.length ? `<a class="bt cheio" href="#busca-${encodeURIComponent(t)}">Ver onde ele falou</a>` : acoesIni;
    const ix = new Map(acervo.map((c, i) => [c.i, i]));
    parede?.acende(new Map(r.l.map(x => [ix.get(x.m), .45 + .55 * Math.min(1, (x.achados.length + (x.nota > 8 ? 3 : 0)) / 6)])));
    achou.innerHTML = r.l.length ? `<p><b>${quantos(r.l.length, 'mensagem', 'mensagens')}</b> ${r.l.length === 1 ? 'fala' : 'falam'} de “${esc(t)}”</p><ul>${r.l.slice(0, 3).map(x => { const c = por.get(x.m); return `<li><a href="#m-${c.i}" data-toca>${Capa.html(c.v)}<span class="ach-txt"><b>${esc(c.t)}</b><span>${x.achados.length ? quantos(x.achados.length, 'trecho falado', 'trechos falados') : diaCurto(c.d)}</span></span></a></li>`; }).join('')}</ul>`
      : `<p>${r.vazia ? 'Essas palavras são comuns demais. Acrescente uma mais específica.' : `Nada com “${esc(t)}”. Tente outra palavra.`}</p>`;
  };
  q.addEventListener('input', () => { clearTimeout(espera); espera = setTimeout(procura, 260); });
  $('#campo').addEventListener('submit', e => { e.preventDefault(); if (q.value.trim()) vai('busca-' + encodeURIComponent(q.value.trim())); });
  $('#sugere').addEventListener('click', e => { const b = e.target.closest('[data-diz]'); if (!b) return; const mesma = q.value === b.dataset.diz; q.value = mesma ? '' : b.dataset.diz; procura(); });
}
// a foto da trilha só é buscada quando ela é aberta
function fotoVive() { const f = $('.vive-lista > .aberta .vive-foto'); if (f && !f.style.backgroundImage) { f.style.backgroundImage = `url(arte/l/${f.dataset.foto}.webp)`; f.style.backgroundPosition = `50% ${Capa.arte(f.dataset.foto).l}%`; } }
// a transcrição corre em tempo real, como na mensagem
async function demoFala(c) {
  const caixa = $('#fala-corre'); if (!caixa) return;
  const m = [...acervo].reverse().find(x => x.k >= 0 && x.m.length > 2 && !x.r[0][5]), alvo = m.m[1][0];
  $('#fala-ver').href = `#m-${m.i}-0-${alvo}`;
  let ls; try { ls = (await pega('t' + m.k)).find(t => t.i === m.i).r.find(r => r.v === m.r[0][0]).l.filter(l => l[1]); } catch { return; }
  if (!caixa.isConnected) return;
  const k0 = Math.max(0, ls.findIndex(l => l[0] >= alvo - 1)), pt = ls.slice(k0, k0 + 26);
  caixa.innerHTML = `<div class="fala-rolo">${pt.map(l => `<p><span>${tempo(l[0])}</span>${esc(l[1])}</p>`).join('')}</div>`;
  const rolo = caixa.firstChild, ps = [...rolo.children]; let ini = 0, k = -1, q = 0, ve = false;
  const passo = () => { q = 0; if (!ve) return; const s = pt[0][0] + (performance.now() - ini) / 1000; let n = pt.findIndex(l => l[0] > s) - 1; if (n < -1) n = pt.length - 1; if (s > pt[pt.length - 1][0] + 4) { ini = performance.now(); n = 0; } n = Math.max(0, n);
    if (n !== k) { k = n; ps.forEach((p, i) => { p.classList.toggle('ja', i < k); p.classList.toggle('agora', i === k); }); const p = ps[k]; rolo.style.transform = `translateY(${caixa.clientHeight * .36 - p.offsetTop - p.offsetHeight / 2}px)`; $('#fala-ver')?.setAttribute('href', `#m-${m.i}-0-${pt[k][0]}`); }
    q = setTimeout(passo, 200); };
  const ob = new IntersectionObserver(([e]) => { ve = e.isIntersecting; if (ve && !q) { if (!ini) ini = performance.now(); else ini = performance.now() - (pt[Math.max(0, k)][0] - pt[0][0]) * 1000; if (calma.matches) { ve = false; k = 3; ps[3].classList.add('agora'); } else passo(); } }, { threshold: .2 }); ob.observe(caixa);
  vigias.push(() => { ob.disconnect(); ve = false; clearTimeout(q); });
}

// ==================== LISTAGENS ====================
const cabeca = (titulo, sub, v, extra = '') => `<header class="cab-pag${v ? ' com-foto' : ''}" ${v ? `style="${Capa.estilo(v[0], v[1])}"` : ''}>${v ? `<div class="cab-foto" aria-hidden="true" style="background-image:url(arte/l/${v[0]}.webp)"></div>` : ''}<div class="cab-txt"><h1>${esc(titulo)}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}${extra}</div></header>`;
function trilhasTela() { tela.innerHTML = cabeca('Trilhas', 'Seis mensagens em ordem para cada momento da vida. Escolhidas a partir dos resumos.') + `<section class="sec sem-topo"><div class="grade grandes">${info.trilhas.map(cartazTrilha).join('')}</div></section>`; }
function seriesTela() { tela.innerHTML = cabeca('Séries', 'Mensagens que ele pregou em sequência e as datas que voltam todo ano.') + `<section class="sec sem-topo"><div class="grade">${info.series.map(cartazSerie).join('')}</div></section>`; }
function temasTela() {
  tela.innerHTML = cabeca('Temas', 'Cada mensagem pode estar em até três temas.') + `<section class="sec sem-topo"><div class="grade grandes">${info.temas.map((t, k) => { const l = acervo.filter(c => c.h.includes(k)); return [l.length, `<a class="cartaz grande" href="#tema-${t[0]}" aria-label="${esc(t[1])}, ${l.length} mensagens">${Capa.html(t[3])}<span class="leg"><span>${quantos(l.length, 'mensagem', 'mensagens')}</span><span>${horas(l.reduce((n, c) => n + total(c), 0))}</span></span></a>`]; }).sort((a, b) => b[0] - a[0]).map(x => x[1]).join('')}</div></section>`;
}
function cursoTela(f, v, desc, aviso) { // trilha ou série, com aulas numeradas
  const cs = f.ids.map(i => por.get(i)), feitas = vistas(f.ids), prox = cs.find(c => !G.w[c.i]) || cs[0];
  tela.innerHTML = cabeca(f.nome, esc(desc), v, `<p class="ficha"><span>${quantos(cs.length, 'mensagem', 'mensagens')}</span><span>${horas(cs.reduce((n, c) => n + total(c), 0))}</span>${feitas ? `<span>${feitas} assistidas</span>` : ''}</p><p class="acoes"><a class="bt cheio" href="#m-${prox.i}" data-toca data-fila="${f.k}">${ic('toca')}${feitas && feitas < cs.length ? 'Continuar' : 'Começar'}</a></p>${feitas ? `<div class="medidor" role="img" aria-label="${feitas} de ${cs.length} assistidas"><i style="--f:${feitas / cs.length}"></i></div>` : ''}`)
    + `<section class="sec sem-topo"><ol class="aulas largas">${cs.map((c, n) => linha(c, { n: n + 1, fila: f.k, pq: f.porque ? f.porque[c.i] : '', resumo: true })).join('')}</ol>${aviso ? `<p class="cuida">${esc(aviso)}</p>` : ''}</section>`;
}
function temaTela(k) {
  const t = info.temas[k], l = acervo.filter(c => c.h.includes(k)).reverse(), bons = l.filter(c => c.h[0] === k && c.r[0][3] === 2), moms = sorteia((bons.length > 3 ? bons : l.filter(c => c.m.length)).flatMap(c => c.m.map((_, j) => [c, j])), 10, hoje() + k);
  tela.innerHTML = cabeca(t[1], esc(t[2]), t[3], `<p class="ficha"><span>${quantos(l.length, 'mensagem', 'mensagens')}</span><span>${horas(l.reduce((n, c) => n + total(c), 0))}</span></p><p class="acoes"><a class="bt cheio" href="#m-${l[0].i}" data-toca data-fila="t-${t[0]}">${ic('toca')}Assistir à mais recente</a></p>`)
    + (moms.length ? `<section class="sec sem-topo"><h2 class="h2">Momentos sobre este tema</h2>${correr(moms.map(m => momento(m)).join(''), 'momentos do tema', 'moms')}</section>` : '') + `<section class="sec"><h2 class="h2">Todas as mensagens</h2><div class="grade">${l.map(c => cartaz(c, { fila: 't-' + t[0] })).join('')}</div></section>`;
  falas();
}

// ---------- catálogo ----------
let filtro = {}, mostra = 48;
function acervoTela(pre, titulo, sub, volta) {
  filtro = volta?.filtro || { tema: '', ano: '', livro: '', cap: 0, local: '', ordem: 'novas', vistas: '', ...pre }; mostra = volta?.mostra || 48;
  const op = (l, v) => l.map(([a, b]) => `<option value="${esc(a)}"${String(a) === String(v) ? ' selected' : ''}>${esc(b)}</option>`).join('');
  const anos = [...new Set(acervo.map(c => c.d.slice(0, 4)))].reverse();
  tela.innerHTML = cabeca(titulo, sub) + `<form class="filtros" id="filtros">
  <label>Tema<select id="f-tema">${op([['', 'Todos'], ...info.temas.map((t, k) => [k, t[1]])], filtro.tema)}</select></label>
  <label>Ordem<select id="f-ordem">${op([['novas', 'Mais novas'], ['antigas', 'Mais antigas'], ['longas', 'Mais longas'], ['curtas', 'Mais curtas']], filtro.ordem)}</select></label>
  <label>Ano<select id="f-ano">${op([['', 'Todos'], ...anos.map(a => [a, a])], filtro.ano)}</select></label>
  <label>Livro da Bíblia<select id="f-livro">${op([['', 'Todos'], ...info.livros.map((b, k) => [k, b])], filtro.livro)}</select></label>
  <label>Lugar<select id="f-local">${op([['', 'Todos'], ...Object.entries(LOCAL)], filtro.local)}</select></label>
  <label>Mostrar<select id="f-vistas">${op([['', 'Todas'], ['nao', 'Ainda não assistidas'], ['curta', 'Até 40 minutos'], ['texto', 'Com texto do pastor']], filtro.vistas)}</select></label>
  <button type="button" class="bt mais-filtros" aria-expanded="false">Mais filtros</button></form>
  <section class="sec sem-topo"><p class="conta" id="conta" role="status"></p><div class="grade" id="grade"></div><p class="acoes meio"><button type="button" class="bt" id="mais">Mostrar mais</button></p></section>`;
  $('#filtros').addEventListener('change', e => { filtro[e.target.id.slice(2)] = e.target.value; if (e.target.id === 'f-livro') filtro.cap = 0; mostra = 48; preenche(); });
  $('#mais').addEventListener('click', () => { mostra += 48; preenche(); });
  $('.mais-filtros').addEventListener('click', e => { const on = $('#filtros').classList.toggle('abertos'); e.target.textContent = on ? 'Menos filtros' : 'Mais filtros'; e.target.setAttribute('aria-expanded', on); });
  if (filtro.ano || filtro.livro !== '' || filtro.local || filtro.vistas) $('#filtros').classList.add('abertos');
  preenche();
}
const citaLivro = (c, k, cap) => c.b.some(b => b[0] === k && (!cap || b[1] === cap)) || (c.x || []).some(([t]) => textos[t]?.r.some(r => r[0] === k && (!cap || r[1] === cap)));
function preenche() {
  const f = filtro, l = acervo.filter(c => (f.tema === '' || c.h.includes(+f.tema)) && (!f.ano || c.d.startsWith(f.ano)) && (f.livro === '' || citaLivro(c, +f.livro, f.cap)) && (!f.local || c.r.some(r => r[1] === f.local)) &&
    (f.vistas !== 'nao' || !G.w[c.i]) && (f.vistas !== 'curta' || total(c) <= 2430) && (f.vistas !== 'texto' || c.x));
  if (f.ordem === 'novas') l.reverse(); if (f.ordem === 'longas') l.sort((a, b) => total(b) - total(a)); if (f.ordem === 'curtas') l.sort((a, b) => total(a) - total(b));
  $('#conta').textContent = l.length ? quantos(l.length, 'mensagem', 'mensagens') : 'Nenhuma mensagem com essa combinação. Mude um dos filtros.';
  $('#grade').innerHTML = l.slice(0, mostra).map(c => cartaz(c)).join(''); $('#mais').parentNode.hidden = l.length <= mostra; estado = { filtro, mostra };
}
function momentosTela(volta) {
  let t = volta?.t ?? '', n = volta?.n || 24, l = [];
  tela.innerHTML = cabeca('Melhores momentos', 'Os pontos altos de cada mensagem. Toque e o vídeo começa no minuto certo.') + `<form class="filtros"><label>Tema<select id="f-tema"><option value="">Todos</option>${info.temas.map((x, k) => `<option value="${k}"${String(k) === String(t) ? ' selected' : ''}>${esc(x[1])}</option>`).join('')}</select></label></form><section class="sec sem-topo"><ul class="moms grade-moms" id="grade"></ul><p class="acoes meio"><button type="button" class="bt" id="mais">Mostrar mais</button></p></section>`;
  const pinta = () => { const cs = acervo.filter(c => t === '' || c.h.includes(+t)).reverse(); l = [2, 0, 3, 1, 4, 5, 6].flatMap(j => cs.filter(c => c.m[j]).map(c => [c, j])); $('#grade').innerHTML = l.slice(0, n).map(m => momento(m)).join(''); $('#mais').parentNode.hidden = l.length <= n; estado = { t, n }; falas(); };
  $('#f-tema').addEventListener('change', e => { t = e.target.value; n = 24; pinta(); }); $('#mais').addEventListener('click', () => { n += 24; pinta(); }); pinta();
}
function textosTela(volta) {
  let so = volta?.so || false;
  tela.innerHTML = cabeca('Textos do pastor', `As mensagens que ele escreveu no blog. Cada texto abre aqui, direto de lá.`) + `<form class="filtros"><label class="marca-caixa"><input type="checkbox" id="so"${so ? ' checked' : ''}> Só os que não têm vídeo</label></form><section class="sec sem-topo"><ol class="escritos largas" id="grade"></ol></section>`;
  const pinta = () => { $('#grade').innerHTML = textos.filter(t => t.k !== 1 && (!so || !t.m)).map(t => `<li><a href="${t.m ? '#m-' + t.m + '-texto' : '#x-' + textos.indexOf(t)}"><span class="num">${t.n ? String(t.n).padStart(4, '0') : ''}</span><b>${esc(t.t)}</b>${t.s ? `<span class="es-res">${esc(t.s)}</span>` : ''}<span>${dia(t.d)}${t.m ? '' : ', só por escrito'}</span></a></li>`).join(''); estado = { so }; };
  $('#so').addEventListener('change', e => { so = e.target.checked; pinta(); }); pinta();
}
function listaTela() {
  const anda = Object.entries(G.p).map(([i, p]) => [por.get(+i), p]).filter(([c]) => c && andamento(c)).sort((a, b) => b[1][2] - a[1][2]).map(x => x[0]);
  const salvas = G.s.map(i => por.get(i)).filter(Boolean), vist = Object.entries(G.w).sort((a, b) => b[1] - a[1]).map(([i]) => por.get(+i)).filter(Boolean), notas = Object.entries(G.n).filter(([i, l]) => l.length && por.get(+i));
  const nada = !anda.length && !salvas.length && !vist.length && !notas.length;
  tela.innerHTML = cabeca('Minha lista', 'Fica guardada só neste aparelho.') + (nada ? `<section class="sec sem-topo"><p class="vazio">Aqui aparecem as mensagens que você salvar, começar ou anotar.</p><p class="acoes"><a class="bt cheio" href="#trilhas">Escolher uma trilha</a><a class="bt" href="#acervo">Abrir o catálogo</a></p></section>` : '')
    + (anda.length ? `<section class="sec sem-topo"><h2 class="h2">Em andamento</h2><div class="grade">${anda.map(c => cartaz(c, { leg: c => 'Parou em ' + tempo(G.p[c.i][0]) })).join('')}</div></section>` : '')
    + (salvas.length ? `<section class="sec sem-topo"><h2 class="h2">Salvas</h2><div class="grade">${salvas.map(c => cartaz(c)).join('')}</div></section>` : '')
    + (notas.length ? `<section class="sec sem-topo"><h2 class="h2">Anotações</h2><ul class="notas-todas">${notas.map(([i, l]) => `<li><h3><a href="#m-${i}-notas">${esc(por.get(+i).t)}</a></h3>${l.map(n => `<p><a href="#m-${i}-0-${n[0]}" data-toca>${tempo(n[0])}</a>${esc(n[1])}</p>`).join('')}</li>`).join('')}</ul></section>` : '')
    + (vist.length ? `<section class="sec sem-topo"><h2 class="h2">Assistidas</h2><div class="grade">${vist.map(c => cartaz(c)).join('')}</div></section>` : '');
}
function sobreTela() {
  const semTexto = acervo.filter(c => c.k < 0).length;
  tela.innerHTML = cabeca('Sobre a biblioteca', '') + `<section class="sec sem-topo leitura"><p>Esta biblioteca reúne as mensagens que o Pr. Gilberto Camilo pregou e que estão no canal dele no YouTube, de 7 de agosto de 2018 até ${dia(acervo[acervo.length - 1].d)}: ${quantos(acervo.length, 'mensagem', 'mensagens')} em ${quantos(acervo.reduce((n, c) => n + c.r.length, 0), 'gravação', 'gravações')}. Mensagens de outros pregadores, cultos só de louvor e avisos ficaram de fora.</p>
  <h2>A transcrição</h2><p>É a transcrição automática do YouTube. Ela erra nomes, versículos e palavras parecidas, e as mais antigas não têm pontuação. Os momentos de louvor foram retirados. Onde aparece […], havia um dado de pagamento, um contato ou uma palavra que o computador inventou. ${quantos(semTexto, 'mensagem não tem', 'mensagens não têm')} transcrição.</p>
  <h2>Resumos, temas, trilhas e momentos</h2><p>Foram escritos por inteligência artificial a partir da transcrição ou do texto do blog. Ajudam a escolher o que ouvir e podem conter erros. Para citar o pastor, confira sempre no vídeo.</p>
  <h2>Os textos do pastor</h2><p>Vêm do blog dele e são lidos de lá na hora em que você abre. Se ele corrigir ou apagar um texto, muda aqui também. A ligação entre texto e vídeo foi feita pelo título, pela data e pelas palavras em comum.</p>
  <h2>Os vídeos</h2><p>Tocam no player oficial do YouTube. Os vídeos marcados pelo canal para não tocar em outros sites abrem no YouTube.</p>
  <h2>As capas</h2><p>As imagens foram criadas por computador para esta biblioteca. Não são fotos de cultos.</p>
  <h2>Atalhos no computador</h2><p>Espaço toca e pausa. As setas voltam e avançam cinco segundos, J e L dez. M tira o som, C liga a legenda, F abre a tela cheia, T liga o modo cinema e a barra (/) leva para a busca.</p>
  <h2>Privacidade</h2><p>Não há cadastro nem contagem de visitas. A sua lista, o ponto em que você parou e as anotações ficam só no seu aparelho. Ao tocar um vídeo ou abrir um texto, valem as regras do YouTube e do Blogger, que são do Google.</p>
  <p class="acoes"><a class="bt" href="${CANAL}" ${fora}>Canal no YouTube</a><a class="bt" href="${BLOG}" ${fora}>Blog do pastor</a></p></section>`;
}

// ==================== BUSCA ====================
const ABREV = { gn: 0, ex: 1, lv: 2, nm: 3, dt: 4, js: 5, jz: 6, rt: 7, '1sm': 8, '2sm': 9, '1rs': 10, '2rs': 11, '1cr': 12, '2cr': 13, ed: 14, ne: 15, et: 16, sl: 18, pv: 19, ec: 20, ct: 21, is: 22, jr: 23, lm: 24, ez: 25, dn: 26, os: 27, jl: 28,
  am: 29, ob: 30, jn: 31, mq: 32, na: 33, hc: 34, sf: 35, ag: 36, zc: 37, ml: 38, mt: 39, mc: 40, lc: 41, jo: 42, at: 43, rm: 44, '1co': 45, '2co': 46, gl: 47, ef: 48, fp: 49, cl: 50, '1ts': 51, '2ts': 52, '1tm': 53, '2tm': 54, tt: 55, fm: 56,
  hb: 57, tg: 58, '1pe': 59, '2pe': 60, '1jo': 61, '2jo': 62, '3jo': 63, jd: 64, ap: 65 };
const ORD = { 1: 1, 2: 2, 3: 3, i: 1, ii: 2, iii: 3, primeira: 1, primeiro: 1, segunda: 2, segundo: 2, terceira: 3, terceiro: 3 };
function referencia(q) { // "hebreus 11", "1 co 13", "salmo 23:4"
  const w = palavras(q); if (!w.length || w.length > 4) return null;
  let pre = '', i = 0; if (ORD[w[0]] && w.length > 1) { pre = ORD[w[0]]; i = 1; }
  if (!w[i]) return null;
  const alvo = pre + w[i], cap = /^\d+$/.test(w[i + 1] || '') ? +w[i + 1] : 0; if (!cap && w.length > i + 1) return null;
  const nomes = info.livros.map(b => limpa(b).replace(/ /g, '')); let k = nomes.indexOf(alvo), abrev = false;
  if (k < 0 && cap && ABREV[alvo] != null) { k = ABREV[alvo]; abrev = true; }
  if (k < 0 && w[i].length > 3) k = nomes.findIndex(b => b.startsWith(alvo));
  return k < 0 ? null : { k, cap, abrev };
}
const ficha = c => c.ficha ??= { t: new Set(palavras(c.t)), s: new Set(palavras(c.s)), m: new Set(palavras(c.m.map(m => m[1]).join(' '))), h: new Set(palavras(c.h.map(t => info.temas[t][1]).join(' '))), tudo: ' ' + palavras([c.t, c.s, ...c.m.map(m => m[1])].join(' | ')).join(' ') + ' ' };
// junta o que está nas falas com título, resumo, temas e momentos
async function acha(q, exata) {
  const ref = referencia(q), r = await Busca.procura(ref?.abrev ? limpa(info.livros[ref.k]).replace(/^\d /, '') + ' ' + ref.cap : q, exata);
  const termos = palavras(q).filter(w => !Busca.vazia(w)), notas = new Map(r.msgs.map(x => [x.m, x]));
  const peso = termos.map(w => Math.log(4e6 / (2 + ((r.termos || []).find(t => t.w === w)?.pos.length || 0)))), soma = peso.reduce((a, b) => a + b, 0);
  if (termos.length) for (const c of acervo) {
    const f = ficha(c); let n = 0, tit = 0, algum = 0;
    if (exata) { if (f.tudo.includes(' ' + palavras(q).join(' ') + ' ')) { n = 12; algum = soma; } }
    else termos.forEach((w, i) => { const fs = Busca.formas(w), em = g => fs.some(x => g.has(x)); let u = 0; if (em(f.t)) { u += 5; tit += peso[i]; } if (em(f.m)) u += 3; if (em(f.s)) u += 2; if (em(f.h)) u += 2; if (u) algum += peso[i]; n += u; });
    const parte = algum / soma, noTitulo = tit / soma; if (noTitulo > .7) n += 9 * noTitulo;
    if (parte < .99) n = notas.has(c.i) || noTitulo > .6 ? n * parte * parte : 0;
    if (n) { const x = notas.get(c.i); if (x) x.nota += n; else notas.set(c.i, { m: c.i, achados: [], nota: n }); }
  }
  return { ...r, ref, palavrasQ: termos, l: [...notas.values()].sort((a, b) => b.nota - a.nota || b.m - a.m) };
}
let indiceTextos = null;
async function achaTextos(termos) { // nos textos do blog: todas as palavras no mesmo texto
  if (!termos.length) return [];
  indiceTextos ??= await pega('ix'); let ok = null;
  for (const w of termos) { const s = new Set(); for (const f of Busca.formas(w)) if (indiceTextos[f]) for (const k of Busca.abre(indiceTextos[f])) s.add(k); ok = ok ? new Set([...ok].filter(k => s.has(k))) : s; }
  return [...(ok || [])].map(k => [k, textos[k]]).filter(([, t]) => t.k !== 1).sort((a, b) => { const p = t => termos.filter(w => Busca.formas(w).some(f => palavras(t.t).includes(f))).length; return p(b[1]) - p(a[1]) || (a[1].m ? 1 : 0) - (b[1].m ? 1 : 0) || b[1].d.localeCompare(a[1].d); });
}
let vez = 0;
function buscaVazia() {
  tela.innerHTML = `<header class="cab-pag"><div class="cab-txt"><h1>Buscar</h1><form class="campo" id="campo" role="search"><input type="search" id="q1" autocomplete="off" enterkeyhint="search" aria-label="Escreva uma palavra, frase ou texto bíblico" placeholder="Um assunto ou uma frase"><button type="submit" aria-label="Procurar">${ic('busca')}</button></form><div class="sugere">${SUGERE.map(s => `<a href="#busca-${encodeURIComponent(s)}">${esc(s)}</a>`).join('')}</div>${G.b.length ? `<h2 class="h2">Últimas buscas</h2><ul class="ultimas">${G.b.slice(0, 8).map(b => `<li><a href="#busca-${encodeURIComponent(b)}">${esc(b)}</a></li>`).join('')}</ul>` : ''}</div></header>`;
  $('#campo').addEventListener('submit', e => { e.preventDefault(); const v = $('#q1').value.trim(); if (v) vai('busca-' + encodeURIComponent(v)); });
  if (!toque.matches) $('#q1').focus({ preventScroll: true });
}
async function busca(q, exata, volta) {
  const minha = ++vez; if (limpa(campo.value).replace(/[^a-z0-9]+/g, ' ').trim() !== palavras(q).join(' ')) campo.value = exata ? `"${q}"` : q;
  const mostrada = q.replace(/^["“”\s]+|["“”\s]+$/g, '') || q;
  tela.innerHTML = `<header class="cab-pag"><div class="cab-txt"><h1>${esc(mostrada)}</h1><p class="sub" role="status">Procurando em ${quantos(info.rec.length, 'gravação', 'gravações')}…</p></div></header><section class="sec sem-topo"><ul class="achados"><li class="osso"></li><li class="osso"></li><li class="osso"></li></ul></section>`;
  let r, tx = []; try { r = await acha(q, exata); } catch { if (minha === vez) $('.sub', tela).textContent = 'A busca não carregou. Verifique a internet e tente de novo.'; return; }
  try { tx = await achaTextos(r.palavrasQ); } catch {}
  if (minha !== vez) return;
  G.b = [mostrada, ...G.b.filter(b => limpa(b) !== limpa(mostrada))].slice(0, 12); grava();
  ultima = { q: mostrada, chave: palavras(q).join(' '), usa: r.usa || [], exata };
  const { l, ref, palavrasQ: termos } = r; let avisos = '';
  const trocas = (r.termos || []).filter(t => t.modo === 'parecida').map(t => `“${esc(t.w)}” por “${esc(t.formas[0])}”`);
  if (trocas.length) avisos += `<p class="aviso">Troquei ${lista(trocas)}, que é o mais parecido que aparece nas falas.</p>`;
  if (r.fora?.length && !exata) avisos += `<p class="aviso">Não encontrei ${lista(r.fora.map(w => '“' + esc(w) + '”'))} nas falas.</p>`;
  if (r.solto) avisos += `<p class="aviso">Nenhum trecho junta todas as palavras. Estes têm ${lista(r.usa.map(t => '“' + esc(t.w) + '”'))}.</p>`;
  if (CUIDADO.test(limpa(q))) avisos += `<p class="cuida">Se você ou alguém perto de você está sofrendo muito, fale com alguém hoje. O CVV atende de graça, 24 horas, no telefone 188.</p>`;
  const ts = [...new Set(termos.map(w => LEVA[w]).filter(k => k != null))].slice(0, 3);
  const cit = ref ? acervo.map(c => [c, c.b.filter(b => b[0] === ref.k && (!ref.cap || b[1] === ref.cap))]).filter(x => x[1].length).sort((a, b) => b[1].reduce((n, x) => n + x[2], 0) - a[1].reduce((n, x) => n + x[2], 0)) : [];
  const nomeRef = ref ? info.livros[ref.k].replace(/^Salmos$/, ref.cap ? 'Salmo' : 'Salmos') + (ref.cap ? ' ' + ref.cap : '') : '';
  tela.innerHTML = `<header class="cab-pag"><div class="cab-txt"><h1>${esc(exata ? '“' + mostrada + '”' : mostrada)}</h1>
   <p class="sub" role="status">${r.vazia ? 'Essas palavras são comuns demais para procurar. Acrescente uma palavra mais específica.' : l.length ? `${quantos(l.length, 'mensagem', 'mensagens')} e ${quantos(r.total, 'trecho falado', 'trechos falados')}.${termos.length > 1 && !exata ? ` <a href="#busca-${encodeURIComponent('"' + mostrada + '"')}">Procurar só a frase exata</a>` : ''}` : 'Nada encontrado nas falas. Tente com menos palavras ou escreva de outro jeito.'}</p>${avisos}
   ${ts.length ? `<p class="ets">${ts.map(k => `<a class="et" href="#tema-${info.temas[k][0]}">Tema: ${esc(info.temas[k][1])}</a>`).join('')}</p>` : ''}</div></header>
   ${cit.length ? `<section class="sec sem-topo"><h2 class="h2">Mensagens que citam ${esc(nomeRef)}</h2>${correr(cit.slice(0, 24).map(([c, b]) => cartaz(c, { leg: () => 'Aos ' + tempo(b[0][3]) }).replace(`href="#m-${c.i}"`, `href="#m-${c.i}-${b[0][4]}-${b[0][3]}"`)).join(''), 'mensagens que citam o texto', 'cartazes')}</section>` : ''}
   <section class="sec sem-topo busca-cols"><div><h2 class="h2">Nas falas</h2><ul class="achados" id="achados"></ul><p class="acoes"><button type="button" class="bt" id="mais" hidden>Mostrar mais mensagens</button></p></div>
   ${tx.length ? `<div class="busca-tx"><h2 class="h2">Nos textos do pastor</h2><ol class="escritos">${tx.slice(0, 8).map(([k, t]) => `<li><a href="${t.m ? '#m-' + t.m + '-texto' : '#x-' + k}"><b>${esc(t.t)}</b><span>${diaCurto(t.d)}${t.m ? '' : ', só por escrito'}</span></a></li>`).join('')}</ol></div>` : ''}</section>`;
  let n = 0; const alvo = volta?.n || 10;
  const mais = async k => {
    const lote = l.slice(n, n + k); n += lote.length; estado = { n }; $('#mais').hidden = n >= l.length; const ul = $('#achados'); if (!ul) return;
    ul.insertAdjacentHTML('beforeend', lote.map(x => { const c = por.get(x.m); return `<li class="achado" data-m="${x.m}"><a class="achado-capa" href="#m-${x.m}" data-toca tabindex="-1" aria-hidden="true">${Capa.html(c.v)}</a><div><div class="achado-cab"><h3><a href="#m-${x.m}" data-toca>${esc(c.t)}</a></h3><p class="ficha">${fichaTxt(c)}</p></div>${x.achados.length ? '<ul class="trechos"><li class="osso"></li></ul>' : `<p class="res">${esc(c.s)}</p>`}</div></li>`; }).join(''));
    await Promise.all(lote.filter(x => x.achados.length).map(x => trechos(x, r.formas, 3).catch(() => { const e = $(`#achados [data-m="${x.m}"] .trechos`); if (e) e.innerHTML = '<li>Os trechos não carregaram. Abra a mensagem para ler.</li>'; })));
  };
  $('#mais').addEventListener('click', () => mais(10)); await mais(alvo);
}
async function trechos(x, formas, max) {
  const c = por.get(x.m), pacote = (await pega('t' + c.k)).find(t => t.i === x.m), ul = $(`#achados [data-m="${x.m}"] .trechos`); if (!ul) return;
  ul.innerHTML = x.achados.slice(0, max).map(a => { const v = c.r[a.qual][0], ls = pacote.r.find(r => r.v === v).l, k = Busca.linha(ls, a.i), s = ls[k][0]; return `<li><a href="#m-${x.m}-${a.qual}-${s}" data-toca data-veio="busca" aria-label="Tocar a partir de ${tempo(s)}"><span class="min">${ic('toca')}${tempo(s)}</span><span>${recorte(ls, k, formas)}</span></a></li>`; }).join('');
  const resto = x.achados.length - max;
  if (resto > 0) { ul.insertAdjacentHTML('afterend', `<button type="button" class="leve">${max > 3 ? 'Abrir a mensagem para ver os outros ' + resto : 'Mais ' + quantos(resto, 'trecho', 'trechos') + ' nesta mensagem'}</button>`); ul.nextElementSibling.addEventListener('click', e => { if (max > 3) return vai('m-' + x.m + '-falas'); e.currentTarget.remove(); trechos(x, formas, 25); }); }
}
function recorte(ls, k, formas) {
  const antes = ls[k - 1]?.[1] || '', meio = ls[k][1], depois = ls[k + 1]?.[1] || '', t = (antes ? antes + ' ' : '') + meio + (depois ? ' ' + depois : '');
  let o = antes ? antes.length + 1 : 0, x = 0; for (const [p, m] of Busca.pedacos(t, formas)) { if (m && x >= o - 1) { o = x; break; } x += p.length; }
  let a = Math.max(0, o - 90), b = Math.min(t.length, o + 170); if (a) a = t.indexOf(' ', a) + 1; if (b < t.length) b = t.lastIndexOf(' ', b);
  return (a ? '…' : '') + marcado(t.slice(a, b), formas) + (b < t.length ? '…' : '');
}

// ==================== TEXTO DO BLOG (lido na hora, direto do blog) ====================
const lidos = {};
function leTexto(p) {
  return lidos[p] ??= new Promise((ok, nao) => {
    if (Player.previa) return nao(Error('prévia'));
    const nome = '__tx' + p, s = document.createElement('script'), fim = setTimeout(() => { limpaS(); nao(Error('demorou')); }, 12000);
    const limpaS = () => { clearTimeout(fim); delete window[nome]; s.remove(); };
    window[nome] = d => { limpaS(); try { ok(paragrafos(d.entry.content.$t)); } catch (e) { nao(e); } };
    s.onerror = () => { limpaS(); nao(Error('sem blog')); };
    s.src = `${BLOG}feeds/posts/default/${p}?alt=json-in-script&callback=${nome}`; document.head.append(s);
  }).catch(e => { delete lidos[p]; throw e; });
}
// transforma o HTML do blog em parágrafos simples: [[texto, negrito?], …]
function paragrafos(html) {
  const d = new DOMParser().parseFromString(html, 'text/html'), out = []; let at = null;
  const BL = /^(P|DIV|H[1-6]|LI|BLOCKQUOTE|TR|UL|OL|TABLE|HR)$/;
  const fecha = () => { if (at && at.some(x => x[0].trim())) out.push(at); at = null; };
  const anda = (n, neg) => { for (const f of n.childNodes) {
    if (f.nodeType === 3) { const t = f.data.replace(/[\s\u200b\u00a0]+/g, ' '); if (!t.trim() && !at) continue; (at ??= []); const u = at[at.length - 1]; if (u && u[1] === neg) u[0] += t; else at.push([t, neg]); }
    else if (f.nodeType === 1 && !/^(SCRIPT|STYLE|IFRAME|IMG|OBJECT|SVG|NOSCRIPT)$/.test(f.tagName)) {
      if (f.tagName === 'BR') { fecha(); continue; }
      const st = f.getAttribute('style') || '', b = /font-weight:\s*(bold|[6-9]00)/.test(st) ? true : /font-weight:\s*(normal|[1-5]00)/.test(st) ? false : /^(B|STRONG|H[1-6])$/.test(f.tagName) || neg, bl = BL.test(f.tagName);
      if (bl) fecha(); anda(f, b); if (bl) fecha();
    }
  } };
  anda(d.body, false); fecha(); return out;
}
const VERSO = /^\s*[“"(]?\s*((?:[123]|I{1,3})?\s?[A-ZÊÉ][a-zà-ú]{1,14}\.?\s?\d{1,3}\s?[:.]\s?\d{1,3})/;
function textoHtml(ps, t) {
  const txt = p => p.map(x => x[0]).join('').trim(), T = limpa(t.t).replace(/[^a-z0-9]/g, '');
  while (ps.length && (/^(\d{1,2} de [a-zç.]+ de \d{4}\W*)?(by|por) (pr\.? )?gilberto camilo\W*$/i.test(txt(ps[0])) || limpa(txt(ps[0])).replace(/[^a-z0-9]/g, '').includes(T.slice(0, 18)) && txt(ps[0]).length < 140)) ps = ps.slice(1);
  return ps.map(p => {
    const s = txt(p), neg = p.every(x => x[1] || !x[0].trim()), alto = s === s.toUpperCase() && /[A-ZÀ-Ú]{4}/.test(s), dentro = p.map(([a, b]) => b && !neg ? `<b>${esc(a)}</b>` : esc(a)).join('').trim();
    if (s.length < 95 && !/[.;,”"]$/.test(s) && (neg || alto || s.length < 60 && /^[A-ZÀ-Ú0-9]/.test(s) && !/:$/.test(s)) && !VERSO.test(s)) return `<h3>${alto ? esc(s[0] + s.slice(1).toLowerCase()).replace(/\b(deus|jesus|cristo|senhor|espírito santo)\b/g, m => m[0].toUpperCase() + m.slice(1)) : esc(s)}</h3>`;
    if (VERSO.test(s) && s.length > 40) return `<blockquote>${dentro}</blockquote>`;
    return `<p>${dentro}</p>`;
  }).join('');
}
async function mostraTexto(em, t) {
  em.innerHTML = '<p class="osso alto"></p><p class="osso"></p><p class="osso"></p>';
  try { const ps = await leTexto(t.p); if (!em.isConnected) return; em.innerHTML = textoHtml(ps, t); }
  catch { if (em.isConnected) em.innerHTML = `<p class="aviso">${Player.previa ? 'Nesta prévia o texto não abre aqui dentro.' : 'O texto não carregou agora.'} <a href="${BLOG + t.u}" ${fora}>Ler no blog</a></p>`; }
}
function textoTela(k) {
  const t = textos[k]; if (!t) return nada(); document.title = t.t + ' | ' + NOME;
  tela.innerHTML = cabeca(t.t, esc(t.s || ''), null, `<p class="ficha"><span>${dia(t.d)}</span>${t.n ? `<span>Nº ${String(t.n).padStart(4, '0')}</span>` : ''}<span>Só por escrito</span></p><p class="acoes"><a class="bt" href="${BLOG + t.u}" ${fora}>Abrir no blog</a><a class="bt" href="${esc(zap(t.t + '\n' + BLOG + t.u))}" ${fora}>${ic('envia')}Enviar no WhatsApp</a></p>`) + `<section class="sec sem-topo"><article class="leitura" id="texto"></article></section>`;
  mostraTexto($('#texto'), t);
}

// ==================== A MENSAGEM ====================
let sala = null; // o que está aberto: { c, j, abaA, abaB, foco, ... }
function mensagem(id, j, seg, op) {
  const c = por.get(id); if (!c) return nada();
  const melhor = aberta(c), f = filaDe(c); if (j == null || !c.r[j]) j = melhor < 0 ? 0 : melhor;
  if (c.r[j][5] && melhor >= 0) j = melhor;
  document.title = c.t + ' | ' + NOME; corpo.style.setProperty('--cor', corDe(c.v));
  const temTexto = c.k >= 0, x = (c.x || []).map(([k, tp]) => [textos[k], tp]), notas = G.n[c.i] || [];
  const refsT = x.filter(e => e[1] !== 1).flatMap(([t]) => t.r), k = f ? f.ids.indexOf(c.i) : -1;
  const seguinte = f ? [...f.ids.slice(k + 1), ...f.ids.slice(0, Math.max(0, k))].map(i => por.get(i)) : acervo.filter(o => o !== c).sort((a, b) => Math.abs(a.i - c.i) - Math.abs(b.i - c.i)).slice(0, 6);
  sala = { c, j, a: temTexto && op.aba === 'falas' ? 'falas' : c.m.length ? 'momentos' : 'falas', b: { texto: 'texto', notas: 'notas' }[op.aba] || 'resumo', foco: op.aba === 'falas' ? 'a' : op.aba === 'momentos' ? 'a' : 'b', seguinte, solta: 0 };
  if (op.veio === 'busca' && temTexto) { sala.a = 'falas'; sala.foco = 'a'; }
  const A = [c.m.length && ['momentos', 'Momentos'], temTexto && ['falas', 'Falas']].filter(Boolean);
  const B = [['resumo', 'Resumo'], x.length && ['texto', 'Texto do pastor'], (c.b.length || refsT.length) && ['versos', 'Versículos'], ['notas', 'Anotações']].filter(Boolean);
  if (!A.length) sala.foco = 'b';
  const aba = ([n, t], g) => `<button type="button" role="tab" data-aba="${g}-${n}" id="aba-${n}" aria-controls="p-${n}">${t}${n === 'notas' && notas.length ? ` <span class="q">${notas.length}</span>` : ''}</button>`;
  tela.innerHTML = `<article class="sala${G.cfg.cinema ? ' cinema' : ''}" id="sala" style="${Capa.estilo(c.v[0], c.v[1])}">
    <div class="luz" aria-hidden="true"></div>
    <div class="vaga" id="vaga"></div>
    <header class="sobre"><h1>${esc(c.t)}</h1>
      <p class="ficha">${fichaTxt(c)}${f ? `<span><a href="${f.href}">${f.tipo}: ${esc(f.nome)}</a>${k >= 0 && f.tipo !== 'Tema' ? `, ${k + 1} de ${f.ids.length}` : ''}</span>` : ''}</p>
      ${c.r.length > 1 ? `<div class="gravs" role="group" aria-label="Gravação">${c.r.map((r, n) => `<button type="button" data-grav="${n}" aria-pressed="${n === j}">${LOCAL[r[1]]}${c.r.filter(o => o[1] === r[1]).length > 1 ? ', ' + duracao(r[2]) : ''}</button>`).join('')}</div>` : ''}
      <div class="acoes">${btSalva(c.i)}<button type="button" class="bt" data-vista="${c.i}" aria-pressed="${!!G.w[c.i]}">${ic('certo')}<span>${G.w[c.i] ? 'Assistida' : 'Marcar como assistida'}</span></button><button type="button" class="bt" id="envia">${ic('envia')}<span>Enviar este minuto</span></button></div></header>
    <div class="abas juntas" role="tablist" aria-label="Partes da mensagem">${[...B.slice(0, 1).map(b => aba(b, 'b')), ...A.map(a => aba(a, 'a')), ...B.slice(1).map(b => aba(b, 'b'))].join('')}</div>
    <section class="lado${A.length ? '' : ' vazio'}"><div class="abas" role="tablist" aria-label="Ao lado do vídeo">${A.map(a => aba(a, 'a').replace(/ id="[^"]*"/, '')).join('')}</div>
      ${c.m.length ? `<div class="painel" id="p-momentos" role="tabpanel" aria-label="Momentos"><ol class="passos">${c.m.map(([s, t], n) => `<li data-momento="${c.i}-${n}"><button type="button" data-seg="${s}" data-grav0><span class="min">${tempo(s)}</span><span><b>${esc(t)}</b><blockquote></blockquote></span></button></li>`).join('')}</ol></div>` : ''}
      ${temTexto ? `<div class="painel" id="p-falas" role="tabpanel" aria-label="Falas"><form class="dentro" id="dentro" role="search"><input id="achar" type="search" autocomplete="off" aria-label="Procurar nesta mensagem" placeholder="Procurar aqui"><output for="achar"></output><button type="button" data-ir="-1" aria-label="Trecho anterior" disabled>${ic('esq')}</button><button type="button" data-ir="1" aria-label="Próximo trecho" disabled>${ic('dir')}</button></form><div class="falas" id="falas"><p class="osso"></p><p class="osso"></p><p class="osso"></p></div><p class="rodape-falas">Transcrição automática do YouTube, com possíveis erros.</p></div>` : ''}</section>
    <section class="baixo"><div class="abas" role="tablist" aria-label="Sobre a mensagem">${B.map(b => aba(b, 'b').replace(/ id="[^"]*"/, '')).join('')}</div>
      <div class="painel" id="p-resumo" role="tabpanel" aria-label="Resumo"><p class="resumo">${esc(c.s || 'O YouTube não tem a transcrição deste vídeo, por isso ele ainda não tem resumo nem momentos.')}</p>${c.h.length ? `<p class="ets">${etiquetas(c)}</p>` : ''}<p class="origem">${c.sb ? 'Resumo feito por inteligência artificial a partir do texto do pastor. ' : c.s ? 'Resumo feito por inteligência artificial a partir da transcrição. ' : ''}No YouTube: ${lista(c.r.map(r => `<a href="${youtube(r[0])}" ${fora}>${esc(r[4])}</a>`))}</p></div>
      ${x.length ? `<div class="painel" id="p-texto" role="tabpanel" aria-label="Texto do pastor">${x.length > 1 ? `<div class="gravs" role="group" aria-label="Qual texto">${x.map(([t, tp], n) => `<button type="button" data-tx="${n}" aria-pressed="${n === 0}">${tp === 1 ? 'Esboço para o líder' : 'Mensagem'}</button>`).join('')}</div>` : ''}<p class="origem" id="tx-origem"></p><article class="leitura" id="texto"></article></div>` : ''}
      ${c.b.length || refsT.length ? `<div class="painel" id="p-versos" role="tabpanel" aria-label="Versículos">${c.b.length ? `<h2 class="h3">Citados no vídeo</h2><ul class="versos">${[...c.b].sort((a, b) => a[4] - b[4] || a[3] - b[3]).map(b => `<li><button type="button" data-seg="${b[3]}" data-grav1="${b[4]}"><b>${esc(info.livros[b[0]])} ${b[1]}</b><span>${tempo(b[3])}</span></button></li>`).join('')}</ul>` : ''}${refsT.length ? `<h2 class="h3">No texto do pastor</h2><p class="refs">${refsT.map(r => `<a href="#livro-${slug(info.livros[r[0]])}-${r[1]}">${esc(info.livros[r[0]])} ${r[1]}.${r[2]}${r[3] ? '-' + r[3] : ''}</a>`).join('')}</p><p class="origem">Toque em um texto para ver as outras mensagens que citam o mesmo capítulo.</p>` : ''}</div>` : ''}
      <div class="painel" id="p-notas" role="tabpanel" aria-label="Anotações"><form id="nova-nota"><label for="nota">Anotar em <b id="nota-min">0:00</b></label><textarea id="nota" rows="3" placeholder="O que ficou desta parte?"></textarea><p class="acoes"><button class="bt cheio" type="submit">Guardar anotação</button><button type="button" class="bt" id="leva-notas" ${notas.length ? '' : 'hidden'}>${ic('envia')}Enviar todas</button></p></form><ul class="notas" id="notas"></ul><p class="origem">As anotações ficam só neste aparelho.</p></div></section>
    ${seguinte.length ? `<section class="segue"><h2 class="h2">${!f ? 'Da mesma época' : f.tipo === 'Tema' ? 'Mais sobre ' + esc(f.nome) : 'A seguir em ' + esc(f.nome)}</h2><ol class="aulas">${seguinte.slice(0, 6).map(o => linha(o, { n: !f || f.tipo === 'Tema' ? 0 : f.ids.indexOf(o.i) + 1, fila: f?.k, pq: f?.porque?.[o.i] })).join('')}</ol>${seguinte.length > 6 ? `<p class="acoes"><a class="bt" href="${f.href}">Ver todas</a></p>` : ''}</section>` : ''}
  </article>`;
  pintaAbas(); pintaNotas(); falas(); if (x.length && sala.b === 'texto') abreTexto(0);
  if (temTexto) carregaFalas(op.veio === 'busca' || op.aba === 'falas' ? ultima : null, seg);
  const p = G.p[c.i], ini = seg ?? (p && andamento(c) && (p[3] || 0) === j ? Math.max(0, p[0] - 3) : 0);
  if (seg == null && ini > 20 && op.toca) recado('Continuando de ' + tempo(ini));
  toca(j, ini, op.toca);
}
const itemDe = (c, j) => ({ m: c.i, j, v: c.r[j][0], dur: c.r[j][2], fechado: !!c.r[j][5], leg: c.r[j][3] > 0, trechos: j === 0 ? c.m : [], titulo: c.t });
function toca(j, seg, play) {
  const c = sala.c; sala.j = j; Player.ajusta({ vel: G.cfg.vel, volume: G.cfg.volume, legenda: G.cfg.legenda });
  const q = $('.quadro', Player.palco); q.style.backgroundImage = `url(arte/l/${c.v[0]}.webp)`; q.style.backgroundPosition = `0% ${Capa.arte(c.v[0]).q ?? Capa.arte(c.v[0]).l}%`;
  encaixa(); Player.abre(itemDe(c, j), { seg, toca: play }); encaixa();
  for (const b of $$('[data-grav]')) b.setAttribute('aria-pressed', +b.dataset.grav === j);
}
// posição do vídeo: na vaga da página, ou pequeno no canto quando se sai da mensagem
const fundoVideo = () => Player.palco.classList.contains('deitado') ? 0 : Player.palco.getBoundingClientRect().bottom;
function encaixa() {
  const P = Player.palco, v = $('#vaga'); if (P.classList.contains('cheia')) return;
  const cor = Player.item && por.has(Player.item.m) ? `--cor:${corDe(por.get(Player.item.m).v)};` : '';
  if (v) {
    P.classList.remove('mini', 'barra-mini'); const cel = !largo.matches; P.classList.toggle('preso', cel);
    v.style.height = ''; const com = P.classList.contains('fechado') ? 0 : $('#comandos').offsetHeight || 84, w = v.clientWidth;
    const livre = innerHeight - com - ($('.barra').offsetHeight || 0), deitado = cel && w * 9 / 16 + com > innerHeight * .8; P.classList.toggle('deitado', deitado); // celular deitado: o vídeo cabe inteiro na tela e rola junto com a página
    const alto = cel ? Math.min(w * 9 / 16, deitado ? Math.max(livre, 140) : Infinity) : Math.min(w * 9 / 16, innerHeight * (sala && $('#sala').classList.contains('cinema') ? .86 : .8) - com); const larg = alto * 16 / 9;
    v.style.height = alto + com + 'px'; raiz.style.setProperty('--preso', deitado ? '0px' : alto + com + 'px'); 
    if (cel) { P.style.cssText = `${cor}--alto:${alto}px`; }
    else { const r = v.getBoundingClientRect(); P.style.cssText = `${cor}--alto:${alto}px;left:${r.left + scrollX + (w - larg) / 2}px;top:${r.top + scrollY}px;width:${larg}px`; }
  } else if (Player.item) {
    if (!Player.vivo || !Player.tocando && Player.pos < 2) { Player.encerra(); return; } // nem começou: não precisa ficar no canto
    P.style.cssText = cor; P.classList.remove('preso', 'deitado');
    if (Player.vivo && largo.matches) P.classList.add('mini'); else { Player.pausa(); P.classList.add('barra-mini'); }
    const a = $('#mini-volta'); a.href = `#m-${Player.item.m}-${Player.item.j}-${Math.floor(Player.pos)}`; a.textContent = Player.item.titulo;
  }
}
function pintaAbas() {
  const s = $('#sala'); if (!s) return; s.dataset.foco = sala.foco;
  for (const b of $$('[data-aba]')) { const [g, n] = b.dataset.aba.split('-'), junta = !!b.closest('.juntas'), on = sala[g] === n && (!junta || sala.foco === g); b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on && junta) { const t = b.parentNode; t.scrollTo({ left: b.offsetLeft - t.offsetLeft - (t.clientWidth - b.offsetWidth) / 2, behavior: calma.matches ? 'auto' : 'smooth' }); } }
  for (const p of $$('.lado .painel')) p.hidden = p.id !== 'p-' + sala.a; for (const p of $$('.baixo .painel')) p.hidden = p.id !== 'p-' + sala.b;
}
function trocaAba(g, n) {
  sala[g] = n; sala.foco = g; pintaAbas(); if (n === 'texto' && !$('#texto').childElementCount) abreTexto(0); if (n === 'falas') segueFala(true);
  if (!largo.matches) { const a = $('.abas.juntas'), topo = fundoVideo(); if (a.getBoundingClientRect().top < topo - 2 || scrollY > a.offsetTop) scrollTo({ top: a.getBoundingClientRect().top + scrollY - topo }); }
}
function abreTexto(n) {
  const [t, tp] = [textos[sala.c.x[n][0]], sala.c.x[n][1]]; for (const b of $$('[data-tx]')) b.setAttribute('aria-pressed', +b.dataset.tx === n);
  $('#tx-origem').innerHTML = `${tp === 1 ? 'Roteiro que ele escreveu para os líderes de célula.' : tp === 2 ? 'Texto publicado na mesma semana desta mensagem.' : 'O que o pastor escreveu sobre esta mensagem.'} Publicado no blog em ${dia(t.d)}${t.a ? `, assinado por ${esc(t.a)}` : ''}. <a href="${BLOG + t.u}" ${fora}>Abrir no blog</a>`;
  mostraTexto($('#texto'), t);
}
// ---------- falas que acompanham o vídeo ----------
async function carregaFalas(busca, seg) {
  const c = sala.c, minha = sala; let pacote; try { pacote = (await pega('t' + c.k)).find(t => t.i === c.i); } catch { const e = $('#falas'); if (e && sala === minha) e.innerHTML = '<p class="aviso">A transcrição não carregou. Verifique a internet e abra a mensagem de novo.</p>'; return; }
  if (sala !== minha || !$('#falas')) return; sala.pacote = pacote;
  if (busca) $('#achar').value = busca.q; pintaFalas(busca ? busca.q : '', busca?.usa, seg);
}
function pintaFalas(q, usa, perto) {
  const c = sala.c, rec = sala.pacote.r.find(r => r.v === c.r[sala.j][0]), cx = $('#falas');
  if (!rec) { cx.innerHTML = '<p class="aviso">Esta gravação não tem transcrição. A outra tem.</p>'; sala.segs = []; return; }
  const l = rec.l, r = q ? Busca.noTexto(l, q, usa) : { achados: [], marcas: new Map() }; sala.achados = r.achados; sala.aqui = 0;
  let h = '', p = '', ini = null, n = 0; const fecha = () => { if (p) h += `<p data-p="${ini}"><button type="button" class="min" data-seg="${ini}">${tempo(ini)}</button><span>${p}</span></p>`; p = ''; ini = null; n = 0; };
  l.forEach((x, k) => {
    if (!x[1]) { fecha(); h += `<p class="pausa"><button type="button" class="min" data-seg="${x[0]}">${tempo(x[0])}</button><span>Louvor ou trecho sem fala clara, até ${tempo(x[2])}</span></p>`; return; }
    if (ini !== null && (n > 5 || x[0] - ini > 45)) fecha(); if (ini === null) ini = x[0];
    let t = '', f = 0; for (const [a, b, z] of r.marcas.get(k) || []) { t += esc(x[1].slice(f, a)) + `<mark data-n="${z}">` + esc(x[1].slice(a, b)) + '</mark>'; f = b; }
    p += `<span data-s="${x[0]}">${t + esc(x[1].slice(f))}</span> `; n++;
  });
  fecha(); cx.innerHTML = h; sala.segs = $$('[data-s]', cx); sala.tempos = sala.segs.map(e => +e.dataset.s); sala.k = -1;
  if (perto != null && r.achados.length) sala.aqui = r.achados.reduce((m, a, k) => Math.abs(l[a.linha][0] - perto) < Math.abs(l[r.achados[m].linha][0] - perto) ? k : m, 0);
  placar(q); if (r.achados.length) levaAchado(); else { marcaFala(Player.pos || perto || 0); segueFala(true); }
}
const placar = q => { $('#dentro output').textContent = !q ? '' : sala.achados.length ? (sala.aqui + 1) + ' de ' + sala.achados.length : 'Nada aqui'; for (const b of $$('[data-ir]')) b.disabled = !sala.achados.length; };
function rola(e, forca) { // na lateral rola a caixa; no celular, a página
  if (!e) return; const cx = $('#falas'), y = e.getBoundingClientRect().top, lado = largo.matches, topo = lado ? cx.getBoundingClientRect().top : fundoVideo(), alto = lado ? cx.clientHeight : innerHeight - topo;
  const d = y - topo - alto * .34; if (Math.abs(d) < 8) return; // perto desliza, longe pula
  (lado ? cx : window).scrollBy({ top: d, behavior: calma.matches || forca || Math.abs(d) > alto * 1.6 ? 'instant' : 'smooth' });
}
function levaAchado() { $$('mark.aqui').forEach(m => m.classList.remove('aqui')); const ms = $$(`mark[data-n="${sala.aqui}"]`); ms.forEach(m => m.classList.add('aqui')); if (ms[0] && (largo.matches || sala.foco === 'a' && sala.a === 'falas')) { sala.solta = performance.now(); rola(ms[0].closest('[data-s]') || ms[0], true); } }
function marcaFala(t) {
  if (!sala?.tempos?.length) return; let a = 0, b = sala.tempos.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (sala.tempos[m] <= t + .3) a = m; else b = m - 1; }
  if (a === sala.k) return; sala.segs[sala.k]?.classList.remove('agora'); sala.k = a; sala.segs[a].classList.add('agora'); return true;
}
function segueFala(forca) { if (!sala?.segs?.length || sala.a !== 'falas' || !largo.matches && sala.foco !== 'a') return; if (!forca && performance.now() - sala.solta < 6000) return; if (forca && !(Player.tocando || Player.pos > 1)) return; rola(sala.segs[sala.k], forca); }
// ---------- anotações ----------
function pintaNotas() {
  const l = G.n[sala.c.i] || []; $('#notas').innerHTML = l.map((n, k) => `<li><button type="button" class="min" data-seg="${n[0]}">${tempo(n[0])}</button><p>${esc(n[1])}</p><button type="button" class="tira" data-tira="${k}" aria-label="Apagar a anotação de ${tempo(n[0])}">${ic('fecha')}</button></li>`).join('');
  $('#leva-notas').hidden = !l.length;
}

// ---------- ligação com o player ----------
Player.ao('tempo', (t, it) => { if (!sala || it?.m !== sala.c.i) return; if (marcaFala(t) && Player.tocando) segueFala(); const e = $('#nota-min'); if (e && document.activeElement?.id !== 'nota') e.textContent = tempo(t);
  if (it.j === 0) { let k = -1; sala.c.m.forEach((m, i) => { if (m[0] <= t + .5) k = i; }); if (k !== sala.mk) { sala.mk = k; $$('.passos li').forEach((li, i) => li.classList.toggle('agora', i === k)); } } });
Player.ao('guarda', (it, p, d) => { if (!d) return; G.p[it.m] = [Math.floor(p), Math.floor(d), Date.now(), it.j]; if (p / d > .92 && !G.w[it.m]) { G.w[it.m] = Date.now(); pintaVista(it.m); } grava(); });
Player.ao('ajuste', o => { Object.assign(G.cfg, o); grava(); });
Player.ao('cinema', () => { const s = $('#sala'); if (!s) return; G.cfg.cinema = s.classList.toggle('cinema'); grava(); encaixa(); });
Player.ao('encaixa', () => encaixa());
Player.ao('encerrou', () => { corpo.classList.remove('tem-mini'); });
Player.ao('quer', (it, s) => { if (it && sala?.c.i === it.m) toca(sala.j, s ?? Player.pos, true); else if (it) vai(`m-${it.m}-${it.j}-${Math.floor(Player.pos)}`, { toca: true }); });
// antes do play: a capa da mensagem no lugar do vídeo
function frente(c, botoes) {
  Player.tapa.classList.add('com-espera'); Player.tapa.hidden = false;
  Player.tapa.innerHTML = `<div class="espera"><p class="letreiro" aria-hidden="true" style="--r:${(c.v[3].reduce((n, l) => n + l[2] * .8, 0) * .01136).toFixed(3)}">${letras(c.v[3])}</p><p class="acoes">${botoes}</p></div>`;
}
Player.ao('espera', (it, seg) => {
  const p = G.p[it.m], segue = seg > 5 && p && Math.abs(p[0] - 3 - seg) < 3, de = seg > 5 ? ' de ' + tempo(seg) : '';
  frente(por.get(it.m), `<button type="button" class="bt cheio" id="da-play">${ic('toca')}${segue ? 'Continuar' : 'Assistir'}${de}</button>${de ? '<button type="button" class="bt" data-de="0">Do começo</button>' : ''}`);
});
Player.ao('fora', (it, previa) => {
  const c = por.get(it.m), s = Math.floor(Player.pos) || 0;
  if (previa && !it.fechado) return frente(c, `<a class="bt cheio" id="tapa-ver" href="${FORA}index.html#m-${c.i}${s || it.j ? `-${it.j}-${s}` : ''}" ${fora}>${ic('toca')}Assistir${s > 5 ? ' de ' + tempo(s) : ''}</a><span>Abre em outra aba</span>`);
  Player.tapa.innerHTML = `${Capa.html(c.v)}<div><p>O canal não liberou este vídeo para tocar fora do YouTube.</p><p class="acoes"><a class="bt cheio" id="tapa-ver" href="${youtube(it.v, s)}" ${fora}>${ic('toca')}Assistir no YouTube</a></p></div>`; Player.tapa.hidden = false;
});
Player.ao('erro', (it, cod) => {
  if (cod === 101 || cod === 150) { const c = por.get(it.m), o = c.r.findIndex((r, n) => n !== it.j && !r[5]); c.r[it.j][5] = 1; if (o >= 0 && sala?.c === c) { recado('Esta gravação não abriu. Tocando a de ' + LOCAL[c.r[o][1]] + '.'); return toca(o, 0, true); } }
  const c = por.get(it.m); Player.tapa.innerHTML = `${Capa.html(c.v)}<div><p>${cod ? 'O YouTube não abriu este vídeo aqui.' : 'O player do YouTube não carregou. Verifique a internet.'}</p><p class="acoes">${cod ? '' : '<button type="button" class="bt cheio" data-tenta>Tentar de novo</button>'}<a class="bt${cod ? ' cheio' : ''}" href="${youtube(it.v)}" ${fora}>Assistir no YouTube</a></p></div>`; Player.tapa.hidden = false;
});
Player.ao('fim', it => {
  G.w[it.m] = Date.now(); delete G.p[it.m]; grava(); pintaVista(it.m); if (!sala || sala.c.i !== it.m) return; const n = sala.seguinte.find(c => !G.w[c.i] && aberta(c) >= 0) || sala.seguinte.find(c => aberta(c) >= 0); if (!n) return;
  let s = 10; const f = filaDe(sala.c), diz = () => 'A seguir em ' + quantos(s, 'segundo', 'segundos');
  Player.tapa.innerHTML = `${Capa.html(n.v)}<div><p id="conta-prox">${diz()}</p><h2>${esc(n.t)}</h2><p class="acoes"><a class="bt cheio" href="#m-${n.i}" data-toca data-fila="${f?.k || ''}" id="prox">${ic('toca')}Assistir</a><button type="button" class="bt" id="para-prox">Ficar aqui</button></p></div>`; Player.tapa.hidden = false;
  const minha = sala, r = setInterval(() => { const e = $('#conta-prox'); if (!e || sala !== minha || Player.tapa.hidden) return clearInterval(r); if (--s <= 0) { clearInterval(r); $('#prox').click(); } else e.textContent = diz(); }, 1000); $('#para-prox').onclick = () => { clearInterval(r); $('#conta-prox').textContent = 'A próxima mensagem'; $('#para-prox').remove(); };
});
function pintaVista(i) { const b = $(`[data-vista="${i}"]`); if (b) { b.setAttribute('aria-pressed', !!G.w[i]); $('span', b).textContent = G.w[i] ? 'Assistida' : 'Marcar como assistida'; } }

// ==================== ROTAS ====================
let atual = null, estado = null, proximo = {}; const voltas = new Map();
function vai(h, op = {}) { proximo = op; if (location.hash.slice(1) === h) rota(); else location.hash = h; }
const nada = () => { tela.innerHTML = cabeca('Página não encontrada', 'O endereço pode ter sido copiado pela metade.', null, '<p class="acoes"><a class="bt cheio" href="#">Ir para o início</a></p>'); };
function desenha(h, op, volta) {
  const [r, ...resto] = h.split('-'), arg = resto.join('-'); vigias.forEach(f => f()); vigias = []; sala = null; estado = null; document.title = NOME; campo.value = r === 'busca' ? campo.value : '';
  corpo.dataset.rota = r || 'inicio'; corpo.style.removeProperty('--cor');
  switch (r) {
    case '': inicio(); break;
    case 'm': { const m = h.match(/^m-(\d+)(?:-(\d+)-(\d+)|-([a-z]+))?$/); if (!m) { nada(); break; } mensagem(+m[1], m[2] ? +m[2] : null, m[3] ? +m[3] : null, { ...op, aba: m[4] }); break; }
    case 'acervo': acervoTela({}, 'Catálogo', quantos(acervo.length, 'mensagem', 'mensagens') + ', da mais nova à mais antiga.', volta); break;
    case 'trilhas': trilhasTela(); break; case 'series': seriesTela(); break; case 'temas': temasTela(); break; case 'momentos': momentosTela(volta); break; case 'textos': textosTela(volta); break; case 'lista': listaTela(); break; case 'sobre': sobreTela(); break;
    case 'trilha': { const t = trilha(arg); t ? cursoTela(fila('c-' + arg), t[4], t[3], t[6]) : nada(); break; }
    case 'serie': { const s = serie(arg); s ? cursoTela(fila('s-' + arg), s[4], s[3]) : nada(); break; }
    case 'tema': { const k = tema(arg); k >= 0 ? temaTela(k) : nada(); break; }
    case 'livro': { const m = arg.match(/^(.*?)(?:-(\d+))?$/), k = info.livros.findIndex(b => slug(b) === m[1]) >= 0 ? info.livros.findIndex(b => slug(b) === m[1]) : info.livros.findIndex(b => slug(b) === arg); if (k < 0) { nada(); break; } const cap = m[2] && slug(info.livros[k]) === m[1] ? +m[2] : 0; acervoTela({ livro: k, cap }, info.livros[k] + (cap ? ' ' + cap : ''), 'Mensagens que citam este texto, no vídeo ou por escrito.', volta); break; }
    case 'x': textoTela(+arg); break;
    case 'busca': { let q = ''; try { q = decodeURIComponent(arg); } catch { q = arg; } q = q.trim(); if (!q) buscaVazia(); else { const ex = /^["“”].*["“”]$/.test(q); busca(ex ? q.slice(1, -1) : q, ex, volta); } break; }
    default: nada();
  }
  for (const a of $$('.topo nav a, .barra a, .minha')) { const x = a.getAttribute('href').slice(1); a.toggleAttribute('aria-current', x === r || x === 'trilhas' && r === 'trilha' || x === 'series' && r === 'serie' || x === '' && r === ''); if (a.hasAttribute('aria-current')) a.setAttribute('aria-current', 'page'); }
}
function rota(ev) {
  const h = location.hash.slice(1), op = proximo; proximo = {}; const mesmaMsg = sala && h.match(/^m-(\d+)-(\d+)-(\d+)$/);
  if (mesmaMsg && +mesmaMsg[1] === sala.c.i && atual) { const j = +mesmaMsg[2], s = +mesmaMsg[3]; if (j !== sala.j) { toca(j, s, true); if (sala.pacote) pintaFalas('', null, s); } else Player.vaiPara(s, true); if (!largo.matches) scrollTo({ top: 0 }); return; }
  if (atual != null) voltas.set(atual, { y: scrollY, estado }); const volta = ev?.type === 'popstate' || op.volta ? voltas.get(h) : null; atual = h;
  const alvo = volta ? volta.y : 0; scrollTo({ top: scrollY, behavior: 'instant' }); // para uma rolagem suave que ainda esteja correndo
  const faz = () => { desenha(h, op, volta?.estado); encaixa(); corpo.classList.toggle('tem-mini', !$('#vaga') && !!Player.item); scrollTo({ top: alvo, behavior: 'instant' }); if (sala && !volta && !largo.matches && /^m-\d+-[a-z]+$/.test(h)) trocaAba(sala.foco, sala[sala.foco]); setas(); };
  const capa = op.de?.querySelector?.('.capa');
  if (document.startViewTransition && !calma.matches && !op.seco) {
    if (capa) capa.style.viewTransitionName = 'capa';
    const t = document.startViewTransition(() => { if (capa) capa.style.viewTransitionName = ''; faz(); if (capa && $('#vaga')) Player.palco.style.viewTransitionName = 'capa'; });
    t.ready.catch(() => {}); t.updateCallbackDone.catch(e => console.error(e)); t.finished.catch(() => {}).finally(() => { Player.palco.style.viewTransitionName = ''; });
  } else faz();
  if (ev) tela.focus({ preventScroll: true });
}

// ==================== GESTOS ====================
const setas = (em = document) => $$('.corre', em).forEach(c => { const f = $('.faixa-corre', c); const p = () => { const [a, b] = $$('.seta', c); a.disabled = f.scrollLeft < 4; b.disabled = f.scrollLeft > f.scrollWidth - f.clientWidth - 4; }; p(); if (!f.dataset.liga) { f.dataset.liga = 1; f.addEventListener('scroll', p, { passive: true }); } });
document.addEventListener('click', e => {
  const t = e.target;
  const a = t.closest('a[href^="#"]');
  if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
    e.preventDefault(); if (a.matches('.pula')) { tela.focus(); return; }
    if (a.dataset.fila != null) filaAtual = a.dataset.fila || filaAtual; else if (a.dataset.toca != null && !sala) filaAtual = null;
    vai(a.getAttribute('href').slice(1), { toca: a.dataset.toca != null || a.id === 'mini-volta', veio: a.dataset.veio, de: a }); return;
  }
  const s = t.closest('.seta'); if (s) { const f = $('.faixa-corre', s.parentNode); f.scrollBy({ left: +s.dataset.anda * f.clientWidth * .85, behavior: calma.matches ? 'auto' : 'smooth' }); return; }
  const v = t.closest('[data-vive]'); if (v) { const li = v.closest('li'), ja = li.classList.contains('aberta') && !vivao.matches; $$('.vive-lista > li').forEach(x => { x.classList.remove('aberta'); $('button', x).setAttribute('aria-expanded', 'false'); }); if (!ja) { li.classList.add('aberta'); v.setAttribute('aria-expanded', 'true'); fotoVive(); if (!vivao.matches) { const y = li.getBoundingClientRect().top; if (y < 60) scrollBy({ top: y - 70 }); } } return; }
  const sv = t.closest('[data-salva]'); if (sv) { const on = alternaSalva(+sv.dataset.salva); $$(`[data-salva="${sv.dataset.salva}"]`).forEach(b => { b.setAttribute('aria-pressed', on); $('use', b).setAttribute('href', on ? '#i-lista-cheia' : '#i-lista'); const x = $('span', b); if (x) x.textContent = on ? 'Na sua lista' : 'Salvar na lista'; }); recado(on ? 'Salva na sua lista' : 'Tirada da sua lista'); return; }
  const vs = t.closest('[data-vista]'); if (vs) { alternaVista(+vs.dataset.vista); pintaVista(+vs.dataset.vista); return; }
  if (!sala) return;
  const ab = t.closest('[data-aba]'); if (ab) { trocaAba(...ab.dataset.aba.split('-')); return; }
  const gr = t.closest('[data-grav]'); if (gr) { toca(+gr.dataset.grav, 0, true); if (sala.pacote) pintaFalas('', null, 0); return; }
  const sg = t.closest('[data-seg]'); if (sg) { const j = sg.dataset.grav0 != null ? 0 : sg.dataset.grav1 != null ? +sg.dataset.grav1 : sala.j; pula(j, +sg.dataset.seg); return; }
  const fr = t.closest('#falas [data-s]'); if (fr && !String(getSelection())) { pula(sala.j, +fr.dataset.s); return; }
  const tx = t.closest('[data-tx]'); if (tx) { abreTexto(+tx.dataset.tx); return; }
  const ir = t.closest('[data-ir]'); if (ir && sala.achados.length) { sala.aqui = (sala.aqui + +ir.dataset.ir + sala.achados.length) % sala.achados.length; placar($('#achar').value); levaAchado(); return; }
  const ti = t.closest('[data-tira]'); if (ti) { G.n[sala.c.i].splice(+ti.dataset.tira, 1); grava(); pintaNotas(); return; }
  if (t.closest('[data-tenta]')) { toca(sala.j, Player.pos, true); return; }
  if (sala && t.closest('.espera')) { if (Player.previa) { if (!t.closest('a')) $('#tapa-ver').click(); return; } const b = t.closest('[data-de]'); toca(sala.j, b ? +b.dataset.de : Player.pos, true); return; }
  if (t.closest('#envia')) { const s = Math.floor(Player.pos), m = [...sala.c.m].reverse().find(m => sala.j === 0 && m[0] <= s); compartilha(`${m && s > 30 ? m[1] + '\n' : ''}${sala.c.t}, Pr. Gilberto Camilo`, linkDe(sala.c.i, s > 30 ? s : 0, sala.j)); return; }
  if (t.closest('#leva-notas')) { compartilha(`Minhas anotações: ${sala.c.t}\n\n${G.n[sala.c.i].map(n => tempo(n[0]) + ' ' + n[1]).join('\n')}\n`, linkDe(sala.c.i)); return; }
});
function pula(j, s) { sala.solta = 0; if (j !== sala.j) { toca(j, s, true); if (sala.pacote) pintaFalas('', null, s); } else if (Player.vivo) Player.vaiPara(s, true); else toca(j, s, true); if (Player.item?.fechado || Player.previa) { const a = $('#tapa-ver'); if (a && !Player.previa) a.href = youtube(sala.c.r[j][0], s); } }
async function compartilha(t, u) { if (toque.matches && navigator.share) { try { await navigator.share({ text: t, url: u }); return; } catch (e) { if (e.name === 'AbortError') return; } } window.open(zap(t + '\n' + u), '_blank', 'noopener'); }
document.addEventListener('submit', e => {
  if (e.target.id === 'procura') { e.preventDefault(); const q = campo.value.trim(); if (q) { campo.blur(); vai('busca-' + encodeURIComponent(q)); } }
  if (e.target.id === 'dentro') { e.preventDefault(); if (sala.achados.length) { sala.aqui = (sala.aqui + 1) % sala.achados.length; placar($('#achar').value); levaAchado(); } }
  if (e.target.id === 'nova-nota') { e.preventDefault(); const c = $('#nota'), v = c.value.trim(); if (!v) { c.focus(); return; } const l = G.n[sala.c.i] ??= []; l.push([Math.floor(Player.pos), v, Date.now()]); l.sort((a, b) => a[0] - b[0]); grava(); c.value = ''; pintaNotas(); recado('Anotação guardada neste aparelho'); }
});
let espAchar; document.addEventListener('input', e => { if (e.target.id !== 'achar') return; clearTimeout(espAchar); espAchar = setTimeout(() => { const q = e.target.value.trim(); if (sala?.pacote) pintaFalas(q.length > 1 ? q : ''); }, 300); });
document.addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey) return; const n = e.target, escreve = n.matches?.('input:not([type=range]):not([type=checkbox]), textarea, select');
  if (e.key === '/' && !escreve) { e.preventDefault(); ($('#q1') || campo).focus(); return; }
  if (n.matches?.('[role=tab]') && /^Arrow(Left|Right)$/.test(e.key)) { const l = $$('[role=tab]', n.parentNode), k = (l.indexOf(n) + (e.key === 'ArrowRight' ? 1 : -1) + l.length) % l.length; l[k].focus(); l[k].click(); e.preventDefault(); return; }
  if (escreve || !sala || !Player.item) return;
  if (e.key === ' ' && n.closest?.('button, a, summary, [role=tab]')) return;
  const f = { ' ': Player.alterna, k: Player.alterna, j: () => Player.vaiPara(Player.pos - 10), l: () => Player.vaiPara(Player.pos + 10), ArrowLeft: () => Player.vaiPara(Player.pos - 5), ArrowRight: () => Player.vaiPara(Player.pos + 5), m: Player.mudaMudo, f: Player.cheia, c: Player.mudaLegenda, t: () => $('[data-p=cinema]').click() }[e.key];
  if (f) { e.preventDefault(); f(); }
});
// quem rola a transcrição com a mão manda; o acompanhamento volta depois
for (const n of ['wheel', 'touchmove']) document.addEventListener(n, () => { if (sala) sala.solta = performance.now(); }, { passive: true });
addEventListener('scroll', () => { $('#topo').classList.toggle('desceu', scrollY > 40); }, { passive: true });
addEventListener('resize', () => { encaixa(); setas(); }); largo.addEventListener('change', () => { encaixa(); pintaAbas(); });
new ResizeObserver(() => { if ($('#vaga')) encaixa(); }).observe(corpo);
addEventListener('hashchange', e => { if (location.hash.slice(1) !== atual) rota(e); }); addEventListener('popstate', e => { if (location.hash.slice(1) !== atual) rota(e); });
addEventListener('pagehide', () => { if (Player.item && Player.pos > 5 && Player.dur) { G.p[Player.item.m] = [Math.floor(Player.pos), Math.floor(Player.dur), Date.now(), Player.item.j]; grava(); } });
// brilho que segue o ponteiro nas capas
document.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const c = e.target.closest?.('.cartaz'); if (!c) return; const r = c.getBoundingClientRect(); c.style.setProperty('--mx', ((e.clientX - r.left) / r.width).toFixed(3)); c.style.setProperty('--my', ((e.clientY - r.top) / r.height).toFixed(3)); }, { passive: true });

// ==================== PARTIDA ====================
(async () => {
  try {
    const [a, i, t] = await Promise.all([pega('acervo'), pega('indice'), pega('textos')]);
    acervo = a; info = i[0]; textos = t; for (const c of a) por.set(c.i, c); Capa.define(info.arte); Busca.prepara(info); history.scrollRestoration = 'manual'; rota(); raiz.classList.add('pronto');
  } catch (e) { console.error(e); tela.innerHTML = '<section class="cab-pag"><div class="cab-txt"><h1>Não carregou</h1><p class="sub">Verifique a internet e abra a página de novo.</p></div></section>'; }
})();
}
