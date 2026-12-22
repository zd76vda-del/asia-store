// شاشة الترحيب: اللوغو ينرسم مجسم، تنطلق منه الأجهزة، وبعدها «ابدأ التسوق».
// الفيديو نصّين: الألوان فوق وقناع الشفافية جوّه، والشيدر يجمعهم حتى تبقى الخلفية شفافة.
const root = document.getElementById('intro'), doc = document.documentElement;
const $ = s => root.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const TEXT_AT = 2.75, BURST_AT = 1.22;
let run = 0, stop = () => {};

const wait = ms => new Promise(r => setTimeout(r, ms));
const isWide = () => innerWidth / innerHeight > 1;

async function load(url, size, bar, signal) {
  const r = await fetch(url, { signal }); if (!r.ok) throw new Error('media');
  if (!r.body) return r.blob();
  const rd = r.body.getReader(), parts = []; let got = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; bar.style.transform = `scaleX(${Math.min(1, got / size)})`; }
  return new Blob(parts, { type: 'video/mp4' });
}

function painter(cv, v) {
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) throw new Error('webgl');
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 u;void main(){u=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}'));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec2 u;uniform sampler2D t;void main(){float a=texture2D(t,vec2(u.x,.5+u.y*.498+.001)).r;a=clamp((a-.03)/.94,0.,1.);vec3 c=texture2D(t,vec2(u.x,u.y*.498+.001)).rgb;gl_FragColor=vec4(min(c,vec3(a)),a);}'));
  gl.linkProgram(p); gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  cv.width = v.videoWidth; cv.height = v.videoHeight / 2; gl.viewport(0, 0, cv.width, cv.height);
  return () => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, v); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
}

// الكشيدة تتمدد مثل عناوين البوستات
function stretch(id) { const k = $('.kash'); let n = calm ? 6 : 0; k.textContent = 'ـ'.repeat(n); if (calm) return; const t = setInterval(() => { if (id !== run || ++n > 6) return clearInterval(t); k.textContent = 'ـ'.repeat(n); }, 65); }
const words = id => { if (id !== run || root.classList.contains('i-say')) return; root.classList.add('i-say'); stretch(id); setTimeout(() => id === run && $('.go').focus({ preventScroll: true, focusVisible: false }), 500); };
function still(id) { if (id !== run) return; const im = $('.in-st img'); im.src = isWide() ? 'media/intro-wide.webp' : 'media/intro-tall.webp'; im.hidden = false; $('canvas').hidden = true; root.classList.add('i-ready', 'i-pic'); setTimeout(() => words(id), calm ? 0 : 500); }

async function play(id) {
  const wide = isWide(), cv = $('canvas'), v = document.createElement('video'), ab = new AbortController(); let raf = 0, url;
  stop = () => { cancelAnimationFrame(raf); ab.abort(); v.pause(); v.remove(); url && URL.revokeObjectURL(url); };
  if (calm || navigator.connection?.saveData) return still(id);
  const slow = setTimeout(() => { if (!v.src) { ab.abort(); } }, 6000);
  try {
    const m = root.dataset, blob = await load(wide ? 'media/intro-wide.mp4' : 'media/intro-tall.mp4', +(wide ? m.w : m.t), $('.in-l i'), ab.signal); clearTimeout(slow); if (id !== run) return;
    url = URL.createObjectURL(blob); Object.assign(v, { muted: true, playsInline: true, preload: 'auto', src: url }); v.setAttribute('playsinline', ''); v.className = 'in-v'; root.append(v);
    await Promise.race([new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = no; }), wait(4000).then(() => { throw new Error('decode'); })]);
    const draw = painter(cv, v); draw(); await v.play(); if (id !== run) return;
    cv.hidden = false; root.classList.add('i-ready');
    const tick = () => {
      if (id !== run) return; if (v.readyState > 1) draw();
      if (v.currentTime > BURST_AT) root.classList.add('i-burst'); if (v.currentTime > TEXT_AT) words(id);
      if (v.ended) { root.classList.add('i-float'); return; }
      raf = requestAnimationFrame(tick);
    }; tick();
  } catch { clearTimeout(slow); still(id); }
}

