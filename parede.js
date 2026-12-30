// Parede de capas da abertura (WebGL2). Parada, a câmera fica perto e uma luz passeia pelas capas.
// Numa busca, ela se afasta, mostra o acervo inteiro e acende as mensagens que falam do assunto.
function Parede(tela, op) {
  const gl = tela.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const N = op.total, COLS_ATLAS = 25, LINS_ATLAS = Math.ceil(N / COLS_ATLAS), calma = op.calma;
  const VS = `#version 300 es
  layout(location=0) in vec2 q; layout(location=1) in vec2 pos; layout(location=2) in vec2 cel; layout(location=3) in float luz; layout(location=4) in vec3 cor;
  uniform mat4 M; uniform vec2 desvio, foco; uniform float halo, tempo;
  out vec2 uv, canto; out vec3 mundo, tom; out float acesa, fundo;
  void main(){
    float perto = exp(-dot(pos - foco, pos - foco) / 14.);
    float t = halo > .5 ? 2.5 : 1. + luz * .34;
    vec3 p = vec3(pos + q * vec2(1., 1.5) * t, luz * 2.1 + perto * .34 - halo * .08);
    vec4 c = M * vec4(p, 1.); c.xy += desvio * c.w; gl_Position = c;
    uv = (cel + vec2(q.x * .492 + .5, .5 - q.y * .494)) / vec2(${COLS_ATLAS}., ${LINS_ATLAS}.);
    canto = q; mundo = p; tom = cor; acesa = luz; fundo = c.w;
  }`;
  const FS = `#version 300 es
  precision highp float; in vec2 uv, canto; in vec3 mundo, tom; in float acesa, fundo; out vec4 o;
  uniform sampler2D atlas; uniform vec2 foco; uniform float halo, ambiente, forca, alcance, nevoa;
  void main(){
    if (halo > .5) { float d = length(canto); float g = pow(max(0., 1. - d), 2.2) * acesa; o = vec4(tom * g * 1.05, 0.); return; }
    vec3 c = texture(atlas, uv).rgb;
    float d2 = dot(mundo.xy - foco, mundo.xy - foco), luz = exp(-d2 / alcance);
    vec3 quente = vec3(1., .95, .87);
    float b = smoothstep(.93, 1., max(abs(canto.x), abs(canto.y))) * (luz * .16 * forca + acesa * .14);
    vec3 r = c * (ambiente + luz * forca * quente) * (1. - acesa) + c * 1.24 * acesa + b * quente;
    r *= mix(1., exp(-max(0., fundo - nevoa) * .055), 1. - acesa);
    o = vec4(r, 1.);
  }`;
  const faz = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram();
  gl.attachShader(pr, faz(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, faz(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  const U = {}; for (const n of ['M', 'desvio', 'foco', 'halo', 'atlas', 'ambiente', 'forca', 'alcance', 'nevoa']) U[n] = gl.getUniformLocation(pr, n);

  // cada capa: posição na parede, célula no atlas, brilho e cor
  const pos = new Float32Array(N * 2), cel = new Float32Array(N * 2), luz = new Float32Array(N), alvo = new Float32Array(N), hora = new Float32Array(N), cor = new Float32Array(N * 3);
  op.cores.forEach((h, i) => { for (let k = 0; k < 3; k++) cor[i * 3 + k] = parseInt(h.slice(1 + k * 2, 3 + k * 2), 16) / 255; });
  for (let i = 0; i < N; i++) { cel[i * 2] = i % COLS_ATLAS; cel[i * 2 + 1] = Math.floor(i / COLS_ATLAS); }
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const buf = (loc, n, d, uso, div) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, uso); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(loc, div); return b; };
  buf(0, 2, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW, 0);
  const bPos = buf(1, 2, pos, gl.DYNAMIC_DRAW, 1); buf(2, 2, cel, gl.STATIC_DRAW, 1); const bLuz = buf(3, 1, luz, gl.DYNAMIC_DRAW, 1); buf(4, 3, cor, gl.STATIC_DRAW, 1);

  // atlas: primeiro o leve, depois o nítido em telas grandes
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  const carrega = async u => {
    const pega = async x => { const im = new Image(); im.decoding = 'async'; im.crossOrigin = 'anonymous'; im.src = x; await im.decode(); return im; };
    const im = op.avif === false ? await pega(u + '.webp') : await pega(u + '.avif').catch(() => pega(u + '.webp'));
    if (im.width > gl.getParameter(gl.MAX_TEXTURE_SIZE)) return;
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    pronta = true; if (!t0) t0 = performance.now(); if (calma) pede();
  };
  let pronta = false, t0 = 0;

  // ---- câmera
  const FOV = 34 * Math.PI / 180, GX = 2.09, GY = 3.09;
  let W = 1, H = 1, cols = 24, lins = 17, largo = true;
  function mede() {
    const r = tela.getBoundingClientRect(); if (!r.width) return;
    const d = Math.min(devicePixelRatio || 1, r.width < 700 ? 1.6 : 1.75); W = r.width; H = r.height;
    tela.width = Math.round(W * d); tela.height = Math.round(H * d); gl.viewport(0, 0, tela.width, tela.height);
    largo = W / H > 1.05; const forma = largo ? .64 * W / H : W / (H * .98);
    lins = Math.max(8, Math.round(Math.sqrt(N / (forma * GY / GX)))); cols = Math.ceil(N / lins);
    for (let i = 0; i < N; i++) { pos[i * 2] = (i % cols - (cols - 1) / 2) * GX; pos[i * 2 + 1] = ((lins - 1) / 2 - Math.floor(i / cols)) * GY; }
    gl.bindBuffer(gl.ARRAY_BUFFER, bPos); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos); if (calma) pede();
  }
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
  const pers = (f, a) => { const t = 1 / Math.tan(f / 2), n = .5, z = 220; return new Float32Array([t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0]); };
  const gx = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
  const gy = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
  const gz = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
  const mov = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
  const lerp = (a, b, k) => a + (b - a) * k, suave = k => k * k * k * (k * (k * 6 - 15) + 10);
  let M = mov(0, 0, 0), desvio = [0, 0];

  // ---- estado
  let modo = 0, vai = 0, ativo = false, quadro = 0, ultimo = 0, rato = null, foco = [0, 0], tempo = 0, sob = -1;
  function camera(k, t) {
    const a = W / H, e = suave(k);
    const longe = Math.max(lins * GY / 2 / Math.tan(FOV / 2) * 1.03, cols * GX / 2 / (Math.tan(FOV / 2) * a * (largo ? .62 : 1)) * 1.02);
    const perto = largo ? 25 : 27, d = lerp(perto, longe, e);
    // passeio lento sobre a parede
    const ax = Math.max(0, cols * GX / 2 - perto * Math.tan(FOV / 2) * a * 1.15), ay = Math.max(0, lins * GY / 2 - perto * Math.tan(FOV / 2) * 1.35);
    const px = Math.sin(t * .021 + .6) * ax * .9, py = Math.cos(t * .016 + .3) * ay * .85;
    const rx = rato ? (rato[0] / W - .5) : 0, ry = rato ? (rato[1] / H - .5) : 0;
    const v = mul(mov(0, 0, -d), mul(gx(lerp(largo ? -.36 : -.3, 0, e) + ry * .05), mul(gy(lerp(largo ? .3 : .16, 0, e) + rx * .07), mul(gz(lerp(largo ? .1 : .07, 0, e)), mov(lerp(-px, 0, e), lerp(-py, 0, e), 0)))));
    M = mul(pers(FOV, a), v); desvio = [largo ? .37 * e : 0, largo ? 0 : .0];
  }
  // ponto da tela -> ponto da parede (plano z = 0)
  function naParede(x, y) {
    const nx = x / W * 2 - 1 - desvio[0], ny = 1 - y / H * 2 - desvio[1];
    const a = M[0] - nx * M[3], b = M[4] - nx * M[7], c = nx * M[15] - M[12], d = M[1] - ny * M[3], e = M[5] - ny * M[7], f = ny * M[15] - M[13], det = a * e - b * d;
    return [(c * e - b * f) / det, (a * f - c * d) / det];
  }
  function qual(p) {
    const c = Math.round(p[0] / GX + (cols - 1) / 2), l = Math.round((lins - 1) / 2 - p[1] / GY), i = l * cols + c;
    return c < 0 || c >= cols || l < 0 || i < 0 || i >= N ? -1 : i;
  }

  function desenha(agora) {
    quadro = 0; if (!ativo) return;
    const dt = Math.min(.05, (agora - ultimo) / 1000 || .016); ultimo = agora; tempo += calma ? 0 : dt;
    vai += calma ? modo - vai : (modo - vai) * (1 - Math.exp(-dt * 1.9)); if (Math.abs(modo - vai) < .0005) vai = modo;
    camera(vai, tempo);
    // a luz: segue o ponteiro; sem ponteiro, passeia sozinha
    const e = suave(vai), auto = [W * (largo ? .66 : .5) + Math.sin(tempo * .33) * W * .26, H * (largo ? .45 : .27) + Math.sin(tempo * .47 + 1) * H * .16];
    const p = naParede(...(rato || auto)), s = calma ? 1 : 1 - Math.exp(-dt * (rato ? 5 : 2)); foco[0] += (p[0] - foco[0]) * s; foco[1] += (p[1] - foco[1]) * s;
    let muda = false, falta = false;
    for (let i = 0; i < N; i++) if (luz[i] !== alvo[i]) { if (agora < hora[i]) { falta = true; continue; } luz[i] += calma ? alvo[i] - luz[i] : (alvo[i] - luz[i]) * (1 - Math.exp(-dt * 5.5)); if (Math.abs(alvo[i] - luz[i]) < .004) luz[i] = alvo[i]; muda = true; }
    if (muda) { gl.bindBuffer(gl.ARRAY_BUFFER, bLuz); gl.bufferSubData(gl.ARRAY_BUFFER, 0, luz); }
    const abre = calma ? 1 : Math.min(1, t0 ? (agora - t0) / 2200 : 0), ab = 1 - Math.pow(1 - abre, 3);
    gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (pronta) {
      gl.enable(gl.DEPTH_TEST); gl.uniformMatrix4fv(U.M, false, M); gl.uniform2f(U.desvio, ...desvio); gl.uniform2f(U.foco, ...foco);
      gl.uniform1f(U.ambiente, lerp(calma ? .36 : .2, .07, e) * ab); gl.uniform1f(U.forca, lerp(1.18, .3, e) * ab); gl.uniform1f(U.alcance, lerp(largo ? 78 : 50, 40, e)); gl.uniform1f(U.nevoa, lerp(24, 400, e));
      gl.uniform1f(U.halo, 0); gl.disable(gl.BLEND); gl.depthMask(true); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, N);
      if (e > .02) { gl.uniform1f(U.halo, 1); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, N); gl.depthMask(true); }
    }
    if (rato && op.aponta) { const i = qual(naParede(...rato)), v = i >= 0 && (vai < .5 || alvo[i] > 0 || luz[i] > 0) ? i : -1; if (v !== sob) { sob = v; op.aponta(v); } }
    if (!calma || muda || falta || modo !== vai) pede();
  }
  const pede = () => { if (!quadro && ativo) quadro = requestAnimationFrame(desenha); };

  mede(); carrega(op.leve).then(() => { if (op.nitido) setTimeout(() => carrega(op.nitido).catch(() => {}), 900); }).catch(() => op.falhou?.());
  tela.addEventListener('webglcontextlost', e => { e.preventDefault(); ativo = false; op.falhou?.(); });
  return {
    mede,
    liga() { if (!ativo) { ativo = true; ultimo = performance.now(); pede(); } },
    desliga() { ativo = false; if (quadro) cancelAnimationFrame(quadro); quadro = 0; },
    ponteiro(x, y) { rato = x == null ? null : [x, y]; if (x == null && sob !== -1) { sob = -1; op.aponta?.(-1); } if (calma) pede(); },
    clicada: (x, y) => { const i = qual(naParede(x, y)); return i >= 0 && (vai < .5 || alvo[i] > 0) ? i : -1; },
    // brilhos: Map(índice -> 0..1) ou null para voltar ao passeio
    acende(brilhos) {
      const agora = performance.now(); modo = brilhos ? 1 : 0;
      const cx = foco[0], cy = foco[1];
      for (let i = 0; i < N; i++) { alvo[i] = brilhos?.get(i) || 0; hora[i] = agora + (alvo[i] > luz[i] && !calma ? 260 + Math.hypot(pos[i * 2] - cx, pos[i * 2 + 1] - cy) * 16 : 0); }
      pede();
    },
  };
}
