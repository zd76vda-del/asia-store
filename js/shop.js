// صفحات الزبون
import { html, useState, useEffect, useRef, useMemo } from '../vendor/htm-preact.js';
import { SHOP, GOVS, GROUPS, CATS, FAULTS, DEVICES, STATUS, SSTATUS } from './data.js';
import { S, draft, useStore, save, nf, iqd, src, search, listFor, live, byId, cat, cartLines, setQty, checkCode, totals, placeOrder, placeService, validPhone, cleanPhone, digits, norm, wa, go, when } from './store.js';
import { Icon, Tag, Grid, Card, Qty, Field, Dialog, DemoLine, buy, toast, Logo } from './ui.js';

const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- البنر المتحرك ----------
export function Hero() {
  const list = S.banners.filter(b => b.on), box = useRef(), [i, setI] = useState(0), [play, setPlay] = useState(!calm()), hold = useRef(false);
  const to = n => { const el = box.current, k = (n + list.length) % list.length, s = el?.children[k]; if (s) el.scrollTo({ left: s.offsetLeft, behavior: calm() ? 'auto' : 'smooth' }); };
  useEffect(() => { if (!play || list.length < 2) return; const t = setInterval(() => { if (!hold.current && !document.hidden && !document.documentElement.classList.contains('intro-on')) to(i + 1); }, 6500); return () => clearInterval(t); }, [play, i, list.length]);
  const scrolled = () => { const el = box.current; setI(Math.round(Math.abs(el.scrollLeft) / el.clientWidth)); };
  if (!list.length) return null;
  return html`<section class="hero" aria-roledescription="بنر متحرك" aria-label="العروض" onMouseEnter=${() => hold.current = true} onMouseLeave=${() => hold.current = false} onFocusIn=${() => hold.current = true} onFocusOut=${() => hold.current = false}
      onKeyDown=${e => { if (e.key === 'ArrowLeft') to(i + 1); if (e.key === 'ArrowRight') to(i - 1); }}>
    <div class="slides" ref=${box} onScroll=${scrolled} tabindex="0" aria-label="اسحب يمين أو يسار">
      ${list.map((b, k) => html`<div class="slide" key=${b.id} aria-hidden=${k !== i ? 'true' : null} inert=${k !== i}>
        <div class="wrap">
          <div class="slide-t">${k === 0 ? html`<h1><b>${b.title}</b><span>${b.light}</span></h1>` : html`<h2><b>${b.title}</b><span>${b.light}</span></h2>`}<p>${b.text}</p><a class="btn white" href=${'#' + b.to}>${b.cta}</a></div>
          <div class=${'slide-i ' + (b.img.startsWith('data:') ? 'up' : b.img)}><img src=${src(b.img)} alt="" fetchpriority=${k ? 'low' : 'high'}/>${b.price ? html`<${Tag} big price=${b.price}/>` : null}</div>
        </div></div>`)}
    </div>
    ${list.length > 1 && html`<div class="hero-c wrap"><div>
      <button onClick=${() => to(i - 1)} aria-label="البنر السابق"><${Icon} n="chevron-right"/></button>
      <div class="dots">${list.map((b, k) => html`<button key=${b.id} class=${k === i ? 'on' : ''} onClick=${() => to(k)} aria-label=${'البنر ' + (k + 1) + ': ' + b.title} aria-current=${k === i ? 'true' : null}><i/></button>`)}</div>
      <button onClick=${() => to(i + 1)} aria-label="البنر التالي"><${Icon} n="chevron-left"/></button>
      <button onClick=${() => setPlay(!play)} aria-label=${play ? 'وقّف الحركة' : 'شغّل الحركة'}><${Icon} n=${play ? 'pause' : 'play'} s=${18}/></button></div></div>`}
  </section>`;
}

// ---------- البوابات ----------
function Gates() {
  const n = g => listFor(g).length;
  return html`<section class="wrap gates" aria-label="أقسام المتجر">
    ${['electronics', 'home'].map(g => html`<div class=${'gate ' + g} key=${g}>
      <a class="gate-h" href=${'#g-' + g}><h2>${GROUPS[g].name}</h2><p>${GROUPS[g].note}</p></a>
      <ul>${CATS.filter(c => c.group === g).map(c => html`<li key=${c.id}><a href=${'#c-' + c.id}><span><img src=${src(c.img)} alt="" loading="lazy" width="150" height="150"/></span>${c.name}</a></li>`)}</ul></div>`)}
    <a class="gate fix" href="#service"><img src="img/repair.webp" alt="" loading="lazy"/><div><h2>الصيانة</h2><p>هواتف وأجهزة لوحية وأجهزة منزلية. احجز، وتابع جهازك من هنا.</p><span class="btn white">احجز صيانة</span></div></a>
  </section>`;
}