function open() {
  const id = ++run; stop(); root.hidden = false; root.className = 'intro'; doc.classList.add('lock', 'intro-on'); doc.classList.remove('no-intro');
  document.getElementById('app').inert = true; $('canvas').hidden = true; $('.in-st img').hidden = true; $('.in-l i').style.transform = 'scaleX(0)'; $('.kash').textContent = '';
  play(id);
}

let leaving = false;
async function enter() {
  if (leaving || root.hidden) return; leaving = true; try { sessionStorage.setItem('asia-intro', '1'); } catch { }
  const app = document.getElementById('app'), to = document.querySelector('.top .logo')?.getBoundingClientRect(); scrollTo(0, 0);
  const end = () => { run++; stop(); root.hidden = true; root.className = 'intro'; app.inert = false; doc.classList.remove('lock', 'intro-on'); leaving = false; document.getElementById('main')?.focus({ preventScroll: true }); };
  if (calm || !root.animate || !root.classList.contains('i-ready')) { if (!calm && root.animate) await root.animate({ opacity: [1, 0] }, 260).finished.catch(() => { }); return end(); }
  const ease = 'cubic-bezier(.72,0,.16,1)', st = $('.in-st').getBoundingClientRect(), pic = $('.in-st'), w = st.width / st.height > 1, h = st.height * (w ? .4 : .36), cy = st.top + st.height * (w ? .375 : .5);
  // اللوغو يطير لمكانه بالهيدر، والمتجر يطلع من جوّه
  const src = document.querySelector('.top .logo'), fly = src?.cloneNode(true);
  if (fly && to?.width) {
    Object.assign(fly.style, { position: 'fixed', zIndex: 101, left: to.left + 'px', top: to.top + 'px', width: to.width + 'px', height: to.height + 'px', transformOrigin: '0 0' }); document.body.append(fly);
    const s = h / to.height, x = st.left + st.width / 2 - to.width * s / 2 - to.left, y = cy - h / 2 - to.top; src.style.visibility = 'hidden';
    fly.animate([{ transform: `translate(${x}px,${y}px) scale(${s})`, opacity: 0 }, { opacity: 1, offset: .13 }, { transform: 'none', opacity: 1 }], { duration: 980, easing: ease, fill: 'both' }).finished.catch(() => { }).then(() => { src.style.visibility = ''; fly.remove(); });
  }
  root.classList.add('i-out'); setTimeout(() => doc.classList.remove('intro-on'), 330);
  $('.in-t').animate({ opacity: [1, 0], transform: ['none', 'translateY(-40px)'] }, { duration: 260, fill: 'both' });
  pic.animate([{ opacity: 1, transform: getComputedStyle(pic).transform }, { opacity: 0, transform: 'translateY(-26vh) scale(1.35)' }], { duration: 330, easing: 'cubic-bezier(.3,0,.7,.6)', fill: 'both' });
  app.animate([{ transform: 'translateY(46vh)' }, { transform: 'none' }], { duration: 980, easing: ease });
  const bg = $('.in-bg').animate([{ transform: 'none', borderRadius: '0' }, { borderRadius: '0 0 50% 50%/0 0 16vh 16vh', offset: .45 }, { transform: 'translateY(-112%)', borderRadius: '0 0 50% 50%/0 0 4vh 4vh' }], { duration: 940, delay: 40, easing: ease, fill: 'both' });
  await bg.finished.catch(() => { }); root.hidden = true; root.getAnimations({ subtree: true }).forEach(a => a.cancel()); end();
}

root.addEventListener('click', e => { if (e.target.closest('.go,.skip-i')) enter(); });
let ty = 0;
root.addEventListener('wheel', e => { if (e.deltaY > 12 && root.classList.contains('i-say')) enter(); }, { passive: true });
root.addEventListener('touchstart', e => { ty = e.touches[0].clientY; }, { passive: true });
root.addEventListener('touchend', e => { if (ty - e.changedTouches[0].clientY > 60) enter(); }, { passive: true });
addEventListener('keydown', e => { if (!root.hidden && (e.key === 'Escape' || (e.key === 'ArrowDown' && root.classList.contains('i-say')))) enter(); });
if (!calm && matchMedia('(hover:hover)').matches) root.addEventListener('pointermove', e => { const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; root.style.setProperty('--mx', x.toFixed(3)); root.style.setProperty('--my', y.toFixed(3)); });

window.asiaIntro = open;
if (doc.classList.contains('no-intro')) root.hidden = true; else open();
