// Busca nas falas. O índice fica em fatias alfabéticas (dados/i0.json ...): cada linha é [palavra, quantas vezes, posições].
// As posições contam as palavras de todas as transcrições em sequência; "rec" diz onde começa cada gravação.
const Busca = (() => {
  const guardados = {};
  // lê um arquivo de dados uma vez só
  function pega(nome) {
    return guardados[nome] ??= fetch('dados/' + nome + '.json' + (window.VERSAO ? '?v=' + VERSAO : ''))
      .then(r => { if (!r.ok) throw Error('Arquivo ' + nome + ': ' + r.status); return r.json(); })
      .catch(e => { delete guardados[nome]; throw e; });
  }

  let info, vazias;
  function prepara(i) { info = i; vazias = new Set(i.stop); }

  const limpa = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const palavras = s => limpa(s).match(/[a-z0-9]+/g) || [];

  // posições gravadas como diferenças, em grupos de 5 bits
  const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const VALOR = new Uint8Array(128);
  for (let i = 0; i < 64; i++) VALOR[LETRAS.charCodeAt(i)] = i;
  function abre(s) {
    const l = []; let p = 0, v = 0, d = 0;
    for (let i = 0; i < s.length; i++) {
      const c = VALOR[s.charCodeAt(i)];
      v |= (c & 31) << d;
      if (c & 32) d += 5; else { p += v; l.push(p); v = 0; d = 0; }
    }
    return l;
  }

  // em que fatia a palavra estaria
  function fatia(w) {
    let a = 0, b = info.ini.length - 1;
    while (a < b) { const m = (a + b + 1) >> 1; if (info.ini[m] <= w) a = m; else b = m - 1; }
    return a;
  }
  const lidas = {};
  async function termos(k) { return lidas[k] ??= new Map((await pega('i' + k)).map(t => [t[0], t])); }

  // plural e singular
  function formas(w) {
    const f = new Set([w]);
    if (w.length > 2) {
      f.add(w + 's');
      if (/s$/.test(w)) f.add(w.slice(0, -1));
      if (/[rzs]$/.test(w)) f.add(w + 'es');
      if (/[rz]es$/.test(w)) f.add(w.slice(0, -2));
      if (/ao$/.test(w)) { f.add(w.slice(0, -2) + 'oes'); f.add(w.slice(0, -2) + 'aes'); }
      if (/oes$|aes$/.test(w)) f.add(w.slice(0, -3) + 'ao');
      if (/l$/.test(w)) f.add(w.slice(0, -1) + 'is');
      if (/[aeou]is$/.test(w)) f.add(w.slice(0, -2) + 'l');
      if (/m$/.test(w)) f.add(w.slice(0, -1) + 'ns');
      if (/ns$/.test(w)) f.add(w.slice(0, -2) + 'm');
    }
    return [...f];
  }
  // diferença de letras entre duas palavras, até um limite
  function distancia(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return 9;
    let ant = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const l = [i]; let menor = i;
      for (let j = 1; j <= b.length; j++) {
        l[j] = Math.min(ant[j] + 1, l[j - 1] + 1, ant[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (l[j] < menor) menor = l[j];
      }
      if (menor > max) return 9;
      ant = l;
    }
    return ant[b.length];
  }

  // acha as posições de uma palavra: ela mesma, plural, começo igual ou grafia parecida
  async function acha(w, seco) {
    const achadas = [];
    for (const f of formas(w)) { const t = (await termos(fatia(f))).get(f); if (t) achadas.push(t); }
    let modo = 'igual';
    if (!achadas.length && !seco && w.length > 2) {
      const lista = [];
      for (let k = fatia(w), n = 0; k < info.ini.length && n < 3 && (n === 0 || info.ini[k].startsWith(w)); k++, n++)
        for (const t of (await termos(k)).values()) if (t[0].startsWith(w)) lista.push(t);
      lista.sort((a, b) => b[1] - a[1]);
      if (lista.length) { modo = 'comeco'; achadas.push(...lista.slice(0, 12)); }
      else {
        const max = w.length < 7 ? 1 : 2; let melhor = null, nota = 9;
        const ks = new Set([fatia(w), fatia(w.slice(0, 2)), fatia(w.slice(0, 3))]);
        for (const k of ks) for (const t of (await termos(k)).values()) {
          if (t[1] < 3 || t[0].length < w.length - 1 || t[0][0] !== w[0]) continue;
          const d = distancia(w, t[0], max); if (d > max) continue;
          const n = d - Math.log10(t[1]) / 8; if (n < nota) { nota = n; melhor = t; }
        }
        if (melhor) { modo = 'parecida'; achadas.push(melhor); }
      }
    }
    let pos = achadas.length === 1 ? abre(achadas[0][2]) : [];
    if (achadas.length > 1) { for (const t of achadas) for (const p of abre(t[2])) pos.push(p); pos.sort((a, b) => a - b); }
    return { w, modo, formas: achadas.map(t => t[0]), pos };
  }

  const perto = (l, x) => { // índice do valor mais próximo de x
    let a = 0, b = l.length - 1;
    while (a < b) { const m = (a + b) >> 1; if (l[m] < x) a = m + 1; else b = m; }
    return a > 0 && x - l[a - 1] <= Math.abs(l[a] - x) ? a - 1 : a;
  };
  function gravacao(p) {
    const r = info.rec; let a = 0, b = r.length - 1;
    while (a < b) { const m = (a + b + 1) >> 1; if (r[m][2] <= p) a = m; else b = m - 1; }
    return a;
  }

  // junta as palavras: todas perto umas das outras (janela) ou na ordem exata. limites(p) devolve [gravação, começo, fim].
  function junta(ts, janela, exata, limites, guarda) {
    const base = ts.reduce((a, b) => (b.pos.length < a.pos.length ? b : a)), out = [];
    for (const p of base.pos) {
      let desvio = 0, ini = p, ok = true;
      const [g, de, ate] = limites(p), onde = guarda ? [p] : null;
      for (const t of ts) {
        if (t === base) continue;
        const alvo = p + t.lugar - base.lugar, q = t.pos[perto(t.pos, alvo)];
        const d = Math.abs(q - alvo);
        if (q < de || q >= ate || d > (exata ? 0 : janela)) { ok = false; break; }
        desvio += d; if (q < ini) ini = q;
        if (guarda) onde.push(q);
      }
      if (!ok) continue;
      const u = out[out.length - 1];
      if (u && u.g === g && ini - u.fim < 22) { // mesmo trecho
        if (desvio < u.d) { u.d = desvio; u.p = ini; }
        u.fim = Math.max(u.fim, p); if (guarda) u.onde.push(...onde);
        continue;
      }
      out.push({ g, p: ini, d: desvio, fim: p, onde });
    }
    return out;
  }
  const naGravacao = p => { const g = gravacao(p), r = info.rec; return [g, r[g][2], g + 1 < r.length ? r[g + 1][2] : Infinity]; };

  // procura e devolve os achados por mensagem, sem o texto ainda
  async function procura(q, exata) {
    const todas = palavras(q), ts = [];
    for (let i = 0; i < todas.length; i++) if (!vazias.has(todas[i])) ts.push({ w: todas[i], lugar: i });
    if (!ts.length) return { vazia: true, termos: [], msgs: [], total: 0 };
    const r = await Promise.all(ts.map(t => acha(t.w, exata)));
    r.forEach((t, i) => (t.lugar = ts[i].lugar));
    const fora = r.filter(t => !t.pos.length).map(t => t.w);
    let usa = r.filter(t => t.pos.length), achados = [], solto = false;
    if (usa.length && !(exata && fora.length)) {
      achados = junta(usa, 24, exata, naGravacao);
      if (!achados.length && !exata) achados = junta(usa, 90, false, naGravacao);
      while (!achados.length && !exata && usa.length > 1) { // tira a palavra mais comum e tenta de novo
        const comum = usa.reduce((a, b) => (b.pos.length > a.pos.length ? b : a));
        usa = usa.filter(t => t !== comum); solto = true; achados = junta(usa, 90, false, naGravacao);
      }
    }
    const por = new Map();
    for (const a of achados) {
      const [m, qual, ini] = info.rec[a.g];
      if (!por.has(m)) por.set(m, { m, achados: [] });
      por.get(m).achados.push({ qual, i: a.p - ini, d: a.d });
    }
    const msgs = [...por.values()];
    for (const x of msgs) {
      x.achados.sort((a, b) => a.d - b.d || a.qual - b.qual || a.i - b.i);
      x.nota = (usa.length > 1 ? 10 / (1 + x.achados[0].d / 5) : 0) + Math.log2(1 + x.achados.length) * 2;
    }
    return { termos: r, usa, fora, solto, msgs, total: achados.length, formas: new Set(usa.flatMap(t => t.formas)) };
  }

  // conta as palavras de cada linha para achar em que linha está uma posição
  const contas = new WeakMap();
  function linha(linhas, i) {
    let c = contas.get(linhas);
    if (!c) { let n = 0; c = linhas.map(l => { const a = n; if (l[1]) n += palavras(l[1]).length; return a; }); contas.set(linhas, c); }
    let a = 0, b = c.length - 1;
    while (a < b) { const m = (a + b + 1) >> 1; if (c[m] <= i) a = m; else b = m - 1; }
    while (a < linhas.length - 1 && !linhas[a][1]) a++;
    return a;
  }

  // procura dentro de uma transcrição já carregada. "usa" são os termos que vieram da busca geral.
  function noTexto(linhas, q, usa) {
    const tk = [], onde = new Map(); // tk: [linha, começo, fim]; onde: palavra -> posições
    linhas.forEach((l, k) => {
      if (l[1]) for (const m of l[1].matchAll(/[\p{L}\p{M}\p{N}]+/gu)) for (const w of palavras(m[0])) {
        if (!onde.has(w)) onde.set(w, []);
        onde.get(w).push(tk.length); tk.push([k, m.index, m.index + m[0].length]);
      }
    });
    let ts;
    if (usa?.length) ts = usa.map(t => ({ lugar: t.lugar, ws: t.formas }));
    else {
      const todas = palavras(q); ts = todas.map((w, i) => ({ w, lugar: i }));
      if (ts.some(t => !vazias.has(t.w))) ts = ts.filter(t => !vazias.has(t.w));
      for (const t of ts) { t.ws = formas(t.w).filter(w => onde.has(w)); if (!t.ws.length) t.ws = [...onde.keys()].filter(w => w.startsWith(t.w)); }
    }
    for (const t of ts) t.pos = t.ws.flatMap(w => onde.get(w) || []).sort((a, b) => a - b);
    const marcas = new Map(); let achados = [];
    if (ts.length && ts.every(t => t.pos.length)) {
      const tudo = () => [0, 0, Infinity];
      achados = junta(ts, 24, false, tudo, true); if (!achados.length) achados = junta(ts, 90, false, tudo, true);
    }
    achados.forEach((a, n) => {
      a.linha = tk[a.p][0];
      for (const p of new Set(a.onde)) { const [k, i, f] = tk[p]; if (!marcas.has(k)) marcas.set(k, []); marcas.get(k).push([i, f, n]); }
    });
    for (const [k, l] of marcas) { l.sort((a, b) => a[0] - b[0]); marcas.set(k, l.filter((m, i) => !i || m[0] >= l[i - 1][1])); }
    return { achados, marcas };
  }

  // divide um texto em pedaços [texto, marcado?] conforme as palavras procuradas
  function pedacos(texto, formas) {
    const out = []; let fim = 0;
    for (const m of texto.matchAll(/[\p{L}\p{M}\p{N}]+/gu)) {
      const w = limpa(m[0]).replace(/[^a-z0-9]/g, '');
      if (!formas.has(w)) continue;
      if (m.index > fim) out.push([texto.slice(fim, m.index), false]);
      out.push([m[0], true]); fim = m.index + m[0].length;
    }
    if (fim < texto.length) out.push([texto.slice(fim), false]);
    return out;
  }

  return { pega, prepara, limpa, palavras, abre, procura, linha, noTexto, pedacos, formas, vazia: w => vazias.has(w) };
})();