// ---------- مساعد الاختيار ----------
const BUD = [25000, 50000, 100000, 250000, 1000000];
function Finder() {
  const [c, setC] = useState('watches'), [b, setB] = useState(50000);
  const all = listFor(c), hit = all.filter(p => p.price <= b && p.stock > 0).sort((a, z) => z.price - a.price), cheap = Math.min(...all.map(p => p.price));
  return html`<section class="finder"><div class="wrap">
    <h2><b>ما تعرف شنو تختار؟</b><span>كمّل الجملة</span></h2>
    <p class="say">أدوّر على <span class="pick"><select id="f-cat" aria-label="القسم" value=${c} onChange=${e => setC(e.target.value)}>${CATS.map(x => html`<option value=${x.id} selected=${x.id === c}>${x.name}</option>`)}</select></span> وميزانيتي لحد <span class="pick"><select id="f-bud" aria-label="الميزانية" value=${b} onChange=${e => setB(+e.target.value)}>${BUD.map(x => html`<option value=${x} selected=${x === b}>${nf(x)}</option>`)}</select></span> دينار.</p>
    <div aria-live="polite">${hit.length ? html`<div class="row">${hit.slice(0, 4).map(p => html`<${Card} key=${p.id} p=${p}/>`)}</div>` : html`<div class="empty small"><p>${all.length ? `أقل سعر بهذا القسم ${iqd(cheap)}.` : 'هذا القسم فارغ حالياً.'}</p>${all.length ? html`<button class="btn line" onClick=${() => setB(BUD.find(x => x >= cheap))}>ارفع الميزانية</button>` : null}</div>`}</div>
  </div></section>`;
}
const Head = ({ b, l, to, t }) => html`<div class="head"><h2><b>${b}</b>${l && html`<span>${l}</span>`}</h2>${to && html`<a href=${to}>${t}</a>`}</div>`;

export function Steps() {
  return html`<ol class="steps">
    <li><i>1</i><div><h3>اختار المنتج</h3><p>دوس «أضف للسلة» على أي منتج يعجبك.</p></div></li>
    <li><i>2</i><div><h3>اكتب اسمك ورقمك</h3><p>ما تحتاج حساب ولا كلمة سر. بس الاسم والهاتف والعنوان.</p></div></li>
    <li><i>3</i><div><h3>استلم وادفع</h3><p>نتصل بيك نأكد الطلب، وتدفع من يوصلك.</p></div></li></ol>`;
}

export function Home() {
  useStore();
  const off = listFor('offers').sort((a, b) => (a.demo ? 1 : 0) - (b.demo ? 1 : 0) || (1 - b.price / b.old) - (1 - a.price / a.old)), picks = listFor('picks').filter(p => !(p.old > p.price));
  return html`<${Hero}/><${Gates}/>
    ${off.length > 0 && html`<section class="wrap sec"><${Head} b="أسعار نازلة" l="قبل وبعد" to="#g-offers" t="كل العروض"/><${Grid} list=${off.slice(0, 4)}/></section>`}
    <${Finder}/>
    ${picks.length > 0 && html`<section class="wrap sec"><${Head} b="مختارات المحل" to="#g-picks" t="كل المختارات"/><${Grid} list=${picks.slice(0, 8)}/></section>`}
    <section class="wrap sec"><${Head} b="أول مرة تطلب أونلاين؟" l="ثلاث خطوات بس"/><${Steps}/></section>`;
}

