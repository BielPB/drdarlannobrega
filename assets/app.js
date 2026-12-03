(function(){"use strict";var m={whatsapp:"5583981353360",ga4:"",metaPixel:"",gtm:""},c=function(t,e){return(e||document).querySelector(t)},p=function(t,e){return Array.prototype.slice.call((e||document).querySelectorAll(t))},A=function(t){return Math.max(0,Math.min(1,t))},E=window.matchMedia("(prefers-reduced-motion: reduce)").matches,G=window.matchMedia("(hover: hover)").matches,k={get:function(t,e){try{return(e?sessionStorage:localStorage).getItem(t)}catch{return null}},set:function(t,e,a){try{(a?sessionStorage:localStorage).setItem(t,e)}catch{}}};window.dataLayer=window.dataLayer||[];function h(t,e){e=e||{},window.dataLayer.push(Object.assign({event:t},e)),typeof window.gtag=="function"&&window.gtag("event",t,e),typeof window.fbq=="function"&&window.fbq(t==="whatsapp_click"?"track":"trackCustom",t==="whatsapp_click"?"Contact":t,e)}var M=c("#year");M&&(M.textContent=new Date().getFullYear());function D(){var t="site_origin",e=k.get(t,!0);if(e)return e;var a=new URLSearchParams(location.search),n="";try{n=document.referrer?new URL(document.referrer).hostname.replace(/^www\./,""):""}catch{}var i=[a.get("utm_source")||n||"acesso direto"];return a.get("utm_medium")&&i.push(a.get("utm_medium")),e=i.join(" / "),k.set(t,e,!0),e}function z(t){return t.replace(/\s*\(origem:[^)]*\)\s*$/,"")+" (origem: "+D()+")"}function H(t){return"https://wa.me/"+m.whatsapp+"?text="+encodeURIComponent(z(t))}p('a[href*="wa.me/"]').forEach(function(t){var e;try{e=new URL(t.href)}catch{return}var a=e.searchParams.get("text")||`Ol\xE1, vim pelo site do Dr. Darlan N\xF3brega.

Quero saber os hor\xE1rios e o valor da consulta.`;t.href=H(a)}),(function(){var t=p(".term");if(!t.length)return;var e=document.createElement("div");e.className="tip",e.id="tip",e.setAttribute("role","tooltip"),document.body.appendChild(e);var a=null;function n(r){a&&a!==r&&a.setAttribute("aria-expanded","false"),a=r,e.textContent=r.getAttribute("data-tip"),e.classList.add("is-on"),r.setAttribute("aria-describedby","tip"),r.setAttribute("aria-expanded","true");var f=r.getBoundingClientRect(),d=e.offsetWidth,s=e.offsetHeight;e.style.left=Math.max(12,Math.min(window.innerWidth-d-12,f.left+f.width/2-d/2))+"px";var g=f.top-s-10;g<8&&(g=f.bottom+10),e.style.top=g+"px",h("termo_explicado",{termo:r.textContent})}function i(){a&&(a.removeAttribute("aria-describedby"),a.setAttribute("aria-expanded","false"),a=null),e.classList.remove("is-on")}t.forEach(function(r){r.setAttribute("aria-expanded","false"),r.addEventListener("pointerenter",function(f){f.pointerType==="mouse"&&n(r)}),r.addEventListener("pointerleave",function(f){f.pointerType==="mouse"&&i()}),r.addEventListener("focus",function(){n(r)}),r.addEventListener("blur",i),r.addEventListener("click",function(){n(r)})}),document.addEventListener("keydown",function(r){r.key==="Escape"&&i()}),document.addEventListener("click",function(r){r.target.closest(".term")||i()}),window.addEventListener("scroll",i,{passive:!0})})(),p('img[loading="lazy"]').forEach(function(t){var e=function(){t.classList.add("is-loaded")};t.complete&&t.naturalWidth?e():(t.addEventListener("load",e),t.addEventListener("error",e))}),(function(){var t=c("#fxNoise");if(!t)return;var e=t.getContext("webgl",{antialias:!1,alpha:!1});if(!e)return;var a="attribute vec2 a_position;void main(){gl_Position=vec4(a_position,0.0,1.0);}",n=`#ifdef GL_FRAGMENT_PRECISION_HIGH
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
`;function i(o,R){var x=e.createShader(o);return e.shaderSource(x,R),e.compileShader(x),x}var r=e.createProgram();if(e.attachShader(r,i(e.VERTEX_SHADER,a)),e.attachShader(r,i(e.FRAGMENT_SHADER,n)),e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS)){t.style.display="none";return}e.useProgram(r);var f=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,f),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);var d=e.getAttribLocation(r,"a_position");e.enableVertexAttribArray(d),e.vertexAttribPointer(d,2,e.FLOAT,!1,0,0);var s=function(o){return e.getUniformLocation(r,o)},g=s("u_scene");e.uniform3fv(s("u_colors"),new Float32Array([.04,.07,.14,1,.855,.475,.78,.62,.25,.06,.1,.2,.06,.1,.2,.06,.1,.2,.06,.1,.2,.06,.1,.2])),e.uniform4f(s("u_shape"),1.48,.52,.51,.186),e.uniform4f(s("u_surface"),2.752,1.005,0,1),e.uniform4f(s("u_finish"),0,0,0,.032),e.uniform4f(s("u_transform"),1,.6458,0,0),e.uniform4f(s("u_space"),0,0,0,0),e.uniform4f(s("u_cursor"),0,2,.65,.46);var u=0,y=!1,b=!document.hidden,S=performance.now();function l(){var o=t.getBoundingClientRect(),R=Math.min(1,Math.sqrt(12e5/Math.max(1,o.width*o.height))),x=Math.max(1,Math.round(o.width*R)),C=Math.max(1,Math.round(o.height*R));(t.width!==x||t.height!==C)&&(t.width=x,t.height=C,e.viewport(0,0,x,C))}function v(o){u=0,l(),e.uniform4f(g,t.width,t.height,(o-S)/1e3*.822,4),e.drawArrays(e.TRIANGLES,0,3),!E&&y&&b&&(u=requestAnimationFrame(v))}function _(){!u&&y&&b&&(u=requestAnimationFrame(v))}new IntersectionObserver(function(o){y=o[0].isIntersecting,y?_():u&&(cancelAnimationFrame(u),u=0)}).observe(t),document.addEventListener("visibilitychange",function(){b=!document.hidden,b?_():u&&(cancelAnimationFrame(u),u=0)}),window.addEventListener("resize",function(){E&&requestAnimationFrame(v)})})(),(function(){if(E)return;var t="main .eyebrow, main h2, main h3, main p, main dt, main dd, main li, main .mirror__close",e=p(t).filter(function(r){return!(r.closest(".hero, .expand, .faq-a, .trust, .check-card, .tl-item > .tl-node, .compare")||r.tagName==="LI"&&(r.querySelector("p, h3")||r.classList.contains("tl-item"))||r.parentElement&&r.parentElement.closest("p, li")&&r.tagName!=="LI")}),a=!1;function n(){a=!1;for(var r=window.innerHeight||800,f=r*.94,d=r*.26,s=0;s<e.length;s++){var g=e[s].getBoundingClientRect().top,u=A((f-g)/d);e[s].style.opacity=u<1?u.toFixed(3):"",e[s].style.transform=u<1?"translate3d(0,"+((1-u)*16).toFixed(1)+"px,0)":""}}function i(){a||(a=!0,requestAnimationFrame(n))}window.addEventListener("scroll",i,{passive:!0}),window.addEventListener("resize",i),n()})(),p(".compare").forEach(function(t){var e=c(".compare__range",t),a=!1,n=function(){var i=Number(e.value);t.style.setProperty("--pos",i+"%"),e.setAttribute("aria-valuetext",i+"% antes, "+(100-i)+"% depois")};e.addEventListener("input",function(){n(),a||(a=!0,h("antes_depois_interacao",{caso:t.getAttribute("data-name")}))}),n()}),p(".faq-q").forEach(function(t){t.addEventListener("click",function(){var e=t.getAttribute("aria-expanded")==="true";p(".faq-q").forEach(function(a){a.setAttribute("aria-expanded","false"),a.closest(".faq-item").classList.remove("is-open")}),e||(t.setAttribute("aria-expanded","true"),t.closest(".faq-item").classList.add("is-open"),h("faq_aberto",{pergunta:t.textContent.trim().slice(0,80)}))})});var F=p(".reveal");if("IntersectionObserver"in window){var P=new IntersectionObserver(function(t){t.forEach(function(e){e.isIntersecting&&(e.target.classList.add("visible"),P.unobserve(e.target))})},{threshold:.12});F.forEach(function(t){P.observe(t)})}else F.forEach(function(t){t.classList.add("visible")});var w=c("#apresentacao"),L=c("#timeline"),T=c(".hero__stage"),O=c("#inicio"),q={expand:!0,timeline:!0,hero:!0};w&&!E&&(w.classList.add("expand--live"),w.style.setProperty("--p",0));function I(){var t=window.innerHeight,e;if(q.expand&&w&&w.classList.contains("expand--live")&&(e=w.getBoundingClientRect(),w.style.setProperty("--p",A(-e.top/((e.height-t)*.65)).toFixed(3))),q.timeline&&L){e=L.getBoundingClientRect();var a=t*.62;L.style.setProperty("--tp",A((a-e.top-26)/(e.height-52)).toFixed(3)),p(".tl-item",L).forEach(function(n){var i=c(".tl-node",n).getBoundingClientRect();n.classList.toggle("is-on",i.top+i.height/2<a)})}q.hero&&T&&!E&&T.style.setProperty("--par",A(window.scrollY/600).toFixed(3))}"IntersectionObserver"in window&&[["expand",w],["timeline",L],["hero",O]].forEach(function(t){t[1]&&new IntersectionObserver(function(e){q[t[0]]=e[0].isIntersecting,I()},{rootMargin:"120px 0px"}).observe(t[1])}),window.addEventListener("resize",I),(function(){var t=c("#expandCard"),e=c("#expandVideo"),a=c("#expandPlay");if(!(!t||!e||!a)){var n={};a.addEventListener("click",function(){if(!e.getAttribute("src")){var i=navigator.connection||{},r=window.matchMedia("(max-width: 680px)").matches||i.saveData;e.setAttribute("src",r&&e.dataset.srcSm||e.dataset.src)}t.classList.add("is-playing"),e.play().catch(function(){}),h("video_play")}),e.addEventListener("timeupdate",function(){if(e.duration){var i=Math.floor(e.currentTime/e.duration*4)*25;i>=25&&!n[i]&&(n[i]=1,h("video_progresso",{percentual:i}))}}),e.addEventListener("ended",function(){h("video_progresso",{percentual:100})})}})(),(function(){var t=c("#mapBox"),e=c("#mapLoad");!t||!e||e.addEventListener("click",function(){var a=document.createElement("iframe");a.title=t.getAttribute("data-title"),a.src=t.getAttribute("data-src"),a.referrerPolicy="no-referrer-when-downgrade",a.loading="lazy",t.replaceChildren(a),h("mapa_carregado")})})(),(function(){var t=c("#header"),e=c("#announce"),a=c("#progressBar"),n=c("#stickyCta"),i=c("#agendar"),r=!1,f={};function d(){var l=window.scrollY;t.classList.toggle("is-scrolled",l>24),e.classList.toggle("is-hidden",l>24),I();var v=document.documentElement.scrollHeight-window.innerHeight,_=v>0?Math.min(1,l/v):0;a.style.transform="scaleX("+_+")",[25,50,75,100].forEach(function(o){_*100>=o-1&&!f[o]&&(f[o]=1,h("rolagem",{percentual:o}))}),r=!1}if(window.addEventListener("scroll",function(){r||(r=!0,requestAnimationFrame(d))},{passive:!0}),d(),"IntersectionObserver"in window){var s=!1,g=!1,u=function(){var l=s&&!g;n.classList.toggle("is-visible",l)};new IntersectionObserver(function(l){s=!l[0].isIntersecting,u()}).observe(O),new IntersectionObserver(function(l){g=l[0].isIntersecting,u()}).observe(i);var y=p(".header__nav a"),b={};y.forEach(function(l){b[l.getAttribute("href").slice(1)]=l});var S=new IntersectionObserver(function(l){l.forEach(function(v){var _=b[v.target.id];_&&v.isIntersecting&&(y.forEach(function(o){o.classList.remove("is-active"),o.removeAttribute("aria-current")}),_.classList.add("is-active"),_.setAttribute("aria-current","true"))})},{rootMargin:"-45% 0px -50% 0px"});Object.keys(b).forEach(function(l){var v=document.getElementById(l);v&&S.observe(v)})}})(),document.addEventListener("click",function(t){var e=t.target.closest("a[data-cta-call]");e&&h("ligacao_click",{cta_location:e.dataset.ctaCall})}),document.addEventListener("click",function(t){var e=t.target.closest("a[data-cta]");e&&(h("whatsapp_click",{cta_location:e.dataset.cta}),e.classList.contains("btn")&&/wa\.me/.test(e.href)&&(e.classList.add("is-loading"),setTimeout(function(){e.classList.remove("is-loading")},1400)))}),(function(){var t=m.ga4||m.metaPixel||m.gtm;if(!t)return;function e(){if(window.__analytics)return;window.__analytics=!0;function i(f){var d=document.createElement("script");d.async=!0,d.src=f,document.head.appendChild(d)}if(m.gtm&&(window.dataLayer.push({"gtm.start":Date.now(),event:"gtm.js"}),i("https://www.googletagmanager.com/gtm.js?id="+m.gtm)),m.ga4&&(i("https://www.googletagmanager.com/gtag/js?id="+m.ga4),window.gtag=function(){window.dataLayer.push(arguments)},window.gtag("js",new Date),window.gtag("config",m.ga4)),m.metaPixel){var r=window.fbq=function(){r.callMethod?r.callMethod.apply(r,arguments):r.queue.push(arguments)};r.push=r,r.loaded=!0,r.version="2.0",r.queue=[],i("https://connect.facebook.net/en_US/fbevents.js"),window.fbq("init",m.metaPixel),window.fbq("track","PageView")}}var a=k.get("consent");if(a==="granted"){e();return}if(a!=="denied"){var n=document.createElement("div");n.className="consent",n.setAttribute("role","dialog"),n.setAttribute("aria-label","Aviso de cookies"),n.innerHTML='<p>Usamos cookies de medi\xE7\xE3o para entender como o site \xE9 usado e melhorar o atendimento. Voc\xEA escolhe. Saiba mais na <a href="privacidade.html">pol\xEDtica de privacidade</a>.</p><div class="consent__actions"><button type="button" class="btn btn--primary" data-c="granted">Aceitar</button><button type="button" class="btn btn--ghost" data-c="denied">Recusar</button></div>',n.addEventListener("click",function(i){var r=i.target.closest("[data-c]");r&&(k.set("consent",r.getAttribute("data-c")),n.remove(),r.getAttribute("data-c")==="granted"&&e())}),document.body.appendChild(n)}})()})();
