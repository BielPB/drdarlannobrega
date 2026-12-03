/* Dr. Darlan Gomes Nóbrega — comportamento da página */
(function () {
  'use strict';

  /* ── Configuração (único lugar para editar) ── */
  var SITE = {
    whatsapp: '5583981353360',      // número com DDI + DDD
    ga4: '',                        // ex.: 'G-XXXXXXXXXX'
    metaPixel: '',                  // ex.: '1234567890'
    gtm: ''                         // ex.: 'GTM-XXXXXXX' (use GTM ou GA4/Pixel direto)
  };

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp01 = function (v) { return Math.max(0, Math.min(1, v)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia('(hover: hover)').matches;
  var store = {
    get: function (k, s) { try { return (s ? sessionStorage : localStorage).getItem(k); } catch (e) { return null; } },
    set: function (k, v, s) { try { (s ? sessionStorage : localStorage).setItem(k, v); } catch (e) {} }
  };

  /* ── Medição: dataLayer sempre; gtag/fbq só existem depois do consentimento ── */
  window.dataLayer = window.dataLayer || [];
  function track(name, params) {
    params = params || {};
    window.dataLayer.push(Object.assign({ event: name }, params));
    if (typeof window.gtag === 'function') window.gtag('event', name, params);
    if (typeof window.fbq === 'function') window.fbq(name === 'whatsapp_click' ? 'track' : 'trackCustom', name === 'whatsapp_click' ? 'Contact' : name, params);
  }

  var year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* ── Origem do visitante (vai junto na mensagem do WhatsApp) ── */
  function origin() {
    var k = 'site_origin', v = store.get(k, true);
    if (v) return v;
    var q = new URLSearchParams(location.search), ref = '';
    try { ref = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : ''; } catch (e) {}
    var parts = [q.get('utm_source') || ref || 'acesso direto'];
    if (q.get('utm_medium')) parts.push(q.get('utm_medium'));
    v = parts.join(' / ');
    store.set(k, v, true);
    return v;
  }
  function withOrigin(text) { return text.replace(/\s*\(origem:[^)]*\)\s*$/, '') + ' (origem: ' + origin() + ')'; }
  function waLink(text) { return 'https://wa.me/' + SITE.whatsapp + '?text=' + encodeURIComponent(withOrigin(text)); }

  /* Todos os links de WhatsApp usam o número do SITE e levam a origem */
  $$('a[href*="wa.me/"]').forEach(function (a) {
    var u;
    try { u = new URL(a.href); } catch (e) { return; }
    var text = u.searchParams.get('text') || 'Olá, vim pelo site do Dr. Darlan Nóbrega.\n\nQuero saber os horários e o valor da consulta.';
    a.href = waLink(text);
  });

  /* ── Termos com explicação (hover, foco e toque) ── */
  (function () {
    var terms = $$('.term');
    if (!terms.length) return;
    var tip = document.createElement('div');
    tip.className = 'tip'; tip.id = 'tip'; tip.setAttribute('role', 'tooltip');
    document.body.appendChild(tip);
    var cur = null;
    function show(t) {
      if (cur && cur !== t) cur.setAttribute('aria-expanded', 'false');
      cur = t; tip.textContent = t.getAttribute('data-tip'); tip.classList.add('is-on');
      t.setAttribute('aria-describedby', 'tip'); t.setAttribute('aria-expanded', 'true');
      var r = t.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
      tip.style.left = Math.max(12, Math.min(window.innerWidth - w - 12, r.left + r.width / 2 - w / 2)) + 'px';
      var y = r.top - h - 10; if (y < 8) y = r.bottom + 10;
      tip.style.top = y + 'px';
      track('termo_explicado', { termo: t.textContent });
    }
    function hide() { if (cur) { cur.removeAttribute('aria-describedby'); cur.setAttribute('aria-expanded', 'false'); cur = null; } tip.classList.remove('is-on'); }
    terms.forEach(function (t) {
      t.setAttribute('aria-expanded', 'false');
      t.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') show(t); });
      t.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hide(); });
      t.addEventListener('focus', function () { show(t); });
      t.addEventListener('blur', hide);
      t.addEventListener('click', function () { show(t); });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });
    document.addEventListener('click', function (e) { if (!e.target.closest('.term')) hide(); });
    window.addEventListener('scroll', hide, { passive: true });
  })();

  /* ── Imagens: entrada suave quando terminam de carregar ── */
  $$('img[loading="lazy"]').forEach(function (img) {
    var done = function () { img.classList.add('is-loaded'); };
    if (img.complete && img.naturalWidth) done(); else { img.addEventListener('load', done); img.addEventListener('error', done); }
  });

  /* ── Seletor "O que te trouxe até aqui?": monta a mensagem do WhatsApp (lembra na sessão).
        Privacidade: o que a pessoa marca NÃO vai para pixel nem analytics; só entra na mensagem. ── */
  (function () {
    var grid = $('#checkGrid'), cta = $('#checkCta'), count = $('#checkCount');
    if (!grid || !cta) return;
    var intro = 'Olá, vim pelo site do Dr. Darlan Nóbrega.';
    var ask = 'Quero saber os horários e o valor da consulta.';
    var idle = 'Marque o que combina com você ou chame direto: a mensagem já vai pronta.';
    function update() {
      var picked = $$('input:checked', grid).map(function (i) { return i.value; });
      var first = intro;
      if (picked.length) {
        var list = picked.length > 1 ? picked.slice(0, -1).join(', ') + ' e ' + picked.slice(-1) : picked[0];
        first += ' O que me trouxe até aqui: ' + list + '.';
      }
      cta.href = waLink(first + '\n\n' + ask);
      count.textContent = picked.length
        ? 'Anotado. O que você marcou vai na mensagem, e o Dr. Darlan avalia o seu caso na consulta. Marcar aqui não é diagnóstico.'
        : idle;
      store.set('checklist', JSON.stringify(picked), true);
    }
    try {
      var saved = JSON.parse(store.get('checklist', true) || '[]');
      $$('input', grid).forEach(function (i) { if (saved.indexOf(i.value) > -1) i.checked = true; });
      if (saved.length) update();
    } catch (e) {}
    grid.addEventListener('change', update);
  })();

  /* ── Textura "neuro noise" (WebGL) no fundo da seção de consulta.
        Adaptado de Paper Shaders (Apache-2.0). Muito sutil, pausa fora da tela e com a aba oculta. ── */
  (function () {
    var canvas = $('#fxNoise');
    if (!canvas) return;
    var gl = canvas.getContext('webgl', { antialias: false, alpha: false });
    if (!gl) return;
    var VERT = 'attribute vec2 a_position;void main(){gl_Position=vec4(a_position,0.0,1.0);}';
    var FRAG = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec3 u_colors[8];
// Seven packed vectors + eight colour vectors = 15 fragment uniform vectors,
// one below WebGL1's guaranteed minimum. Macros preserve the public u_* API.
uniform vec4 u_scene;      // resolution.xy, time, colour count
uniform vec4 u_shape;      // scale, intensity, paramA, warp
uniform vec4 u_surface;    // detail, contrast, brightness, saturation
uniform vec4 u_finish;     // hue, vignette, blur, grain
uniform vec4 u_transform;  // seed, rotation, drift, OKLab toggle
uniform vec4 u_space;      // offset.xy, pointer.xy
uniform vec4 u_cursor;

#define u_resolution u_scene.xy
#define u_time u_scene.z
#define u_colorCount u_scene.w
#define u_scale u_shape.x
#define u_intensity u_shape.y
#define u_paramA u_shape.z
#define u_warp u_shape.w
#define u_detail u_surface.x
#define u_contrast u_surface.y
#define u_brightness u_surface.z
#define u_saturation u_surface.w
#define u_hue u_finish.x
#define u_vignette u_finish.y
#define u_blur u_finish.z
#define u_grain u_finish.w
#ifdef GL_FRAGMENT_PRECISION_HIGH
#define u_seed u_transform.x
#else
// Keep hash inputs inside mediump's guaranteed ±2^14 range.
#define u_seed mod(u_transform.x, 31.0)
#endif
#define u_rotate u_transform.y
#define u_drift u_transform.z
#define u_oklab u_transform.w
#define u_offset u_space.xy
#define u_mouse u_space.zw
#define u_cursorPresence u_cursor.x
#define u_cursorEffect u_cursor.y
#define u_cursorStrength u_cursor.z
#define u_cursorRadius u_cursor.w

float hash21(vec2 p) {
#ifndef GL_FRAGMENT_PRECISION_HIGH
  p = mod(p, 31.0);
#endif
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

// Even, un-structured white noise for film grain (Dave Hoskins hash12). The
// multiply hash above is fine for value noise but shows a faint axis-aligned
// mesh at integer fragment coords, which reads as a net over flat areas.
float grainHash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec2 hash22(vec2 p) {
#ifndef GL_FRAGMENT_PRECISION_HIGH
  p = mod(p, 31.0);
#endif
  float n = sin(dot(p, vec2(41.0, 289.0)));
  return fract(vec2(15731.743, 7892.321) * n);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(17.0, 9.2);
    a *= 0.5;
  }
  return v;
}

// --- OKLab colour mixing (perceptual), gated by u_oklab -----------------------
vec3 srgbToLinear(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)),
    step(0.04045, c));
}
vec3 linearToSrgb(vec3 c) {
  // max() guards the sRGB branch: out-of-gamut OKLab interpolations can send a
  // channel negative, and pow(negative, …) is NaN which mix()/step() would
  // then propagate. The linear branch clips such channels to 0 downstream.
  return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055,
    step(0.0031308, c));
}
vec3 linToOklab(vec3 c) {
  float l = 0.4122214708 * c.r + 0.5363325363 * c.g + 0.0514459929 * c.b;
  float m = 0.2119034982 * c.r + 0.6806995451 * c.g + 0.1073969566 * c.b;
  float s = 0.0883024619 * c.r + 0.2817188376 * c.g + 0.6299787005 * c.b;
  l = pow(max(l, 0.0), 1.0 / 3.0);
  m = pow(max(m, 0.0), 1.0 / 3.0);
  s = pow(max(s, 0.0), 1.0 / 3.0);
  return vec3(
    0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s);
}
vec3 oklabToLin(vec3 c) {
  float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
  float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
  float s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;
  l = l * l * l; m = m * m * m; s = s * s * s;
  return vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s);
}
vec3 mixColour(vec3 a, vec3 b, float t) {
  if (u_oklab > 0.5) {
    vec3 la = linToOklab(srgbToLinear(a));
    vec3 lb = linToOklab(srgbToLinear(b));
    return clamp(linearToSrgb(oklabToLin(mix(la, lb, t))), 0.0, 1.0);
  }
  return mix(a, b, t);
}