// ---------- الأقسام ----------
export function Catalog({ view, q }) {
  useStore();
  const base = useMemo(() => q !== undefined ? search(q) : listFor(view), [view, q, S.products, S.products.length]);
  const top = Math.max(0, ...base.map(p => p.price));
  const [f, setF] = useState({ brands: [], max: 0, off: false, in: false }), [sort, setSort] = useState('pick'), [sheet, setSheet] = useState(false);
  useEffect(() => setF({ brands: [], max: 0, off: false, in: false }), [view, q]);
  const brands = [...new Set(base.filter(p => !p.demo || p.brand).map(p => p.brand))];
  let list = base.filter(p => (!f.brands.length || f.brands.includes(p.brand)) && (!f.max || p.price <= f.max) && (!f.off || p.old > p.price) && (!f.in || p.stock > 0));
  if (sort === 'low') list = [...list].sort((a, b) => a.price - b.price); if (sort === 'high') list = [...list].sort((a, b) => b.price - a.price);
  if (sort === 'pick' && q === undefined) list = [...list].sort((a, b) => (b.stock > 0) - (a.stock > 0) || (b.pick ? 1 : 0) - (a.pick ? 1 : 0));
  const c = cat(view), g = GROUPS[view] ? view : c?.group;
  const title = q !== undefined ? (q ? `نتائج «${q}»` : 'اكتب اللي تدور عليه') : c?.name || GROUPS[view]?.name || { all: 'كل الأجهزة', offers: 'العروض', picks: 'مختارات المحل' }[view];
  const steps = [25000, 50000, 100000, 250000, 500000].filter(x => x < top);
  const n = f.brands.length + (f.max ? 1 : 0) + (f.off ? 1 : 0) + (f.in ? 1 : 0), clear = () => setF({ brands: [], max: 0, off: false, in: false });
  const Filters = html`<div class="filters">
    ${steps.length > 0 && html`<fieldset><legend>السعر</legend>${[0, ...steps].map(x => html`<label key=${x}><input type="radio" name="max" checked=${f.max === x} onChange=${() => setF({ ...f, max: x })}/>${x ? 'لحد ' + nf(x) : 'كل الأسعار'}</label>`)}</fieldset>`}
    ${brands.length > 1 && html`<fieldset><legend>الماركة</legend>${brands.map(b => html`<label key=${b}><input type="checkbox" checked=${f.brands.includes(b)} onChange=${() => setF({ ...f, brands: f.brands.includes(b) ? f.brands.filter(x => x !== b) : [...f.brands, b] })}/>${b}</label>`)}</fieldset>`}
    <fieldset><legend>إظهار</legend><label><input type="checkbox" checked=${f.off} onChange=${() => setF({ ...f, off: !f.off })}/>العروض فقط</label><label><input type="checkbox" checked=${f.in} onChange=${() => setF({ ...f, in: !f.in })}/>المتوفر فقط</label></fieldset></div>`;
  return html`<div class="wrap page">
    <nav class="crumb" aria-label="مكانك بالموقع"><a href="#home">الرئيسية</a>${c && html`<${Icon} n="chevron-left" s=${16}/><a href=${'#g-' + c.group}>${GROUPS[c.group].name}</a>`}</nav>
    <h1 class="title">${title}</h1>
    ${q === undefined && html`<nav class="chips scroll" aria-label="الأقسام">${(g ? CATS.filter(x => x.group === g) : CATS).map(x => html`<a key=${x.id} href=${view === x.id ? '#g-' + x.group : '#c-' + x.id} class=${view === x.id ? 'on' : ''} aria-current=${view === x.id ? 'page' : null}><${Icon} n=${x.icon} s=${18}/>${x.name}</a>`)}</nav>`}
    <div class="cat">
      <aside aria-label="تصفية النتائج"><div class="aside-h"><h2>صفّي النتائج</h2>${n > 0 && html`<button class="link" onClick=${clear}>امسح التصفية</button>`}</div>${Filters}</aside>
      <div>
        <div class="bar"><p aria-live="polite">${list.length === 1 ? 'منتج واحد' : list.length === 2 ? 'منتجان' : list.length <= 10 ? list.length + ' منتجات' : list.length + ' منتج'}</p>
          <button class="btn line f-open" onClick=${() => setSheet(true)}><${Icon} n="sliders-horizontal" s=${18}/>تصفية${n ? ` (${n})` : ''}</button>
          <label class="sort">الترتيب <select id="sort" value=${sort} onChange=${e => setSort(e.target.value)}><option value="pick">المقترح</option><option value="low">الأرخص أولاً</option><option value="high">الأغلى أولاً</option></select></label></div>
        ${list.length ? html`<${Grid} list=${list}/>` : q === '' ? html`<${Popular}/>` : html`<div class="empty"><h2>ما لقينا منتج مطابق</h2><p>${n ? 'جرب تمسح التصفية، أو وسّع السعر.' : 'جرب كلمة أقصر مثل «سماعة»، أو راسلنا ونشوفه بالمحل.'}</p>${n ? html`<button class="btn" onClick=${clear}>امسح التصفية</button>` : html`<a class="btn" href=${wa('مرحباً، أدور على: ' + (q || ''))} target="_blank" rel="noopener">اسأل بالواتساب</a>`}</div>`}
      </div></div>
    ${sheet && html`<${Dialog} title="صفّي النتائج" side="bottom" onClose=${() => setSheet(false)} foot=${html`<button class="btn wide" onClick=${() => setSheet(false)}>اعرض ${list.length} منتج</button>`}>${Filters}<//>`}
  </div>`;
}
const Popular = () => html`<div class="pop"><p>ابدأ من قسم:</p><div class="chips">${CATS.map(x => html`<a key=${x.id} href=${'#c-' + x.id}><${Icon} n=${x.icon} s=${18}/>${x.name}</a>`)}</div></div>`;

// ---------- البحث ----------
export function SearchBox({ auto, onGo }) {
  const [q, setQ] = useState(''), [open, setOpen] = useState(false), [k, setK] = useState(-1), box = useRef();
  const hits = q.trim() ? search(q).slice(0, 5) : [], w = norm(q), cats = w ? CATS.filter(c => norm(c.name + ' ' + c.words + ' ' + (c.also || '')).split(/\s+/).some(x => x.replace(/^ال/, '').startsWith(w.replace(/^ال/, '')))).slice(0, 2) : [];
  const items = [...cats.map(c => ['c-' + c.id, c]), ...hits.map(p => ['p-' + p.id, p])];
  useEffect(() => { const f = e => !box.current?.contains(e.target) && setOpen(false); document.addEventListener('pointerdown', f); return () => document.removeEventListener('pointerdown', f); }, []);
  const leave = h => { setOpen(false); setK(-1); if (h) go(h); onGo?.(); };
  const submit = e => { e.preventDefault(); if (k >= 0 && items[k]) return leave(items[k][0]); if (!q.trim()) return; window.__q = q.trim(); location.hash === '#find' ? dispatchEvent(new HashChangeEvent('hashchange')) : go('find'); leave(); };
  return html`<form class="search" role="search" ref=${box} onSubmit=${submit}>
    <input id=${auto ? 'q-m' : 'q'} type="search" autofocus=${auto} placeholder="اكتب شنو تدور: سماعة، شاحن، قلاية" aria-label="ابحث بالمتجر" value=${q} autocomplete="off" role="combobox" aria-expanded=${open && items.length > 0} aria-controls="sug" aria-activedescendant=${k >= 0 ? 'sg' + k : null}
      onInput=${e => { setQ(e.target.value); setOpen(true); setK(-1); }} onFocus=${() => setOpen(true)}
      onKeyDown=${e => { if (e.key === 'ArrowDown') { e.preventDefault(); setK(Math.min(k + 1, items.length - 1)); } if (e.key === 'ArrowUp') { e.preventDefault(); setK(Math.max(k - 1, -1)); } if (e.key === 'Escape') setOpen(false); }}/>
    <button aria-label="ابحث"><${Icon} n="search"/></button>
    ${open && q.trim() && html`<div class="sug" id="sug" role="listbox">${items.length ? items.map(([h, x], n) => html`<a key=${h} id=${'sg' + n} role="option" aria-selected=${n === k} class=${n === k ? 'on' : ''} href=${'#' + h} onClick=${() => leave()}>${x.group ? html`<span class="sq"><${Icon} n=${x.icon}/></span><span>قسم ${x.name}</span>` : html`<span class="sq"><img src=${src(x.img)} alt=""/></span><span>${x.name}</span><b>${nf(x.price)}</b>`}</a>`) : html`<p>ما لقينا «${q}». جرب كلمة ثانية.</p>`}</div>`}
  </form>`;
}

// ---------- المنتج ----------
export function Product({ id }) {
  useStore();
  const p = byId(id), [ci, setCi] = useState(0), [n, setN] = useState(1), [vi, setVi] = useState('');
  useEffect(() => { setCi(0); setN(1); setVi(''); }, [id]);
  if (!p || p.hide) return html`<div class="wrap page"><div class="empty"><h1>هذا المنتج ما عاد موجود</h1><p>يمكن خلص أو تغيّر. شوف باقي المنتجات.</p><a class="btn" href="#g-all">كل الأجهزة</a></div></div>`;
  const cs = p.colors || [], col = cs[ci] || {}, c = cat(p.cat), have = p.stock > 0;
  const rel = [...listFor(p.cat).filter(x => x.id !== p.id), ...(c?.group === 'electronics' ? listFor('acc').filter(x => x.cat !== p.cat) : listFor('home').filter(x => x.cat !== p.cat))].filter((x, i, a) => a.indexOf(x) === i).slice(0, 4);
  const now = () => { if (buy(p, col.name || '', n, false)) go('checkout'); };
  return html`<div class="wrap page">
    <nav class="crumb" aria-label="مكانك بالموقع"><a href="#home">الرئيسية</a><${Icon} n="chevron-left" s=${16}/><a href=${'#c-' + p.cat}>${c?.name}</a></nav>
    <div class="pd">
      <div><div class="pd-i"><img src=${src(vi || col.img || p.img)} alt=${p.name + (col.name ? '، ' + col.name : '')}/><${Tag} big price=${p.price} old=${p.old} style=${{ left: (p.tag?.[0] ?? 32) + '%', top: (p.tag?.[1] ?? 80) + '%' }}/></div>
        ${p.more?.length > 0 && html`<div class="thumbs">${[col.img || p.img, ...p.more].map((m, i) => html`<button key=${m} class=${'sq' + ((vi || col.img || p.img) === m ? ' on' : '')} onClick=${() => setVi(i ? m : '')} aria-label=${'الصورة ' + (i + 1)}><img src=${src(m)} alt=""/></button>`)}</div>`}</div>
      <div class="pd-t">
        <h1>${p.name}</h1>
        <ul class="pills">${(p.pills || []).map(x => html`<li key=${x}>${x}</li>`)}</ul>
        <p class="lead">${p.desc}</p>
        <p class="price"><b>${nf(p.price)}</b> د.ع ${p.old > p.price && html`<s>${nf(p.old)}</s><em>توفر ${nf(p.old - p.price)}</em>`}</p>
        ${p.demo && html`<${DemoLine}>الاسم والسعر مثال للعرض، ويتبدلون ببضاعة المحل.<//>`}
        ${cs.length > 0 && html`<fieldset class="colors"><legend>اللون: <b>${col.name}</b></legend>${cs.map((x, i) => html`<label key=${i} title=${x.name}><input type="radio" name="color" checked=${i === ci} onChange=${() => { setCi(i); setVi(''); }} aria-label=${x.name}/><i style=${{ background: x.hex }}/></label>`)}</fieldset>`}
        ${have ? html`<div class="buy"><${Qty} v=${n} max=${p.stock} on=${v => setN(Math.max(1, Math.min(v, p.stock)))}/><button class="btn" onClick=${now}>اشتري هسه</button><button class="btn line" onClick=${() => buy(p, col.name || '', n)}><${Icon} n="shopping-bag" s=${20}/>أضف للسلة</button></div>` : html`<p class="out big">نفد حالياً. راسلنا ونبلغك من يرجع.</p>`}
        <a class="wa" href=${wa(`مرحباً، أريد أسأل عن: ${p.name}${col.name ? '، اللون ' + col.name : ''}`)} target="_blank" rel="noopener"><${Icon} n="message-circle"/>اسأل عن هذا المنتج بالواتساب</a>
        <ul class="facts"><li><${Icon} n="truck"/><span><b>توصيل ${iqd(S.ship)}</b> لأي محافظة</span></li><li><${Icon} n="banknote"/><span><b>الدفع عند الاستلام</b> بدون بطاقة</span></li><li><${Icon} n="package"/><span>${have ? html`<b>متوفر</b> ${p.stock <= 4 ? `، باقي ${p.stock}` : 'بالمحل'}` : 'غير متوفر حالياً'}</span></li></ul>
      </div></div>
    ${rel.length > 0 && html`<section class="sec"><${Head} b="يفيدك وياه"/><${Grid} list=${rel}/></section>`}
    ${have && html`<div class="stick"><div><b>${nf(p.price)}</b> د.ع</div><button class="btn" onClick=${now}>اشتري هسه</button></div>`}
  </div>`;
}

// ---------- السلة ----------
const Line = ({ l }) => { const im = l.p.colors?.find(c => c.name === l.color)?.img || l.p.img; return html`<li class="cl"><a href=${'#p-' + l.id} class="sq"><img src=${src(im)} alt=""/></a><div><a href=${'#p-' + l.id}>${l.p.name}</a><p>${l.color}</p><div class="line-f"><${Qty} v=${l.qty} max=${l.p.stock} label="سلة" on=${q => setQty(l, q)}/><b>${iqd(l.p.price * l.qty)}</b></div></div></li>`; };

export function Code() {
  const [v, setV] = useState(''), [e, setE] = useState(''), t = totals();
  if (S.code) return html`<div class="code-on"><span><${Icon} n="tag" s=${18}/><b>${S.code.toUpperCase()}</b>${t.codeErr ? '' : ' خصم ' + iqd(t.off)}</span><button class="link" onClick=${() => save(s => { s.code = ''; })}>شيل الكود</button>${t.codeErr && html`<p class="err">${t.codeErr}</p>`}</div>`;
  const add = ev => { ev.preventDefault(); if (!v.trim()) return setE('اكتب الكود أولاً.'); const r = checkCode(v, t.sub); if (r.err) return setE(r.err); setE(''); save(s => { s.code = v.trim(); }); setV(''); };
  return html`<form class="code" onSubmit=${add}><label for="code">عندك كود خصم؟</label><div><input id="code" dir="ltr" value=${v} onInput=${x => { setV(x.target.value); setE(''); }} autocomplete="off"/><button class="btn line">فعّل الكود</button></div>${e && html`<p class="err" role="alert">${e}</p>`}</form>`;
}
export const Sum = () => { const t = totals(); return html`<dl class="sum"><div><dt>المنتجات</dt><dd>${iqd(t.sub)}</dd></div>${t.off > 0 && html`<div class="off"><dt>الخصم</dt><dd>-${iqd(t.off)}</dd></div>`}<div><dt>التوصيل</dt><dd>${iqd(t.ship)}</dd></div><div class="tot"><dt>المجموع</dt><dd>${iqd(t.total)}</dd></div></dl>`; };

export function Cart({ onClose }) {
  useStore(); const L = cartLines();
  return html`<${Dialog} title="سلتك" side="start" onClose=${onClose} foot=${L.length > 0 && html`<${Sum}/><a class="btn wide" href="#checkout" onClick=${onClose}>كمّل الطلب</a><button class="btn text wide" onClick=${onClose}>كمّل التسوق</button>`}>
    ${L.length ? html`<ul class="lines">${L.map(l => html`<${Line} key=${l.id + l.color} l=${l}/>`)}</ul>` : html`<div class="empty small"><${Icon} n="shopping-bag" s=${40}/><h3>سلتك فارغة</h3><p>دوس «أضف للسلة» على أي منتج ويظهر هنا.</p><a class="btn" href="#g-all" onClick=${onClose}>تصفّح الأجهزة</a></div>`}<//>`;
}

