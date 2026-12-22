// شاشة الترحيب: اللوغو ينرسم مجسم، تنطلق منه الأجهزة، وبعدها «ابدأ التسوق».
// ثلاث طرق للعرض، والزائر ما ينتظر أبداً:
//   1) هاتف: فيديو كامل الخلفية يشتغل مباشرة، بدون WebGL.
//   2) حاسبة ولوحي: فيديو بخلفية شفافة (الألوان فوق وقناع الشفافية جوّه، والشيدر يجمعهم).
//   3) إذا الفيديو ما اشتغل أو توقف: نفس المشهد بصور متحركة، يشتغل على أي جهاز.
// العبارة والزر مربوطين بالوقت، مو بالفيديو، فيظهرون بكل الأحوال.
const root = document.getElementById('intro'), doc = document.documentElement;
const $ = s => root.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const TEXT_AT = 2.75, BURST_AT = 1.22, LATEST = 4600;
let run = 0, stop = () => {};

const wait = ms => new Promise(r => setTimeout(r, ms));
const ratio = () => innerWidth / innerHeight, isPhone = () => ratio() <= .62, isTall = () => ratio() <= 1.2;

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
function still(id) { if (id !== run) return; const im = $('.in-st > img'); im.src = isTall() ? 'media/intro-tall.webp' : 'media/intro-wide.webp'; im.hidden = false; $('canvas').hidden = true; root.classList.add('i-ready', 'i-pic'); setTimeout(() => words(id), calm ? 0 : 500); }

// نفس مشهد الفيديو بصور: [الملف، يسار، فوق، عرض، ارتفاع] كنسبة من المسرح
const FLY = [['t2', 9.17, 13.89, 24.03, 21.44], ['t1', 70.42, 11.67, 19.86, 26.22], ['t6', 7.92, 67.11, 24.17, 22.78], ['t7', 69.17, 67.11, 21.94, 21.67], ['t0', 39.72, 10.33, 24.31, 11.67], ['t5', 6.11, 43.44, 13.33, 15.89], ['t4', 81.39, 42.22, 13.19, 14.56], ['t8', 41.53, 79.56, 18.06, 13.67]];
const LOGO = ['tL', 26.39, 31, 47.36, 38];
const pic = (a, cls) => { const im = new Image(); im.src = `media/fly/${a[0]}.webp`; im.alt = ''; im.className = cls; Object.assign(im.style, { left: a[1] + '%', top: a[2] + '%', width: a[3] + '%', height: a[4] + '%' }); return im; };
const ready = im => im.decode ? im.decode().catch(() => { }) : wait(200);

