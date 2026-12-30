// Monta a capa de uma mensagem. ARTE e os letreiros vêm prontos do acervo.
const Capa = (() => {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let artes = {}, pasta = 'arte/';
  const estilo = (a, r) => {
    const A = artes[a], c = A.r[r] || A.r[0];
    return `--art:url(${pasta}s/${a}.webp);--x:${c[1]}%;--y:${c[2]}%;--z:${c[3]};--cor:${A.cor};--campo:${A.campo};--sobre:${A.sobre};--tinta:${A.tinta};--l:${A.l}%`;
  };
  // c.v = [arte, recorte, tipo, linhas, nome da série]; linha = [texto, largura, tamanho]
  function html(v, mais = '') {
    const [a, r, k, ls, pre] = v, A = artes[a], c = A.r[r] || A.r[0];
    const alto = ls.reduce((n, l) => n + l[2] * .8, 0);
    return `<span class="capa k-${k} z-${c[0]}${c[4] ? ' vira' : ''}${A.tinta !== '#fff' ? ' clara' : ''}${pre ? ' tem-pre' : ''}${mais}" style="${estilo(a, r)}${k === 'c' ? `;--janela:${Math.max(30, Math.min(66, Math.round((150 - alto - 20) / 1.5)))}%` : ''}" aria-hidden="true"><span class="capa-foto"></span>${pre ? `<span class="capa-pre">${esc(pre)}</span>` : ''}<span class="capa-letra">${ls.map(([t, w, s]) => `<span${/[ÀÁÂÃÉÊÍÓÔÕÚ]/.test(t) ? ' class="ac"' : ''} style="--w:${w};--s:${s}">${esc(t)}</span>`).join('')}</span></span>`;
  }
  return { html, estilo, define(a, p) { artes = a; if (p) pasta = p; }, arte: a => artes[a] };
})();