// ---------- الطلب ----------
const useDraft = key => { const [f, set] = useState({ ...draft[key] }); return [f, (k, v) => { const n = { ...draft[key], [k]: v }; draft[key] = n; set(n); }]; };
const focusBad = () => setTimeout(() => document.querySelector('.field.bad input,.field.bad select,.field.bad textarea')?.focus(), 0);

export function Checkout() {
  useStore();
  const L = cartLines(), [f, set] = useDraft('order'), [e, setE] = useState({});
  if (!L.length) return html`<div class="wrap page"><div class="empty"><h1>ماكو شي بالسلة</h1><p>اختار منتج أولاً وبعدها كمّل الطلب من هنا.</p><a class="btn" href="#g-all">تصفّح الأجهزة</a></div></div>`;
  const check = () => { const x = {}; if ((f.name || '').trim().length < 3) x.name = 'اكتب اسمك حتى نعرف لمن نسلّم الطلب.'; if (!validPhone(f.phone)) x.phone = 'الرقم لازم يبدي بـ 07 ويكون 11 رقم.'; if (!f.gov) x.gov = 'اختار المحافظة.'; if ((f.addr || '').trim().length < 4) x.addr = 'اكتب المنطقة وأقرب نقطة دالة.'; return x; };
  const send = ev => { ev.preventDefault(); const x = check(); setE(x); if (Object.keys(x).length) return focusBad(); go('done-' + placeOrder(f)); };
  const bind = (k) => ({ id: 'o-' + k, value: f[k] || '', onInput: ev => { set(k, ev.target.value); if (e[k]) setE({ ...e, [k]: '' }); }, 'aria-invalid': !!e[k], 'aria-describedby': e[k] ? 'o-' + k + '-e' : null });
  return html`<div class="wrap page"><h1 class="title">كمّل طلبك</h1>
    <form class="co" onSubmit=${send} novalidate>
      <div class="co-f"><h2>وين نوصّل الطلب؟</h2>
        <${Field} id="o-name" label="الاسم" err=${e.name}><input ...${bind('name')} autocomplete="name"/><//>
        <${Field} id="o-phone" label="رقم الهاتف" err=${e.phone} hint="نتصل على هذا الرقم حتى نأكد الطلب."><input ...${bind('phone')} type="tel" inputmode="tel" dir="ltr" placeholder="07xx xxx xxxx" autocomplete="tel"/><//>
        <${Field} id="o-gov" label="المحافظة" err=${e.gov}><select ...${bind('gov')} onChange=${ev => { set('gov', ev.target.value); setE({ ...e, gov: '' }); }}><option value="">اختار المحافظة</option>${GOVS.map(g => html`<option value=${g} selected=${f.gov === g}>${g}</option>`)}</select><//>
        <${Field} id="o-addr" label="العنوان" err=${e.addr} hint="المنطقة وأقرب نقطة دالة، مثل: زيونة، قرب المول."><input ...${bind('addr')} autocomplete="street-address"/><//>
        <${Field} id="o-note" label="ملاحظة (إذا تحب)"><textarea ...${bind('note')} rows="2"/><//>
        <div class="pay"><${Icon} n="banknote"/><div><b>الدفع عند الاستلام</b><p>تدفع نقداً للمندوب من يوصلك الطلب.</p></div></div></div>
      <aside class="co-s"><h2>طلبك</h2><ul class="lines">${L.map(l => html`<${Line} key=${l.id + l.color} l=${l}/>`)}</ul></aside>
      <div class="co-e"><${Sum}/><button class="btn wide">أرسل الطلب</button></div>
    </form><div class="co-code"><${Code}/></div></div>`;
}

