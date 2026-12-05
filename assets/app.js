(function(){"use strict";var p={whatsapp:"5583981353360",ga4:"",metaPixel:"",gtm:""},s=function(t,e){return(e||document).querySelector(t)},m=function(t,e){return Array.prototype.slice.call((e||document).querySelectorAll(t))},S=function(t){return Math.max(0,Math.min(1,t))},E=window.matchMedia("(prefers-reduced-motion: reduce)").matches,G=window.matchMedia("(hover: hover)").matches,A={get:function(t,e){try{return(e?sessionStorage:localStorage).getItem(t)}catch{return null}},set:function(t,e,a){try{(a?sessionStorage:localStorage).setItem(t,e)}catch{}}};window.dataLayer=window.dataLayer||[];function g(t,e){e=e||{},window.dataLayer.push(Object.assign({event:t},e)),typeof window.gtag=="function"&&window.gtag("event",t,e),typeof window.fbq=="function"&&window.fbq(t==="whatsapp_click"?"track":"trackCustom",t==="whatsapp_click"?"Contact":t,e)}var M=s("#year");M&&(M.textContent=new Date().getFullYear());function D(){var t="site_origin",e=A.get(t,!0);if(e)return e;var a=new URLSearchParams(location.search),i="";try{i=document.referrer?new URL(document.referrer).hostname.replace(/^www\./,""):""}catch{}var n=[a.get("utm_source")||i||"acesso direto"];return a.get("utm_medium")&&n.push(a.get("utm_medium")),e=n.join(" / "),A.set(t,e,!0),e}function z(t){return t.replace(/\s*\(origem:[^)]*\)\s*$/,"")+" (origem: "+D()+")"}function H(t){return"https://wa.me/"+p.whatsapp+"?text="+encodeURIComponent(z(t))}m('a[href*="wa.me/"]').forEach(function(t){var e;try{e=new URL(t.href)}catch{return}var a=e.searchParams.get("text")||`Ol\xE1, vim pelo site do Dr. Darlan N\xF3brega.

Quero saber os hor\xE1rios e o valor da consulta.`;t.href=H(a)}),(function(){var t=m(".term");if(!t.length)return;var e=document.createElement("div");e.className="tip",e.id="tip",e.setAttribute("role","tooltip"),document.body.appendChild(e);var a=null;function i(r){a&&a!==r&&a.setAttribute("aria-expanded","false"),a=r,e.textContent=r.getAttribute("data-tip"),e.classList.add("is-on"),r.setAttribute("aria-describedby","tip"),r.setAttribute("aria-expanded","true");var u=r.getBoundingClientRect(),v=e.offsetWidth,l=e.offsetHeight;e.style.left=Math.max(12,Math.min(window.innerWidth-v-12,u.left+u.width/2-v/2))+"px";var w=u.top-l-10;w<8&&(w=u.bottom+10),e.style.top=w+"px",g("termo_explicado",{termo:r.textContent})}function n(){a&&(a.removeAttribute("aria-describedby"),a.setAttribute("aria-expanded","false"),a=null),e.classList.remove("is-on")}t.forEach(function(r){r.setAttribute("aria-expanded","false"),r.addEventListener("pointerenter",function(u){u.pointerType==="mouse"&&i(r)}),r.addEventListener("pointerleave",function(u){u.pointerType==="mouse"&&n()}),r.addEventListener("focus",function(){i(r)}),r.addEventListener("blur",n),r.addEventListener("click",function(){i(r)})}),document.addEventListener("keydown",function(r){r.key==="Escape"&&n()}),document.addEventListener("click",function(r){r.target.closest(".term")||n()}),window.addEventListener("scroll",n,{passive:!0})})(),m('img[loading="lazy"]').forEach(function(t){var e=function(){t.classList.add("is-loaded")};t.complete&&t.naturalWidth?e():(t.addEventListener("load",e),t.addEventListener("error",e))}),(function(){var t=s("#fxNoise");if(!t)return;var e=t.getContext("webgl",{antialias:!1,alpha:!1});if(!e)return;var a="attribute vec2 a_position;void main(){gl_Position=vec4(a_position,0.0,1.0);}",i=`#ifdef GL_FRAGMENT_PRECISION_HIGH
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
// Keep hash inputs inside mediump's guaranteed \xB12^14 range.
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
  // channel negative, and pow(negative, \u2026) is NaN which mix()/step() would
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

  // Cursor modes 1\u20133 are local distortions. Push shifts the same screen-space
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
`;function n(o,c){var f=e.createShader(o);return e.shaderSource(f,c),e.compileShader(f),f}var r=e.createProgram();if(e.attachShader(r,n(e.VERTEX_SHADER,a)),e.attachShader(r,n(e.FRAGMENT_SHADER,i)),e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS)){t.style.display="none";return}e.useProgram(r);var u=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,u),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);var v=e.getAttribLocation(r,"a_position");e.enableVertexAttribArray(v),e.vertexAttribPointer(v,2,e.FLOAT,!1,0,0);var l=function(o){return e.getUniformLocation(r,o)},w=l("u_scene");e.uniform3fv(l("u_colors"),new Float32Array([.04,.07,.14,1,.855,.475,.78,.62,.25,.06,.1,.2,.06,.1,.2,.06,.1,.2,.06,.1,.2,.06,.1,.2])),e.uniform4f(l("u_shape"),1.48,.52,.51,.186),e.uniform4f(l("u_surface"),2.752,1.005,0,1),e.uniform4f(l("u_finish"),0,0,0,.032),e.uniform4f(l("u_transform"),1,.6458,0,0),e.uniform4f(l("u_space"),0,0,0,0),e.uniform4f(l("u_cursor"),0,2,.65,.46);var d=0,b=!1,x=!document.hidden,C=performance.now();function I(){var o=t.getBoundingClientRect(),c=Math.min(1,Math.sqrt(12e5/Math.max(1,o.width*o.height))),f=Math.max(1,Math.round(o.width*c)),h=Math.max(1,Math.round(o.height*c));(t.width!==f||t.height!==h)&&(t.width=f,t.height=h,e.viewport(0,0,f,h))}function y(o){d=0,I(),e.uniform4f(w,t.width,t.height,(o-C)/1e3*.822,4),e.drawArrays(e.TRIANGLES,0,3),!E&&b&&x&&(d=requestAnimationFrame(y))}function R(){!d&&b&&x&&(d=requestAnimationFrame(y))}new IntersectionObserver(function(o){b=o[0].isIntersecting,b?R():d&&(cancelAnimationFrame(d),d=0)}).observe(t),document.addEventListener("visibilitychange",function(){x=!document.hidden,x?R():d&&(cancelAnimationFrame(d),d=0)}),window.addEventListener("resize",function(){E&&requestAnimationFrame(y)})})(),(function(){if(!(E||!("IntersectionObserver"in window))){var t="main .eyebrow, main h2, main h3, main p, main dt, main dd, main li, main .btn",e=m(t).filter(function(i){return i.closest(".hero, .expand, .faq-a, .compare")||i.tagName==="LI"&&i.querySelector("p, h3")||i.parentElement&&i.parentElement.closest("p, li, dt, dd")?!1:i.getBoundingClientRect().top>window.innerHeight*.9}),a=new IntersectionObserver(function(i){i.forEach(function(n){n.isIntersecting&&(n.target.classList.add("is-in"),a.unobserve(n.target))})},{rootMargin:"0px 0px -8% 0px"});e.forEach(function(i){i.classList.add("fx-in"),a.observe(i)})}})(),m(".compare").forEach(function(t){var e=s(".compare__range",t),a=!1,i=function(){var n=Number(e.value);t.style.setProperty("--pos",n+"%"),e.setAttribute("aria-valuetext",n+"% antes, "+(100-n)+"% depois")};e.addEventListener("input",function(){i(),a||(a=!0,g("antes_depois_interacao",{caso:t.getAttribute("data-name")}))}),i()}),m(".faq-q").forEach(function(t){t.addEventListener("click",function(){var e=t.getAttribute("aria-expanded")==="true";m(".faq-q").forEach(function(a){a.setAttribute("aria-expanded","false"),a.closest(".faq-item").classList.remove("is-open")}),e||(t.setAttribute("aria-expanded","true"),t.closest(".faq-item").classList.add("is-open"),g("faq_aberto",{pergunta:t.textContent.trim().slice(0,80)}))})});var P=m(".reveal");if("IntersectionObserver"in window){var T=new IntersectionObserver(function(t){t.forEach(function(e){e.isIntersecting&&(e.target.classList.add("visible"),T.unobserve(e.target))})},{threshold:.12});P.forEach(function(t){T.observe(t)})}else P.forEach(function(t){t.classList.add("visible")});var _=s("#apresentacao"),L=null,F=s(".hero__stage"),O=s("#inicio"),k={expand:!0,timeline:!0,hero:!0};_&&!E&&(_.classList.add("expand--live"),_.style.setProperty("--p",0));function q(){var t=window.innerHeight,e;if(k.expand&&_&&_.classList.contains("expand--live")&&(e=_.getBoundingClientRect(),_.style.setProperty("--p",S(-e.top/((e.height-t)*.65)).toFixed(3))),k.timeline&&L){e=L.getBoundingClientRect();var a=t*.62;L.style.setProperty("--tp",S((a-e.top-26)/(e.height-52)).toFixed(3)),m(".tl-item",L).forEach(function(i){var n=s(".tl-node",i).getBoundingClientRect();i.classList.toggle("is-on",n.top+n.height/2<a)})}k.hero&&F&&!E&&F.style.setProperty("--par",S(window.scrollY/600).toFixed(3))}"IntersectionObserver"in window&&[["expand",_],["timeline",L],["hero",O]].forEach(function(t){t[1]&&new IntersectionObserver(function(e){k[t[0]]=e[0].isIntersecting,q()},{rootMargin:"120px 0px"}).observe(t[1])}),window.addEventListener("resize",q),(function(){var t=s("#expandCard"),e=s("#expandVideo"),a=s("#expandPlay");if(!(!t||!e||!a)){var i={};a.addEventListener("click",function(){if(!e.getAttribute("src")){var n=navigator.connection||{},r=window.matchMedia("(max-width: 680px)").matches||n.saveData;e.setAttribute("src",r&&e.dataset.srcSm||e.dataset.src)}t.classList.add("is-playing"),e.play().catch(function(){}),g("video_play")}),e.addEventListener("timeupdate",function(){if(e.duration){var n=Math.floor(e.currentTime/e.duration*4)*25;n>=25&&!i[n]&&(i[n]=1,g("video_progresso",{percentual:n}))}}),e.addEventListener("ended",function(){g("video_progresso",{percentual:100})})}})(),(function(){var t=s("#mapBox"),e=s("#mapLoad");!t||!e||e.addEventListener("click",function(){var a=document.createElement("iframe");a.title=t.getAttribute("data-title"),a.src=t.getAttribute("data-src"),a.referrerPolicy="no-referrer-when-downgrade",a.loading="lazy",t.replaceChildren(a),g("mapa_carregado")})})(),(function(){var t=s("#header"),e=s("#announce"),a=s("#progressBar"),i=s("#stickyCta"),n=s("#agendar"),r=!1,u={};function v(){var o=window.scrollY;t.classList.toggle("is-scrolled",o>24),e.classList.toggle("is-hidden",o>24),q();var c=document.documentElement.scrollHeight-window.innerHeight,f=c>0?Math.min(1,o/c):0;a.style.transform="scaleX("+f+")",[25,50,75,100].forEach(function(h){f*100>=h-1&&!u[h]&&(u[h]=1,g("rolagem",{percentual:h}))}),r=!1}if(window.addEventListener("scroll",function(){r||(r=!0,requestAnimationFrame(v))},{passive:!0}),v(),"IntersectionObserver"in window){var l=!1,w=!1,d=0,b=function(){var o=l&&!w&&d===0;i.classList.toggle("is-visible",o)};new IntersectionObserver(function(o){l=!o[0].isIntersecting,b()}).observe(O),new IntersectionObserver(function(o){w=o[0].isIntersecting,b()}).observe(n);var x=new Set,C=new IntersectionObserver(function(o){o.forEach(function(c){c.isIntersecting?x.add(c.target):x.delete(c.target)}),d=x.size,b()});m("main .btn--primary").forEach(function(o){C.observe(o)});var I=m(".header__nav a"),y={};I.forEach(function(o){y[o.getAttribute("href").slice(1)]=o});var R=new IntersectionObserver(function(o){o.forEach(function(c){var f=y[c.target.id];f&&c.isIntersecting&&(I.forEach(function(h){h.classList.remove("is-active"),h.removeAttribute("aria-current")}),f.classList.add("is-active"),f.setAttribute("aria-current","true"))})},{rootMargin:"-45% 0px -50% 0px"});Object.keys(y).forEach(function(o){var c=document.getElementById(o);c&&R.observe(c)})}})(),document.addEventListener("click",function(t){var e=t.target.closest("a[data-cta-call]");e&&g("ligacao_click",{cta_location:e.dataset.ctaCall})}),document.addEventListener("click",function(t){var e=t.target.closest("a[data-cta]");e&&(g("whatsapp_click",{cta_location:e.dataset.cta}),e.classList.contains("btn")&&/wa\.me/.test(e.href)&&(e.classList.add("is-loading"),setTimeout(function(){e.classList.remove("is-loading")},1400)))}),(function(){var t=p.ga4||p.metaPixel||p.gtm;if(!t)return;function e(){if(window.__analytics)return;window.__analytics=!0;function n(u){var v=document.createElement("script");v.async=!0,v.src=u,document.head.appendChild(v)}if(p.gtm&&(window.dataLayer.push({"gtm.start":Date.now(),event:"gtm.js"}),n("https://www.googletagmanager.com/gtm.js?id="+p.gtm)),p.ga4&&(n("https://www.googletagmanager.com/gtag/js?id="+p.ga4),window.gtag=function(){window.dataLayer.push(arguments)},window.gtag("js",new Date),window.gtag("config",p.ga4)),p.metaPixel){var r=window.fbq=function(){r.callMethod?r.callMethod.apply(r,arguments):r.queue.push(arguments)};r.push=r,r.loaded=!0,r.version="2.0",r.queue=[],n("https://connect.facebook.net/en_US/fbevents.js"),window.fbq("init",p.metaPixel),window.fbq("track","PageView")}}var a=A.get("consent");if(a==="granted"){e();return}if(a!=="denied"){var i=document.createElement("div");i.className="consent",i.setAttribute("role","dialog"),i.setAttribute("aria-label","Aviso de cookies"),i.innerHTML='<p>Usamos cookies de medi\xE7\xE3o para entender como o site \xE9 usado e melhorar o atendimento. Voc\xEA escolhe. Saiba mais na <a href="privacidade.html">pol\xEDtica de privacidade</a>.</p><div class="consent__actions"><button type="button" class="btn btn--primary" data-c="granted">Aceitar</button><button type="button" class="btn btn--ghost" data-c="denied">Recusar</button></div>',i.addEventListener("click",function(n){var r=n.target.closest("[data-c]");r&&(A.set("consent",r.getAttribute("data-c")),i.remove(),r.getAttribute("data-c")==="granted"&&e())}),document.body.appendChild(i)}})()})();