async function sprites(id, settled) {
  if (id !== run) return; if (!isTall()) return still(id);
  const box = $('.in-fly'), logo = pic(LOGO, 'fl-l'), dev = FLY.map(a => pic(a, 'fl-d')), bits = [];
  box.replaceChildren(logo, ...dev); await Promise.race([Promise.all([logo, ...dev].map(ready)), wait(2500)]); if (id !== run) return;
  root.classList.add('i-ready', 'i-spr'); $('canvas').hidden = true;
  const W = box.clientWidth, H = box.clientHeight, float = () => dev.forEach((d, i) => d.animate([{ transform: 'none' }, { transform: `translateY(${i % 2 ? 7 : -7}px) rotate(${i % 3 - 1}deg)` }], { duration: 2300 + i * 170, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' }));
  if (settled === true) { root.classList.add('i-burst'); float(); return words(id); }
  // الرسم: خط اللوغو أولاً، بعدها يصير مجسم
  dev.forEach(d => { d.style.opacity = 0; });
  if (!settled) { const line = $('.in-line'); line.classList.add('on'); logo.style.opacity = 0; await wait(900); if (id !== run) return; logo.style.opacity = ''; line.classList.remove('on'); }
  logo.animate([{ transform: 'perspective(900px) rotateY(34deg) scale(.86)', opacity: settled ? 1 : 0 }, { transform: 'perspective(900px) rotateY(8deg) scale(1.13)', opacity: 1, offset: .45 }, { transform: 'none', opacity: 1 }], { duration: 620, easing: 'cubic-bezier(.2,.8,.3,1)' });
  await wait(170); if (id !== run) return; root.classList.add('i-burst');
  const cols = ['#ff6fa8', '#f7a58f', '#a487cb', '#6e9ddd', '#ffd0e6'];
  for (let i = 0; i < 16; i++) { const b = document.createElement('i'), t = i * 2.399, r = .26 + (i % 5) * .07; b.className = 'fl-b'; b.style.background = cols[i % 5]; box.append(b); bits.push(b.animate([{ transform: 'translate(0,0) scale(.2)', opacity: 0 }, { opacity: 1, offset: .12 }, { transform: `translate(${Math.cos(t) * r * W * 1.25}px,${Math.sin(t) * r * H * 1.1}px) rotate(${i * 95}deg) scale(1)`, opacity: .85 }], { duration: 1700, easing: 'cubic-bezier(.1,.75,.25,1)', fill: 'forwards' })); }
  const all = dev.map((d, i) => {
    const a = FLY[i], x = (50 - a[1] - a[3] / 2) / 100 * W, y = (50 - a[2] - a[4] / 2) / 100 * H, s = x > 0 ? -1 : 1; d.style.opacity = '';
    return d.animate([
      { transform: `translate(${x}px,${y}px) perspective(700px) rotateY(${s * 200}deg) rotate(${s * 50}deg) scale(.08)`, opacity: 0, easing: 'cubic-bezier(.15,.6,.3,1)' },
      { transform: `translate(${x * .45}px,${y * .45}px) perspective(700px) rotateY(${s * 95}deg) rotate(${s * 26}deg) scale(.85)`, opacity: 1, offset: .26, easing: 'cubic-bezier(.2,.7,.2,1)' },
      { transform: `translate(${-x * .07}px,${-y * .07}px) perspective(700px) rotateY(${s * -12}deg) rotate(${s * -5}deg) scale(1.1)`, offset: .68, easing: 'ease-in-out' },
      { transform: 'none', opacity: 1 }], { duration: 1500, delay: i * 85, fill: 'backwards' }).finished.catch(() => { });
  });
  setTimeout(() => words(id), 1250); await Promise.all(all); if (id === run) float();
}

async function play(id) {
  const phone = isPhone(), tall = isTall(), v = phone ? $('.in-ph') : document.createElement('video'), ab = new AbortController(), net = navigator.connection; let raf = 0, url, on = false;
  stop = () => { cancelAnimationFrame(raf); ab.abort(); v.pause(); if (phone) { v.hidden = true; v.removeAttribute('src'); v.load(); } else v.remove(); url && URL.revokeObjectURL(url); $('.in-fly').replaceChildren(); $('.in-line').classList.remove('on'); };
  if (calm) return still(id);
  const fall = settled => { if (id !== run) return; cancelAnimationFrame(raf); ab.abort(); v.pause(); if (phone && !settled) v.hidden = true; return tall ? sprites(id, settled).then(() => { if (phone && id === run) v.hidden = true; }) : still(id); };
  if (tall) [LOGO, ...FLY].forEach(a => { new Image().src = `media/fly/${a[0]}.webp`; });
  if (net?.saveData || /(^|-)2g|3g/.test(net?.effectiveType || '')) return fall(false);
  try {
    const m = root.dataset, slow = setTimeout(() => ab.abort(), phone ? 2200 : 5000);
    const blob = await load(phone ? 'media/intro-phone.mp4' : tall ? 'media/intro-tall.mp4' : 'media/intro-wide.mp4', +(phone ? m.p : tall ? m.t : m.w), $('.in-l i'), ab.signal); clearTimeout(slow); if (id !== run) return;
    url = URL.createObjectURL(blob); Object.assign(v, { muted: true, defaultMuted: true, playsInline: true, preload: 'auto', src: url }); v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); if (phone) v.hidden = false; else { v.className = 'in-v'; root.append(v); }
    const limit = (p, ms) => Promise.race([p, wait(ms).then(() => { throw new Error('slow'); })]);
    await limit(new Promise((ok, no) => { if (v.readyState > 1) ok(); v.onloadeddata = ok; v.onerror = no; }), 1800);
    const draw = phone ? null : painter($('canvas'), v); draw?.(); await limit(v.play(), 900); if (id !== run) return;
    // ما نعتبره شغال إلا إذا تقدم فعلاً
    let last = v.currentTime, seen = performance.now();
    const dead = () => { if (id !== run || v.ended) return; if (v.currentTime !== last) { last = v.currentTime; seen = performance.now(); } else if (!document.hidden && performance.now() - seen > 650) return fall(on && last > .9 && (last > 2.3 || 'burst')); setTimeout(dead, 120); };
    dead();
    const tick = () => {
      if (id !== run) return; if (!on && v.currentTime > 0) { on = true; if (!phone) $('canvas').hidden = false; root.classList.add('i-ready', ...(phone ? ['i-vid'] : [])); }
      if (draw && v.readyState > 1) draw(); if (v.currentTime > BURST_AT) root.classList.add('i-burst'); if (v.currentTime > TEXT_AT) words(id);
      if (v.ended) { words(id); root.classList.add('i-float'); return; }
      raf = requestAnimationFrame(tick);
    }; tick();
  } catch { if (id === run) fall(false); }
}

function open() {
  const id = ++run; stop(); root.hidden = false; root.className = 'intro'; doc.classList.add('lock', 'intro-on'); doc.classList.remove('no-intro');
  document.getElementById('app').inert = true; $('canvas').hidden = true; $('.in-st > img').hidden = true; $('.in-l i').style.transform = 'scaleX(0)'; $('.kash').textContent = '';
  setTimeout(() => words(id), LATEST); // ضمان أخير: الزر يظهر مهما صار
  play(id);
}

let leaving = false;
async function enter() {
  if (leaving || root.hidden) return; leaving = true; try { sessionStorage.setItem('asia-intro', '1'); } catch { }
  const app = document.getElementById('app'), to = document.querySelector('.top .logo')?.getBoundingClientRect(); scrollTo(0, 0);
  const end = () => { run++; stop(); root.hidden = true; root.className = 'intro'; app.inert = false; doc.classList.remove('lock', 'intro-on'); leaving = false; document.getElementById('main')?.focus({ preventScroll: true }); };
  if (calm || !root.animate || !root.classList.contains('i-ready')) { if (!calm && root.animate) await root.animate({ opacity: [1, 0] }, 260).finished.catch(() => { }); return end(); }
  const ease = 'cubic-bezier(.72,0,.16,1)', st = $('.in-st').getBoundingClientRect(), stg = $('.in-st'), w = !isTall(), h = st.height * (w ? .4 : .36), cy = st.top + st.height * (w ? .375 : .5);
  // اللوغو يطير لمكانه بالهيدر، والمتجر يطلع من جوّه
  const src = document.querySelector('.top .logo'), fly = src?.cloneNode(true);
  if (fly && to?.width) {
    Object.assign(fly.style, { position: 'fixed', zIndex: 101, left: to.left + 'px', top: to.top + 'px', width: to.width + 'px', height: to.height + 'px', transformOrigin: '0 0' }); document.body.append(fly);
    const s = h / to.height, x = st.left + st.width / 2 - to.width * s / 2 - to.left, y = cy - h / 2 - to.top; src.style.visibility = 'hidden';
    fly.animate([{ transform: `translate(${x}px,${y}px) scale(${s})`, opacity: 0 }, { opacity: 1, offset: .13 }, { transform: 'none', opacity: 1 }], { duration: 980, easing: ease, fill: 'both' }).finished.catch(() => { }).then(() => { src.style.visibility = ''; fly.remove(); });
  }
  root.classList.add('i-out'); setTimeout(() => doc.classList.remove('intro-on'), 330);
  $('.in-t').animate({ opacity: [1, 0], transform: ['none', 'translateY(-40px)'] }, { duration: 260, fill: 'both' });
  [stg, $('.in-ph')].forEach((p, k) => p.animate([{ opacity: 1, transform: getComputedStyle(p).transform }, { opacity: 0, transform: (k ? 'translate(-50%,-26vh)' : 'translateY(-26vh)') + ' scale(1.35)' }], { duration: 330, easing: 'cubic-bezier(.3,0,.7,.6)', fill: 'both' }));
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