export function Done({ no }) {
  useStore();
  const o = S.orders.find(o => o.no === no), s = S.service.find(o => o.no === no), r = o || s;
  if (!r) return html`<div class="wrap page"><div class="empty"><h1>ما لقينا هذا الطلب</h1><a class="btn" href="#track">تابع بطلب ثاني</a></div></div>`;
  const msg = o ? `مرحباً آسيا ستور، طلبي رقم ${o.no}\n${o.lines.map(l => `${l.qty} × ${l.name}${l.color ? ' (' + l.color + ')' : ''}`).join('\n')}\nالمجموع ويا التوصيل: ${iqd(o.total)}\nالاسم: ${o.name}\nالهاتف: ${o.phone}\nالعنوان: ${o.gov}، ${o.addr}` : `مرحباً آسيا ستور، طلب صيانة رقم ${s.no}\nالجهاز: ${s.device} ${s.model}\nالمشكلة: ${s.fault}\nالاسم: ${s.name}\nالهاتف: ${s.phone}`;
  return html`<div class="wrap page done"><span class="ok"><${Icon} n="check" s=${40}/></span>
    <h1><b>${o ? 'وصلنا طلبك' : 'انحجز طلب الصيانة'}</b><span>رقمه <bdi>${no}</bdi></span></h1>
    <p class="lead">${o ? html`نتصل بيك على <bdi>${o.phone}</bdi> حتى نأكد، وبعدها يطلع لـ${o.gov}. المجموع ${iqd(o.total)} تدفعها عند الاستلام.` : html`نتصل بيك على <bdi>${s.phone}</bdi> حتى نحدد موعد فحص الجهاز والكلفة قبل التصليح.`}</p>
    <div class="acts"><a class="btn" href=${wa(msg)} target="_blank" rel="noopener"><${Icon} n="message-circle" s=${20}/>أرسل نسخة بالواتساب</a><a class="btn line" href="#track">تابع الطلب</a></div>
    <${DemoLine}>هذه نسخة عرض: الطلب ينحفظ بهذا المتصفح فقط ويظهر بلوحة التحكم، وما يوصل للمحل.<//></div>`;
}

