// Player: o vídeo vem do YouTube pelo player oficial deles, com os nossos comandos embaixo.
// O #palco nunca sai do lugar na página (mover o vídeo no documento faria ele recomeçar); só muda de posição e tamanho.
const Player = (() => {
  const $ = (s, em = document) => em.querySelector(s);
  const palco = $('#palco'), tapa = $('#tapa');
  const tempoTxt = s => { s = Math.max(0, Math.floor(s)); const d = n => String(n).padStart(2, '0'); return (s >= 3600 ? Math.floor(s / 3600) + ':' + d(Math.floor(s % 3600 / 60)) : Math.floor(s / 60)) + ':' + d(s % 60); };
  const icone = (b, i) => b.querySelector('use').setAttribute('href', '#i-' + i);
  const previa = !!(window.claude || /claude(usercontent)?\.(ai|com)$/.test(location.hostname));  // na prévia do Claude o YouTube não abre
  const semCheia = !(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  const ouvintes = {}, avisa = (n, ...a) => (ouvintes[n] || []).forEach(f => f(...a));

  let yt = null, api = null, pronto = false, item = null, dur = 0, pos = 0, tocando = false, laco = 0, pedido = null, arrasta = false, salvo = 0;
  let volume = 100, mudo = false, vel = 1, legenda = false, legDe = '';

  function chamaApi() {
    return api ??= new Promise((ok, nao) => {
      if (window.YT?.Player) return ok();
      window.onYouTubeIframeAPIReady = ok;
      const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => nao(Error('sem YouTube')); document.head.append(s);
      setTimeout(() => nao(Error('YouTube demorou')), 15000);
    }).catch(e => { api = null; throw e; });
  }

  // item: { m: mensagem, j: gravação, v: id do vídeo, trechos: [[seg, título]] }
  async function abre(novo, { seg = 0, toca = false } = {}) {
    const mesmo = item && item.v === novo.v && yt && pronto;
    item = novo; pos = seg; salvo = 0; palco.hidden = false; tapa.hidden = true; tapa.className = 'tapa'; tapa.replaceChildren();
    palco.classList.remove('fim'); palco.classList.toggle('fechado', !!novo.fechado || previa);
    dur = novo.dur; pinta(); riscaTrechos();
    if (novo.fechado || previa && toca) { solta(); avisa('fora', novo, previa); return; }
    if (mesmo) { vaiPara(seg || pos, toca); return; }
    if (!toca) { solta(); avisa('espera', novo, seg); if (!previa) chamaApi().catch(() => {}); return; } // a nossa capa; o YouTube só entra quando a pessoa dá play
    pedido = { v: novo.v, seg, toca };
    if (yt && pronto) { carrega(); return; }
    palco.classList.add('carregando');
    try { await chamaApi(); } catch { palco.classList.remove('carregando'); if (item === novo) avisa('erro', novo, 0); return; }
    if (yt || item !== novo && !pedido) return;
    if (!$('#yt')) { const d = document.createElement('div'); d.id = 'yt'; $('.quadro', palco).prepend(d); }
    const p = pedido;
    yt = new YT.Player('yt', {
      videoId: p.v, width: '100%', height: '100%',
      playerVars: { autoplay: p.toca ? 1 : 0, start: Math.floor(p.seg) || undefined, controls: semCheia ? 1 : 0, rel: 0, playsinline: 1, iv_load_policy: 3, fs: semCheia ? 1 : 0, disablekb: 0, hl: 'pt-BR', origin: location.origin },
      events: { onReady, onStateChange, onError: e => { palco.classList.remove('carregando'); avisa('erro', item, e.data); }, onPlaybackRateChange: e => { vel = e.data; pinta(); }, onApiChange: () => poeLegenda() },
    });
    pedido = { ...p, feito: true };
  }
  function onReady() {
    pronto = true; palco.classList.remove('carregando'); const f = yt.getIframe(); f.title = 'Vídeo da mensagem'; f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    yt.setVolume(volume); if (mudo) yt.mute(); if (vel !== 1) yt.setPlaybackRate(vel);
    if (pedido && !pedido.feito) carrega(); else if (pedido?.toca) yt.playVideo();
    pedido = null; roda();
  }
  function carrega() { const p = pedido; pedido = null; palco.classList.remove('carregando'); yt[p.toca ? 'loadVideoById' : 'cueVideoById']({ videoId: p.v, startSeconds: Math.floor(p.seg) || 0 }); if (vel !== 1) setTimeout(() => yt?.setPlaybackRate?.(vel), 400); roda(); }
  function onStateChange(e) {
    const s = e.data; tocando = s === 1 || s === 3 && tocando;
    if (s === 1) { palco.classList.remove('fim'); tapa.hidden = true; const d = yt.getDuration(); if (d) dur = d; if (legDe !== item?.v) { legDe = item?.v; poeLegenda(legenda); setTimeout(poeLegenda, 900); } }
    if (s === 0) { tocando = false; palco.classList.add('fim'); avisa('fim', item); }
    pinta(); avisa('estado', tocando); roda();
  }
  function solta() { if (yt) { try { yt.destroy(); } catch {} } yt = null; legDe = ''; pronto = false; tocando = false; pinta(); }

  // ---- relógio
  function roda() { if (!laco) laco = requestAnimationFrame(passo); }
  let ultimaPintura = 0;
  function passo(t) {
    laco = 0; if (!yt || !pronto) return;
    if (t - ultimaPintura > 120) {
      ultimaPintura = t; const p = yt.getCurrentTime?.();
      if (p != null && !arrasta && (p > 0 || tocando)) { pos = p; pinta(true); avisa('tempo', pos, item); if (tocando && Math.abs(pos - salvo) > 5) { salvo = pos; avisa('guarda', item, pos, dur); } }
    }
    if (tocando) roda(); else setTimeout(roda, 300);
  }

  // ---- comandos
  function alterna() { if (!yt || !pronto) { avisa('quer', item); return; } if (tocando) yt.pauseVideo(); else yt.playVideo(); }
  function vaiPara(s, toca = tocando) {
    s = Math.max(0, Math.min(s, (dur || 1e9) - 1)); pos = s; pinta(true); avisa('tempo', pos, item);
    if (yt && pronto) { yt.seekTo(s, true); if (toca) yt.playVideo(); }
  }
  const VELS = [1, 1.25, 1.5, 1.75, 2, .75];
  function mudaVel() { vel = VELS[(VELS.indexOf(vel) + 1) % VELS.length]; yt?.setPlaybackRate?.(vel); pinta(); avisa('ajuste', { vel }); }
  function mudaVolume(v) { volume = v; mudo = v === 0; if (yt && pronto) { yt.setVolume(v); mudo ? yt.mute() : yt.unMute(); } pinta(); avisa('ajuste', { volume }); }
  function mudaMudo() { mudo = !mudo; if (!mudo && !volume) volume = 60; if (yt && pronto) { mudo ? yt.mute() : yt.unMute(); yt.setVolume(volume); } pinta(); }
  // legenda automática do YouTube: começa desligada; o módulo dela só carrega depois que o vídeo toca
  function poeLegenda(carregaModulo) {
    if (!yt || !pronto) return;
    try { if (carregaModulo === true) yt.loadModule?.('captions'); yt.setOption?.('captions', 'track', legenda ? { languageCode: 'pt' } : {}); } catch {}
  }
  function mudaLegenda() { if (el.legenda.hidden) return; legenda = !legenda; poeLegenda(legenda); pinta(); avisa('ajuste', { legenda }); }
  async function cheia() {
    const el = document.fullscreenElement || document.webkitFullscreenElement;
    if (el) return (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    if (semCheia) { palco.classList.toggle('falsa-cheia'); document.documentElement.classList.toggle('trava', palco.classList.contains('falsa-cheia')); return; }
    try { await (palco.requestFullscreen || palco.webkitRequestFullscreen).call(palco); await screen.orientation?.lock?.('landscape'); } catch {}
  }

  // ---- desenho dos comandos
  const el = { barra: $('#tempo'), trechos: $('#cortes'), agora: $('#agora'), total: $('#total'), vel: $('#vel'), volume: $('#volume'), em: $('#agora-em'), balao: $('#balao'), toca: $('[data-p=toca]'), mudo: $('[data-p=mudo]'), cheia: $('[data-p=cheia]'), legenda: $('[data-p=legenda]') };
  function pinta(so) {
    const f = dur ? Math.min(1, pos / dur) : 0;
    palco.style.setProperty('--f', f); el.agora.textContent = tempoTxt(pos); el.barra.setAttribute('aria-valuenow', Math.round(f * 100)); el.barra.setAttribute('aria-valuetext', tempoTxt(pos) + ' de ' + tempoTxt(dur));
    const ts = item?.trechos || []; let k = -1; for (let i = 0; i < ts.length; i++) if (ts[i][0] <= pos + .5) k = i;
    const nome = k >= 0 ? ts[k][1] : ''; if (el.em.textContent !== nome) el.em.textContent = nome;
    if (so) return;
    el.total.textContent = tempoTxt(dur); el.vel.textContent = String(vel).replace('.', ',') + 'x'; el.volume.value = mudo ? 0 : volume; el.volume.style.setProperty('--v', (mudo ? 0 : volume) + '%');
    icone(el.toca, tocando ? 'pausa' : 'toca'); el.toca.setAttribute('aria-label', tocando ? 'Pausar' : 'Tocar'); icone(el.mudo, mudo || !volume ? 'mudo' : 'som'); el.mudo.setAttribute('aria-label', mudo ? 'Ligar o som' : 'Tirar o som');
    el.legenda.hidden = item?.leg === false; el.legenda.setAttribute('aria-pressed', legenda);
    palco.classList.toggle('tocando', tocando);
  }
  // a linha do tempo é cortada nos melhores momentos
  function riscaTrechos() {
    const ts = (item?.trechos || []).filter(t => t[0] > 5 && t[0] < dur - 5).map(t => t[0]), cortes = [0, ...ts, dur || 1];
    el.trechos.innerHTML = cortes.slice(0, -1).map((a, i) => { const b = cortes[i + 1], d = dur || 1; return `<i style="--a:${(a / d).toFixed(5)};--b:${(b / d).toFixed(5)}"></i>`; }).join('');
  }
  const naBarra = e => { const r = el.barra.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); };
  function balao(f) { const s = f * dur, ts = item?.trechos || []; let n = ''; for (const t of ts) if (t[0] <= s) n = t[1]; el.balao.hidden = false; el.balao.textContent = tempoTxt(s) + (n ? '  ' + n : ''); el.balao.style.left = `clamp(70px, ${f * 100}%, calc(100% - 70px))`; }
  el.barra.addEventListener('pointerdown', e => { arrasta = true; el.barra.setPointerCapture(e.pointerId); const f = naBarra(e); pos = f * dur; pinta(true); balao(f); });
  el.barra.addEventListener('pointermove', e => { const f = naBarra(e); if (arrasta) { pos = f * dur; pinta(true); } if (arrasta || e.pointerType === 'mouse') balao(f); });
  el.barra.addEventListener('pointerup', e => { if (!arrasta) return; arrasta = false; const s = naBarra(e) * dur; if (e.pointerType !== 'mouse') el.balao.hidden = true; if (yt && pronto) vaiPara(s, true); else avisa('quer', item, s); });
  el.barra.addEventListener('pointerleave', () => { if (!arrasta) el.balao.hidden = true; });
  el.barra.addEventListener('keydown', e => { const p = { ArrowLeft: -5, ArrowRight: 5, PageDown: -60, PageUp: 60 }[e.key]; if (p) { e.preventDefault(); e.stopPropagation(); vaiPara(pos + p); } if (e.key === 'Home') { e.preventDefault(); vaiPara(0); } });
  el.volume.addEventListener('input', () => mudaVolume(+el.volume.value));
  palco.addEventListener('click', e => {
    const b = e.target.closest('[data-p]'); if (!b) return;
    ({ toca: alterna, volta: () => vaiPara(pos - 10), vai: () => vaiPara(pos + 10), vel: mudaVel, mudo: mudaMudo, legenda: mudaLegenda, cheia, cinema: () => avisa('cinema'), encerra: () => { encerra(); avisa('encerrou'); } })[b.dataset.p]?.();
  });
  const trocaCheia = () => { const on = !!(document.fullscreenElement || document.webkitFullscreenElement); palco.classList.toggle('cheia', on); icone(el.cheia, on ? 'sai' : 'cheia'); el.cheia.setAttribute('aria-label', on ? 'Sair da tela cheia' : 'Tela cheia'); if (!on) avisa('encaixa'); };
  document.addEventListener('fullscreenchange', trocaCheia); document.addEventListener('webkitfullscreenchange', trocaCheia);

  if (semCheia) el.cheia.hidden = true; // no iPhone a tela cheia fica nos botões do próprio YouTube
  function encerra() { if (item && yt && pos > 5) avisa('guarda', item, pos, dur); solta(); item = null; palco.hidden = true; palco.className = ''; }
  function pausa() { if (yt && pronto && tocando) yt.pauseVideo(); }

  return {
    abre, vaiPara, alterna, pausa, encerra, cheia, mudaVel, mudaMudo, mudaVolume, mudaLegenda, palco, tapa, previa,
    ao(n, f) { (ouvintes[n] ??= []).push(f); },
    ajusta(o) { if (o.vel) vel = o.vel; if (o.volume != null) volume = o.volume; if (o.legenda != null) legenda = o.legenda; pinta(); },
    get item() { return item; }, get pos() { return pos; }, get dur() { return dur; }, get tocando() { return tocando; }, get volume() { return volume; }, get vivo() { return !!yt; },
    tempoTxt,
  };
})();