// Mix through the recipe colours; x is clamped to 0..1. WebGL1 forbids
// dynamic uniform indexing in fragment shaders, hence the constant loop.
vec3 palette(float x) {
  float n = max(u_colorCount - 1.0, 1.0);
  float f = clamp(x, 0.0, 1.0) * n;
  vec3 col = u_colors[0];
  for (int i = 0; i < 7; i++) {
    if (float(i) < n)
      col = mixColour(col, u_colors[i + 1],
        smoothstep(0.0, 1.0, clamp(f - float(i), 0.0, 1.0)));
  }
  return col;
}

vec3 hueRotate(vec3 col, float a) {
  const mat3 toYIQ = mat3(0.299, 0.596, 0.211,
                          0.587, -0.274, -0.523,
                          0.114, -0.322, 0.312);
  const mat3 toRGB = mat3(1.0, 1.0, 1.0,
                          0.956, -0.272, -1.106,
                          0.621, -0.647, 1.703);
  vec3 yiq = toYIQ * col;
  float ca = cos(a), sa = sin(a);
  yiq = vec3(yiq.x, yiq.y * ca - yiq.z * sa, yiq.y * sa + yiq.z * ca);
  return toRGB * yiq;
}

vec3 shade(vec2 uv, vec2 p, float t) {
  vec2 q = p * (1.6 + u_intensity * 2.4);
  float field = 0.0;
  float weight = 0.55;
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    q += vec2(
      sin(q.y * (1.7 + fi * 0.09) + t * (0.35 + fi * 0.04) + u_seed),
      cos(q.x * (1.5 + fi * 0.11) - t * (0.28 + fi * 0.03))
    ) * (0.22 + u_intensity * 0.14);
    float filaments = abs(sin(q.x + q.y + fi * 0.72));
    field += weight / (0.08 + filaments);
    weight *= 0.62;
    q = q.yx * vec2(-1.08, 1.04);
  }
  float glow = 1.0 - exp(-field * (0.018 + u_paramA * 0.04));
  return palette(clamp(glow, 0.0, 1.0));
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  vec2 screenUv = uv;
  vec2 p = (gl_FragCoord.xy - 0.5 * u_resolution.xy)
    / min(u_resolution.x, u_resolution.y);
  float cursorMask = 0.0;

  // Cursor modes 1–3 are local distortions. Push shifts the same screen-space
  // coordinates before field transforms, so Zoom/Rotate don't change its feel.
  if (u_cursorPresence > 0.001) {
    // u_mouse is normalized to -1..1 in canvas space. Convert it to the same
    // aspect-corrected screen space as p so effects stay under the cursor.
    vec2 cursor = (0.5 * u_mouse * u_resolution.xy)
      / min(u_resolution.x, u_resolution.y);
    vec2 cursorDelta = p - cursor;
    if (u_cursorEffect < 0.5) {
      p += cursor * u_cursorPresence * u_cursorStrength * 0.55;
    } else {
      float cursorDistance = length(cursorDelta);
      vec2 cursorDirection = cursorDelta / max(cursorDistance, 0.0001);
      cursorMask = u_cursorPresence
        * (1.0 - smoothstep(0.0, u_cursorRadius, cursorDistance));
      if (u_cursorEffect < 1.5) {
        p -= cursorDirection * cursorMask * u_cursorStrength * 0.24;
      } else if (u_cursorEffect < 2.5) {
        float cursorAngle = cursorMask * u_cursorStrength * 2.2;
        float cc = cos(cursorAngle), cs = sin(cursorAngle);
        p = cursor + mat2(cc, -cs, cs, cc) * cursorDelta;
      } else if (u_cursorEffect < 3.5) {
        float ripple = sin(
          cursorDistance / max(u_cursorRadius, 0.001) * 18.0 - u_time * 5.0);
        p -= cursorDirection * ripple * cursorMask * u_cursorStrength * 0.07;
      }
    }
  }

  // Keep presets that read uv (rather than p) in the same warped space.
  uv = p * min(u_resolution.x, u_resolution.y) / u_resolution.xy + 0.5;
  p *= u_scale;
  // Field transform: rotate, pan, pointer push, slow drift.
  if (abs(u_rotate) > 0.0001) {
    float cr = cos(u_rotate), sr = sin(u_rotate);
    p = mat2(cr, -sr, sr, cr) * p;
  }
  p += u_offset;
  if (u_drift > 0.0001)
    p += u_drift * vec2(sin(u_time * 0.31), cos(u_time * 0.23));
  // Organic domain warp.
  if (u_warp > 0.0) {
    p += u_warp * (vec2(
      fbm(p * u_detail + u_seed),
      fbm(p * u_detail + vec2(5.2, 1.3))) - 0.5);
  }
  // Shade, with an optional soft 5-tap blur.
  vec3 col;
  if (u_blur > 0.0) {
    float e = u_blur;
    float pe = e * u_scale;
    vec2 uvE = vec2(e) * min(u_resolution.x, u_resolution.y) / u_resolution.xy;
    col  = shade(uv, p, u_time) * 0.36;
    col += shade(uv + vec2(uvE.x, 0.0), p + vec2(pe, 0.0), u_time) * 0.16;
    col += shade(uv - vec2(uvE.x, 0.0), p - vec2(pe, 0.0), u_time) * 0.16;
    col += shade(uv + vec2(0.0, uvE.y), p + vec2(0.0, pe), u_time) * 0.16;
    col += shade(uv - vec2(0.0, uvE.y), p - vec2(0.0, pe), u_time) * 0.16;
  } else {
    col = shade(uv, p, u_time);
  }
  // Post: contrast, saturation, hue, brightness, vignette, grain.
  if (abs(u_contrast - 1.0) > 0.0001)
    col = (col - 0.5) * u_contrast + 0.5;
  if (abs(u_saturation - 1.0) > 0.0001) {
    float luma = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(vec3(luma), col, u_saturation);
  }
  if (abs(u_hue) > 0.0001)
    col = hueRotate(col, u_hue);
  if (abs(u_brightness) > 0.0001)
    col += u_brightness;
  if (u_vignette > 0.0001) {
    float vd = length(screenUv - 0.5) * 1.41421356;
    col *= 1.0 - u_vignette * smoothstep(0.35, 1.0, vd);
  }
  if (u_cursorPresence > 0.001 && u_cursorEffect > 3.5)
    col += (vec3(0.18) + col * 0.12) * cursorMask * u_cursorStrength;
  if (u_grain > 0.0001)
    col += (grainHash(
      gl_FragCoord.xy + vec2(u_seed * 17.0, u_seed * 31.0)) - 0.5) * u_grain;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;
    function compile(type, s) { var sh = gl.createShader(type); gl.shaderSource(sh, s); gl.compileShader(sh); return sh; }
    var prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.style.display = 'none'; return; }
    gl.useProgram(prog);
    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, 'a_position');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = function (n) { return gl.getUniformLocation(prog, n); };
    var uScene = U('u_scene');
    /* cores: azul-noite, ouro, ouro queimado, azul */
    gl.uniform3fv(U('u_colors'), new Float32Array([.04,.07,.14, 1,.855,.475, .78,.62,.25, .06,.10,.20, .06,.10,.20, .06,.10,.20, .06,.10,.20, .06,.10,.20]));
    gl.uniform4f(U('u_shape'), 1.48, .52, .51, .186);
    gl.uniform4f(U('u_surface'), 2.752, 1.005, 0, 1);
    gl.uniform4f(U('u_finish'), 0, 0, 0, .032);
    gl.uniform4f(U('u_transform'), 1, .6458, 0, 0);
    gl.uniform4f(U('u_space'), 0, 0, 0, 0);
    gl.uniform4f(U('u_cursor'), 0, 2, .65, .46);

    var raf = 0, inView = false, visible = !document.hidden, t0 = performance.now();
    function size() {
      var r = canvas.getBoundingClientRect();
      var s = Math.min(1, Math.sqrt(1200000 / Math.max(1, r.width * r.height)));
      var w = Math.max(1, Math.round(r.width * s)), h = Math.max(1, Math.round(r.height * s));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    }
    function draw(now) {
      raf = 0;
      size();
      gl.uniform4f(uScene, canvas.width, canvas.height, ((now - t0) / 1000) * .822, 4);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!reduceMotion && inView && visible) raf = requestAnimationFrame(draw);
    }
    function kick() { if (!raf && inView && visible) raf = requestAnimationFrame(draw); }
    new IntersectionObserver(function (e) {
      inView = e[0].isIntersecting;
      if (inView) kick(); else if (raf) { cancelAnimationFrame(raf); raf = 0; }
    }).observe(canvas);
    document.addEventListener('visibilitychange', function () {
      visible = !document.hidden;
      if (visible) kick(); else if (raf) { cancelAnimationFrame(raf); raf = 0; }
    });
    window.addEventListener('resize', function () { if (reduceMotion) requestAnimationFrame(draw); });
  })();

  /* ── Fade por rolagem: textos aparecem aos poucos conforme a página desce ── */
  (function () {
    if (reduceMotion) return;
    var sel = 'main .eyebrow, main h2, main h3, main p, main dt, main dd, main li, main .mirror__close';
    var els = $$(sel).filter(function (el) {
      if (el.closest('.hero, .expand, .faq-a, .trust, .check-card, .tl-item > .tl-node, .compare')) return false;
      if (el.tagName === 'LI' && (el.querySelector('p, h3') || el.classList.contains('tl-item'))) return false;
      if (el.parentElement && el.parentElement.closest('p, li') && el.tagName !== 'LI') return false;
      return true;
    });
    var ticking = false;
    function apply() {
      ticking = false;
      var vh = window.innerHeight || 800, start = vh * .94, span = vh * .26;
      for (var i = 0; i < els.length; i++) {
        var top = els[i].getBoundingClientRect().top;
        var t = clamp01((start - top) / span);
        els[i].style.opacity = t < 1 ? t.toFixed(3) : '';
        els[i].style.transform = t < 1 ? 'translate3d(0,' + ((1 - t) * 16).toFixed(1) + 'px,0)' : '';
      }
    }
    function req() { if (!ticking) { ticking = true; requestAnimationFrame(apply); } }
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
    apply();
  })();

  /* ── Comparador antes/depois ── */
  $$('.compare').forEach(function (box) {
    var range = $('.compare__range', box), used = false;
    var set = function () {
      var v = Number(range.value);
      box.style.setProperty('--pos', v + '%');
      range.setAttribute('aria-valuetext', v + '% antes, ' + (100 - v) + '% depois');
    };
    range.addEventListener('input', function () { set(); if (!used) { used = true; track('antes_depois_interacao', { caso: box.getAttribute('data-name') }); } });
    set();
  });

  /* ── FAQ (um item aberto por vez) ── */
  $$('.faq-q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      $$('.faq-q').forEach(function (b) {
        b.setAttribute('aria-expanded', 'false');
        b.closest('.faq-item').classList.remove('is-open');
      });
      if (!open) {
        btn.setAttribute('aria-expanded', 'true'); btn.closest('.faq-item').classList.add('is-open');
        track('faq_aberto', { pergunta: btn.textContent.trim().slice(0, 80) });
      }
    });
  });

  /* ── Revelar ao rolar ── */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else { reveals.forEach(function (el) { el.classList.add('visible'); }); }

  /* ── Efeitos ligados à rolagem: só calculam quando a seção está na tela ── */
  var expandSec = $('#apresentacao'), timeline = $('#timeline'), stage = $('.hero__stage'), heroEl = $('#inicio');
  var vis = { expand: true, timeline: true, hero: true };
  if (expandSec && !reduceMotion) { expandSec.classList.add('expand--live'); expandSec.style.setProperty('--p', 0); }
  function scrollFx() {
    var vh = window.innerHeight, r;
    if (vis.expand && expandSec && expandSec.classList.contains('expand--live')) {
      r = expandSec.getBoundingClientRect();
      expandSec.style.setProperty('--p', clamp01(-r.top / ((r.height - vh) * 0.65)).toFixed(3));
    }
    if (vis.timeline && timeline) {
      r = timeline.getBoundingClientRect();
      var line = vh * 0.62;
      timeline.style.setProperty('--tp', clamp01((line - r.top - 26) / (r.height - 52)).toFixed(3));
      $$('.tl-item', timeline).forEach(function (li) {
        var n = $('.tl-node', li).getBoundingClientRect();
        li.classList.toggle('is-on', n.top + n.height / 2 < line);
      });
    }
    if (vis.hero && stage && !reduceMotion) stage.style.setProperty('--par', clamp01(window.scrollY / 600).toFixed(3));
  }
  if ('IntersectionObserver' in window) {
    [['expand', expandSec], ['timeline', timeline], ['hero', heroEl]].forEach(function (p) {
      if (!p[1]) return;
      new IntersectionObserver(function (e) { vis[p[0]] = e[0].isIntersecting; scrollFx(); }, { rootMargin: '120px 0px' }).observe(p[1]);
    });
  }
  window.addEventListener('resize', scrollFx);

  /* ── Vídeo de apresentação (versão leve em celular/economia de dados) ── */
  (function () {
    var card = $('#expandCard'), video = $('#expandVideo'), btn = $('#expandPlay');
    if (!card || !video || !btn) return;
    var quartiles = {};
    btn.addEventListener('click', function () {
      if (!video.getAttribute('src')) {
        var conn = navigator.connection || {};
        var small = window.matchMedia('(max-width: 680px)').matches || conn.saveData;
        video.setAttribute('src', (small && video.dataset.srcSm) || video.dataset.src);
      }
      card.classList.add('is-playing');
      video.play().catch(function () {});
      track('video_play');
    });
    video.addEventListener('timeupdate', function () {
      if (!video.duration) return;
      var p = Math.floor(video.currentTime / video.duration * 4) * 25;
      if (p >= 25 && !quartiles[p]) { quartiles[p] = 1; track('video_progresso', { percentual: p }); }
    });
    video.addEventListener('ended', function () { track('video_progresso', { percentual: 100 }); });
  })();

  /* ── Mapa: o Google Maps só carrega quando a pessoa pede ── */
  (function () {
    var box = $('#mapBox'), btn = $('#mapLoad');
    if (!box || !btn) return;
    btn.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.title = box.getAttribute('data-title'); f.src = box.getAttribute('data-src');
      f.referrerPolicy = 'no-referrer-when-downgrade'; f.loading = 'lazy';
      box.replaceChildren(f);
      track('mapa_carregado');
    });
  })();

  /* ── Header, progresso, link ativo, profundidade de rolagem, barra/FAB ── */
  (function () {
    var header = $('#header'), announce = $('#announce'), bar = $('#progressBar');
    var sticky = $('#stickyCta'), fab = $('#fab'), final = $('#agendar');
    var ticking = false, depth = {};
    function onScroll() {
      var y = window.scrollY;
      header.classList.toggle('is-scrolled', y > 24);
      announce.classList.toggle('is-hidden', y > 24);
      scrollFx();
      var max = document.documentElement.scrollHeight - window.innerHeight, pct = max > 0 ? Math.min(1, y / max) : 0;
      bar.style.transform = 'scaleX(' + pct + ')';
      [25, 50, 75, 100].forEach(function (m) { if (pct * 100 >= m - 1 && !depth[m]) { depth[m] = 1; track('rolagem', { percentual: m }); } });
      ticking = false;
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    onScroll();
    if (!('IntersectionObserver' in window)) return;
    var pastHero = false, atFinal = false;
    var sync = function () { var show = pastHero && !atFinal; sticky.classList.toggle('is-visible', show); fab.classList.toggle('is-visible', show); };
    new IntersectionObserver(function (e) { pastHero = !e[0].isIntersecting; sync(); }).observe(heroEl);
    new IntersectionObserver(function (e) { atFinal = e[0].isIntersecting; sync(); }).observe(final);
    var links = $$('.header__nav a'), map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var a = map[e.target.id];
        if (a && e.isIntersecting) {
          links.forEach(function (l) { l.classList.remove('is-active'); l.removeAttribute('aria-current'); });
          a.classList.add('is-active'); a.setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  })();

  /* ── Ligações ── */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-cta-call]');
    if (a) track('ligacao_click', { cta_location: a.dataset.ctaCall });
  });

  /* ── Cliques em WhatsApp: estado "abrindo" + evento de conversão ── */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-cta]');
    if (!a) return;
    track('whatsapp_click', { cta_location: a.dataset.cta });
    if (a.classList.contains('btn') && /wa\.me/.test(a.href)) {
      a.classList.add('is-loading');
      setTimeout(function () { a.classList.remove('is-loading'); }, 1400);
    }
  });

  /* ── Consentimento (LGPD) e carregamento do GA4 / Pixel / GTM ──
        Nada é carregado sem aceite. Se nenhum ID estiver preenchido em SITE, o aviso nem aparece. */
  (function () {
    var hasIds = SITE.ga4 || SITE.metaPixel || SITE.gtm;
    if (!hasIds) return;
    function load() {
      if (window.__analytics) return;
      window.__analytics = true;
      function script(src) { var s = document.createElement('script'); s.async = true; s.src = src; document.head.appendChild(s); }
      if (SITE.gtm) {
        window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
        script('https://www.googletagmanager.com/gtm.js?id=' + SITE.gtm);
      }
      if (SITE.ga4) {
        script('https://www.googletagmanager.com/gtag/js?id=' + SITE.ga4);
        window.gtag = function () { window.dataLayer.push(arguments); };
        window.gtag('js', new Date()); window.gtag('config', SITE.ga4);
      }
      if (SITE.metaPixel) {
        var n = window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
        n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
        script('https://connect.facebook.net/en_US/fbevents.js');
        window.fbq('init', SITE.metaPixel); window.fbq('track', 'PageView');
      }
    }
    var choice = store.get('consent');
    if (choice === 'granted') { load(); return; }
    if (choice === 'denied') return;
    var box = document.createElement('div');
    box.className = 'consent'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Aviso de cookies');
    box.innerHTML = '<p>Usamos cookies de medição para entender como o site é usado e melhorar o atendimento. Você escolhe. Saiba mais na <a href="privacidade.html">política de privacidade</a>.</p>' +
      '<div class="consent__actions"><button type="button" class="btn btn--primary" data-c="granted">Aceitar</button><button type="button" class="btn btn--ghost" data-c="denied">Recusar</button></div>';
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-c]');
      if (!b) return;
      store.set('consent', b.getAttribute('data-c'));
      box.remove();
      if (b.getAttribute('data-c') === 'granted') load();
    });
    document.body.appendChild(box);
  })();
})();