// ---------- التتبع ----------
const Prog = ({ st, map }) => { const ks = Object.keys(map).filter(k => k !== 'no'), at = ks.indexOf(st); return st === 'no' ? html`<p class="err">هذا الطلب ملغي.</p>` : html`<ol class="prog">${ks.map((k, i) => html`<li key=${k} class=${i <= at ? 'on' : ''} aria-current=${i === at ? 'step' : null}><i>${i < at && html`<${Icon} n="check" s=${14}/>`}</i>${map[k]}</li>`)}</ol>`; };
const Ticket = ({ r }) => html`<article class="ticket"><header><h3>${r.lines ? 'طلب' : 'صيانة'} <bdi>${r.no}</bdi></h3><span>${when(r.at)}</span></header><p>${r.lines ? r.lines.map(l => `${l.qty} × ${l.name}`).join('، ') : `${r.device}${r.model ? ' ' + r.model : ''}، ${r.fault}`}</p>${r.total && html`<p><b>${iqd(r.total)}</b> ويا التوصيل</p>`}<${Prog} st=${r.st} map=${r.lines ? STATUS : SSTATUS}/></article>`;
export function Track() {
  useStore();
  const [no, setNo] = useState(''), [ph, setPh] = useState(''), [res, setRes] = useState(null), all = [...S.orders, ...S.service], mine = S.mine.map(n => all.find(r => r.no === n)).filter(Boolean);
  const find = e => { e.preventDefault(); const k = no.trim().toUpperCase().replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)); setRes(all.find(r => r.no === k && r.phone === cleanPhone(ph)) || 'x'); };
  return html`<div class="wrap page nar"><h1 class="title">تابع طلبك</h1>
    ${mine.length > 0 && html`<section class="mine"><h2>طلباتك من هذا الجهاز</h2>${mine.map(r => html`<${Ticket} key=${r.no} r=${r}/>`)}</section>`}
    <form class="find" onSubmit=${find}><h2>${mine.length ? 'طلب ثاني؟' : 'اكتب رقم الطلب والهاتف'}</h2><${Field} id="t-no" label="رقم الطلب" hint="يبدي بحرف A للطلبات أو S للصيانة."><input id="t-no" dir="ltr" value=${no} onInput=${e => setNo(e.target.value)} placeholder="A1046"/><//><${Field} id="t-ph" label="رقم الهاتف"><input id="t-ph" type="tel" dir="ltr" value=${ph} onInput=${e => setPh(e.target.value)} placeholder="07xx xxx xxxx"/><//><button class="btn wide">اعرض الحالة</button></form>
    <div aria-live="polite">${res === 'x' ? html`<div class="empty small"><p>ما لقينا طلب بهذا الرقم ويا هذا الهاتف. راجع الرقمين، أو اتصل بينا.</p></div>` : res && html`<${Ticket} r=${res}/>`}</div></div>`;
}

// ---------- الصيانة ----------
export function Service() {
  useStore();
  const [f, set] = useDraft('service'), [e, setE] = useState({});
  const pick = (k, v) => { set(k, v); setE({ ...e, [k]: '' }); };
  const send = ev => { ev.preventDefault(); const x = {}; if (!f.device) x.device = 'اختار نوع الجهاز.'; if (!f.fault) x.fault = 'اختار المشكلة، أو «مشكلة ثانية».'; if ((f.name || '').trim().length < 3) x.name = 'اكتب اسمك.'; if (!validPhone(f.phone)) x.phone = 'الرقم لازم يبدي بـ 07 ويكون 11 رقم.'; setE(x); if (Object.keys(x).length) return focusBad(); go('done-' + placeService(f)); };
  return html`<section class="svc-h"><div class="wrap"><div><h1><b>صيانة الأجهزة</b><span>اشرح المشكلة، والباقي علينا</span></h1><p>نفحص الجهاز ونكلك الكلفة، وما نبدي إلا بموافقتك.</p></div><img src="img/repair.webp" alt=""/></div></section>
  <div class="wrap page"><form class="svc" onSubmit=${send} novalidate>
    <fieldset class=${'opts dev' + (e.device ? ' bad field' : '')}><legend>شنو الجهاز؟</legend><div>${DEVICES.map(([d, ic]) => html`<label key=${d}><input type="radio" name="device" checked=${f.device === d} onChange=${() => pick('device', d)}/><span><${Icon} n=${ic} s=${28}/>${d}</span></label>`)}</div>${e.device && html`<p class="err">${e.device}</p>`}</fieldset>
    <fieldset class=${'opts' + (e.fault ? ' bad field' : '')}><legend>شنو المشكلة؟</legend><div>${FAULTS.map(d => html`<label key=${d}><input type="radio" name="fault" checked=${f.fault === d} onChange=${() => pick('fault', d)}/><span>${d}</span></label>`)}</div>${e.fault && html`<p class="err">${e.fault}</p>`}</fieldset>
    <div class="two"><${Field} id="s-model" label="موديل الجهاز (إذا تعرفه)"><input id="s-model" value=${f.model || ''} onInput=${x => set('model', x.target.value)}/><//><${Field} id="s-note" label="تفاصيل أكثر"><input id="s-note" value=${f.note || ''} onInput=${x => set('note', x.target.value)}/><//>
    <${Field} id="s-name" label="الاسم" err=${e.name}><input id="s-name" autocomplete="name" value=${f.name || ''} onInput=${x => pick('name', x.target.value)}/><//><${Field} id="s-phone" label="رقم الهاتف" err=${e.phone}><input id="s-phone" type="tel" inputmode="tel" dir="ltr" autocomplete="tel" placeholder="07xx xxx xxxx" value=${f.phone || ''} onInput=${x => pick('phone', x.target.value)}/><//></div>
    <button class="btn">احجز الصيانة</button></form></div>`;
}

export function Help() {
  const qa = [['شلون أطلب؟', 'اختار المنتج ودوس «أضف للسلة»، وبعدها «كمّل الطلب» واكتب اسمك ورقمك وعنوانك.'], ['شكد التوصيل؟', `${iqd(S.ship)} لأي محافظة، وتنضاف للمجموع قبل ما ترسل الطلب.`], ['لازم أسوي حساب؟', 'لا. تطلب مباشرة بدون حساب ولا كلمة سر.'], ['شلون أدفع؟', 'نقداً من يوصلك الطلب.'], ['ما أعرف أستخدم الموقع، شلون أطلب؟', 'اتصل بينا أو راسلنا بالواتساب، ونكتب الطلب عنك.']];
  return html`<div class="wrap page nar"><h1 class="title">شلون أطلب؟</h1><${Steps}/><section class="qa">${qa.map(([q, a]) => html`<details key=${q}><summary>${q}<${Icon} n="plus" s=${20}/></summary><p>${a}</p></details>`)}</section><div class="acts"><a class="btn" href=${wa('مرحباً، أحتاج مساعدة بالطلب')} target="_blank" rel="noopener"><${Icon} n="message-circle" s=${20}/>راسلنا بالواتساب</a><a class="btn line" href=${'tel:' + SHOP.phones[0]}><${Icon} n="phone" s=${20}/><bdi>${SHOP.phones[0]}</bdi></a></div></div>`;
}
