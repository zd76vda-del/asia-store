// لوحة التحكم: نموذج عمل، كل تغيير بيها يظهر بالمتجر مباشرة بنفس المتصفح
import { html, useState } from '../vendor/htm-preact.js';
import { CATS, STATUS, SSTATUS, GROUPS } from './data.js';
import { S, save, useStore, nf, iqd, src, byId, cat, when, digits, norm, resetAll, storageFull } from './store.js';
import { Icon, Logo, Field, Dialog, toast } from './ui.js';

const TABS = [['orders', 'الطلبات', 'clipboard-list'], ['products', 'المنتجات', 'package'], ['banners', 'البنرات', 'image'], ['coupons', 'أكواد الخصم', 'tag'], ['service', 'الصيانة', 'wrench'], ['shop', 'التوصيل والإعلان', 'truck']];
const num = v => +digits(v) || 0;

// يصغّر الصورة قبل الحفظ
const shrink = (file, max = 700) => new Promise((ok, no) => { const im = new Image(), u = URL.createObjectURL(file); im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/webp', .82)); }; im.onerror = no; im.src = u; });
const Upload = ({ v, on, id }) => html`<div class="up-f"><span class="sq">${v && html`<img src=${src(v)} alt=""/>`}</span><label class="btn line" for=${id}><${Icon} n="image" s=${18}/>${v ? 'بدّل الصورة' : 'أضف صورة'}</label><input id=${id} class="vh" type="file" accept="image/*" onChange=${async e => { const f = e.target.files[0]; if (!f) return; try { on(await shrink(f)); } catch { toast('هذا الملف مو صورة. اختار JPG أو PNG.'); } }}/></div>`;
const Switch = ({ on, set, label }) => html`<button type="button" role="switch" aria-checked=${on} aria-label=${label} class="sw" onClick=${() => set(!on)}><i/></button>`;

// رقم يتعدل بمكانه وينحفظ من تطلع من الحقل
const Num = ({ v, on, label }) => { const [t, set] = useState(null); return html`<input class="num" dir="ltr" inputmode="numeric" aria-label=${label} value=${t ?? nf(v)} onFocus=${e => { set(String(v)); setTimeout(() => e.target.select()); }} onInput=${e => set(e.target.value)} onBlur=${() => { if (t !== null && digits(t) !== '' && num(t) !== v) { on(num(t)); toast('انحفظ التغيير'); } set(null); }} onKeyDown=${e => e.key === 'Enter' && e.target.blur()}/>`; };

function Orders() {
  const [f, setF] = useState('all'), [open, setOpen] = useState(S.orders[0]?.no);
  const cnt = k => S.orders.filter(o => o.st === k).length, day = new Date().toDateString();
  const active = S.orders.filter(o => o.st !== 'no'), low = S.products.filter(p => !p.hide && p.stock <= 3);
  const L = S.orders.filter(o => f === 'all' || o.st === f);
  return html`<div class="stats"><div class="main"><b>${cnt('new')}</b><span>طلبات جديدة تنتظر اتصال</span></div><div><b>${active.filter(o => new Date(o.at).toDateString() === day).length}</b><span>طلبات اليوم</span></div><div><b>${nf(active.reduce((n, o) => n + o.total - o.ship, 0))}</b><span>مبيعات كل الطلبات، د.ع بدون توصيل</span></div><div><b>${low.length}</b><span>منتجات قربت تخلص</span></div></div>
  <div class="chips scroll">${[['all', 'الكل'], ...Object.entries(STATUS)].map(([k, t]) => html`<button key=${k} class=${f === k ? 'on' : ''} aria-pressed=${f === k} onClick=${() => setF(k)}>${t} <small>${k === 'all' ? S.orders.length : cnt(k)}</small></button>`)}</div>
  <div class="olist">${L.length ? L.map(o => html`<article key=${o.no} class=${'ord st-' + o.st}><div class="ord-h"><button aria-expanded=${open === o.no} onClick=${() => setOpen(open === o.no ? '' : o.no)}><bdi>${o.no}</bdi><span>${o.name}<small>${o.gov}، ${when(o.at)}</small></span><b>${iqd(o.total)}</b><${Icon} n="chevron-left" s=${18}/></button>
    <select aria-label=${'حالة الطلب ' + o.no} value=${o.st} onChange=${e => { const v = e.target.value; save(s => { const x = s.orders.find(x => x.no === o.no), was = x.st; x.st = v; if ((was === 'no') !== (v === 'no')) x.lines.forEach(l => { const p = s.products.find(p => p.id === l.id); if (p) p.stock = Math.max(0, p.stock + (v === 'no' ? l.qty : -l.qty)); }); }); toast(`الطلب ${o.no}: ${STATUS[v]}`); }}>${Object.entries(STATUS).map(([k, t]) => html`<option value=${k} selected=${o.st === k}>${t}</option>`)}</select></div>
    ${open === o.no && html`<div class="ord-b"><ul>${o.lines.map(l => html`<li><span>${l.qty} × ${l.name}${l.color ? '، ' + l.color : ''}</span><b>${nf(l.price * l.qty)}</b></li>`)}${o.off > 0 && html`<li><span>خصم ${o.code}</span><b>-${nf(o.off)}</b></li>`}<li><span>توصيل</span><b>${nf(o.ship)}</b></li></ul><p><bdi><a href=${'tel:' + o.phone}>${o.phone}</a></bdi><br/>${o.gov}، ${o.addr}${o.note && html`<br/>ملاحظة: ${o.note}`}</p></div>`}</article>`) : html`<div class="empty small"><p>ماكو طلبات بهذه الحالة.</p></div>`}</div>`;
}

const blank = { name: '', brand: '', cat: 'phones', price: 0, old: 0, stock: 1, img: '', pills: [], desc: '', colors: [], words: '', pick: false };
function ProductForm({ p, onClose }) {
  const [f, set] = useState({ ...blank, ...p, pills: (p.pills || []).join('، '), colors: (p.colors || []).map(c => c.name).join('، ') }), [e, setE] = useState({}), up = (k, v) => { set(x => ({ ...x, [k]: v })); setE(x => ({ ...x, [k]: '' })); };
  const ok = ev => {
    ev?.preventDefault(); const x = {}, price = num(f.price), old = num(f.old);
    if (f.name.trim().length < 3) x.name = 'اكتب اسم المنتج.'; if (!price) x.price = 'اكتب السعر بالدينار.'; if (old && old <= price) x.old = 'السعر قبل الخصم لازم يكون أعلى من السعر الحالي.'; if (!f.img) x.img = 'أضف صورة للمنتج.';
    setE(x); if (Object.keys(x).length) return;
    const list = t => t.split(/[،,]/).map(s => s.trim()).filter(Boolean), hex = { 'أسود': '#1b1a20', 'أبيض': '#f4f2ef', 'رمادي': '#8f8a88', 'فضي': '#b9b0bf', 'أزرق': '#3b6fd1', 'أحمر': '#c4283c', 'وردي': '#dd6a8b', 'ذهبي': '#d6b36a', 'أخضر': '#3f8a5a', 'بنفسجي': '#5a3fa0', 'بيج': '#cdbf98' };
    const colors = list(f.colors).map(n => (p.colors || []).find(c => c.name === n) || { name: n, hex: hex[n] || '#b9b0bf' });
    // إذا تبدلت الصورة الرئيسية، صور الألوان القديمة ما تبقى فوقها
    const fixed = f.img !== p.img ? colors.map(({ img, ...c }) => c) : colors;
    save(s => { const o = { ...f, name: f.name.trim(), price, old, stock: num(f.stock), pills: list(f.pills), colors: fixed, demo: false, tag: f.tag }; if (p.id) Object.assign(s.products.find(q => q.id === p.id), o); else s.products.unshift({ ...o, id: s.pid++ }); });
    if (storageFull()) toast('ذاكرة نسخة العرض امتلت. استخدم صور أصغر.'); else toast(p.id ? 'انحفظ المنتج' : 'انضاف المنتج للمتجر', p.id ? null : ['شوفه', '#c-' + f.cat]); onClose();
  };
  return html`<${Dialog} title=${p.id ? 'عدّل المنتج' : 'منتج جديد'} onClose=${onClose} foot=${html`<button class="btn" onClick=${ok}>${p.id ? 'احفظ المنتج' : 'أضف للمتجر'}</button><button class="btn text" onClick=${onClose}>إلغاء</button>`}>
    <form class="two" onSubmit=${ok}><div class=${'full' + (e.img ? ' field bad' : '')}><${Upload} id="p-img" v=${f.img} on=${v => up('img', v)}/>${e.img && html`<p class="err">${e.img}</p>`}</div>
    <div class="full"><${Field} id="p-name" label="اسم المنتج" err=${e.name}><input id="p-name" value=${f.name} onInput=${x => up('name', x.target.value)}/><//></div>
    <${Field} id="p-brand" label="الماركة"><input id="p-brand" value=${f.brand} onInput=${x => up('brand', x.target.value)}/><//>
    <${Field} id="p-cat" label="القسم"><select id="p-cat" onChange=${x => up('cat', x.target.value)}>${CATS.map(c => html`<option value=${c.id} selected=${c.id === f.cat}>${c.name}</option>`)}</select><//>
    <${Field} id="p-price" label="السعر (د.ع)" err=${e.price}><input id="p-price" dir="ltr" inputmode="numeric" value=${f.price || ''} onInput=${x => up('price', x.target.value)}/><//>
    <${Field} id="p-old" label="قبل الخصم (إذا موجود)" err=${e.old}><input id="p-old" dir="ltr" inputmode="numeric" value=${f.old || ''} onInput=${x => up('old', x.target.value)}/><//>
    <${Field} id="p-stock" label="العدد المتوفر"><input id="p-stock" dir="ltr" inputmode="numeric" value=${f.stock} onInput=${x => up('stock', x.target.value)}/><//>
    <${Field} id="p-colors" label="الألوان" hint="افصل بينها بفارزة، مثل: أسود، أبيض"><input id="p-colors" value=${f.colors} onInput=${x => up('colors', x.target.value)}/><//>
    <div class="full"><${Field} id="p-pills" label="المميزات القصيرة" hint="افصل بينها بفارزة"><input id="p-pills" value=${f.pills} onInput=${x => up('pills', x.target.value)}/><//></div>
    <div class="full"><${Field} id="p-desc" label="الوصف"><textarea id="p-desc" rows="3" value=${f.desc} onInput=${x => up('desc', x.target.value)}/><//></div>
    <label class="full chk"><input type="checkbox" checked=${f.pick} onChange=${() => up('pick', !f.pick)}/>أظهره بمختارات المحل بالرئيسية</label><button class="vh" tabindex="-1">حفظ</button></form><//>`;
}
function Products() {
  const [q, setQ] = useState(''), [c, setC] = useState(''), [ed, setEd] = useState(null), [del, setDel] = useState(null);
  const L = S.products.filter(p => (!c || p.cat === c) && norm(p.name + p.brand).includes(norm(q))), put = (id, k, v) => save(s => { const p = s.products.find(p => p.id === id); p[k] = v; if (k === 'price') { p.demo = false; if (p.old <= v) p.old = 0; } });
  return html`<div class="tools"><input id="a-q" type="search" placeholder="ابحث بالمنتجات" aria-label="ابحث بالمنتجات" value=${q} onInput=${e => setQ(e.target.value)}/><select id="a-c" aria-label="القسم" onChange=${e => setC(e.target.value)}><option value="">كل الأقسام</option>${CATS.map(x => html`<option value=${x.id}>${x.name}</option>`)}</select><button class="btn" onClick=${() => setEd({})}><${Icon} n="plus" s=${20}/>منتج جديد</button></div>
  <p class="hint">السعر والعدد يتعدلون مباشرة من الجدول.</p>
  <div class="plist" role="table" aria-label="المنتجات"><div class="pr h" role="row"><span role="columnheader">المنتج</span><span role="columnheader">السعر</span><span role="columnheader">العدد</span><span role="columnheader">ظاهر</span><span role="columnheader">إجراء</span></div>
  ${L.map(p => html`<div class=${'pr' + (p.hide ? ' off' : '')} role="row" key=${p.id}><div role="cell" class="pn"><span class="sq"><img src=${src(p.img)} alt="" loading="lazy"/></span><div><b>${p.name}</b><small>${cat(p.cat)?.name}${p.demo ? '، سعر تجريبي' : ''}${p.old > p.price ? `، قبل ${nf(p.old)}` : ''}</small></div></div>
    <div role="cell"><${Num} v=${p.price} label=${'سعر ' + p.name} on=${v => v && put(p.id, 'price', v)}/></div><div role="cell" class=${p.stock <= 3 ? 'lowc' : ''}><${Num} v=${p.stock} label=${'عدد ' + p.name} on=${v => put(p.id, 'stock', v)}/></div>
    <div role="cell"><${Switch} on=${!p.hide} label=${'إظهار ' + p.name} set=${v => put(p.id, 'hide', !v)}/></div><div role="cell" class="ac"><button class="icon-b" onClick=${() => setEd(p)} aria-label=${'عدّل ' + p.name}><${Icon} n="pencil" s=${20}/></button><button class="icon-b" onClick=${() => setDel(p)} aria-label=${'امسح ' + p.name}><${Icon} n="trash-2" s=${20}/></button></div></div>`)}
  ${!L.length && html`<div class="empty small"><p>ماكو منتج بهذا الاسم.</p></div>`}</div>
  ${ed && html`<${ProductForm} p=${ed} onClose=${() => setEd(null)}/>`}
  ${del && html`<${Dialog} title="تمسح المنتج؟" onClose=${() => setDel(null)} foot=${html`<button class="btn red" onClick=${() => { save(s => { s.products = s.products.filter(p => p.id !== del.id); s.cart = s.cart.filter(l => l.id !== del.id); }); toast('انمسح المنتج'); setDel(null); }}>امسح المنتج</button><button class="btn text" onClick=${() => setDel(null)}>خليه</button>`}><p>«${del.name}» يختفي من المتجر نهائياً. إذا تريد تخفيه مؤقتاً، طفّي «ظاهر» بدل المسح.</p><//>`}`;
}

function Banners() {
  const put = (id, k, v) => save(s => { s.banners.find(b => b.id === id)[k] = v; }), mv = (i, d) => save(s => { const a = s.banners;[a[i], a[i + d]] = [a[i + d], a[i]]; });
  const dest = [['g-all', 'كل الأجهزة'], ['g-offers', 'العروض'], ['g-picks', 'مختارات المحل'], ['service', 'الصيانة'], ...Object.entries(GROUPS).map(([k, g]) => ['g-' + k, g.name]), ...CATS.map(c => ['c-' + c.id, 'قسم ' + c.name]), ...S.products.map(p => ['p-' + p.id, p.name])];
  return html`<div class="tools"><p class="hint">هذا الترتيب نفسه يظهر بالبنر المتحرك بالرئيسية.</p><button class="btn" onClick=${() => save(s => s.banners.push({ id: 'b' + Date.now(), on: false, title: 'عنوان البنر', light: 'السطر الثاني', text: '', cta: 'شوف العرض', to: 'g-offers', img: 'hero' }))}><${Icon} n="plus" s=${20}/>بنر جديد</button></div>
  ${S.banners.map((b, i) => html`<article class=${'bn' + (b.on ? '' : ' off')} key=${b.id}><div class="bn-p"><img src=${src(b.img)} alt=""/><div><b>${b.title}</b><span>${b.light}</span></div></div>
    <div class="two"><${Field} id=${b.id + 't'} label="السطر الأول"><input id=${b.id + 't'} value=${b.title} onInput=${e => put(b.id, 'title', e.target.value)}/><//><${Field} id=${b.id + 'l'} label="السطر الثاني"><input id=${b.id + 'l'} value=${b.light} onInput=${e => put(b.id, 'light', e.target.value)}/><//><div class="full"><${Field} id=${b.id + 'x'} label="الشرح"><input id=${b.id + 'x'} value=${b.text} onInput=${e => put(b.id, 'text', e.target.value)}/><//></div><${Field} id=${b.id + 'c'} label="كلام الزر"><input id=${b.id + 'c'} value=${b.cta} onInput=${e => put(b.id, 'cta', e.target.value)}/><//><${Field} id=${b.id + 'd'} label="الزر يودي إلى"><select id=${b.id + 'd'} onChange=${e => put(b.id, 'to', e.target.value)}>${dest.map(([k, t]) => html`<option value=${k} selected=${b.to === k}>${t}</option>`)}</select><//>
    <div class="full bn-f"><${Upload} id=${b.id + 'i'} v=${b.img} on=${v => put(b.id, 'img', v)}/><span class="ac"><button class="icon-b" disabled=${!i} onClick=${() => mv(i, -1)} aria-label="قدّمه"><span class="r90"><${Icon} n="chevron-right"/></span></button><button class="icon-b" disabled=${i === S.banners.length - 1} onClick=${() => mv(i, 1)} aria-label="أخّره"><span class="r90"><${Icon} n="chevron-left"/></span></button><button class="icon-b" onClick=${() => { save(s => { s.banners = s.banners.filter(x => x.id !== b.id); }); toast('انمسح البنر'); }} aria-label="امسح البنر"><${Icon} n="trash-2" s=${20}/></button><label class="swl">ظاهر <${Switch} on=${b.on} label=${'إظهار بنر ' + b.title} set=${v => put(b.id, 'on', v)}/></label></span></div></div></article>`)}`;
}

function Coupons() {
  const [f, set] = useState({ code: '', type: 'percent', value: '', min: '' }), [e, setE] = useState('');
  const add = ev => { ev.preventDefault(); const code = f.code.trim().toUpperCase(), value = num(f.value); if (!/^[A-Z0-9]{3,15}$/.test(code)) return setE('الكود من 3 إلى 15 حرف إنكليزي أو رقم، بدون فراغات.'); if (S.coupons.some(c => c.code === code)) return setE('هذا الكود موجود. اختار اسم ثاني.'); if (!value || (f.type === 'percent' && value > 90)) return setE(f.type === 'percent' ? 'اكتب نسبة من 1 إلى 90.' : 'اكتب مبلغ الخصم.'); save(s => s.coupons.unshift({ code, type: f.type, value, min: num(f.min), on: true })); set({ code: '', type: f.type, value: '', min: '' }); setE(''); toast(`كود ${code} صار فعال`); };
  return html`<form class="cp-n" onSubmit=${add}><${Field} id="c-code" label="الكود"><input id="c-code" dir="ltr" value=${f.code} onInput=${x => set({ ...f, code: x.target.value })} placeholder="EID15"/><//><${Field} id="c-type" label="نوع الخصم"><select id="c-type" onChange=${x => set({ ...f, type: x.target.value })}><option value="percent">نسبة %</option><option value="fixed">مبلغ د.ع</option></select><//><${Field} id="c-val" label="القيمة"><input id="c-val" dir="ltr" inputmode="numeric" value=${f.value} onInput=${x => set({ ...f, value: x.target.value })}/><//><${Field} id="c-min" label="أقل مجموع"><input id="c-min" dir="ltr" inputmode="numeric" value=${f.min} onInput=${x => set({ ...f, min: x.target.value })} placeholder="0"/><//><button class="btn">أضف الكود</button>${e && html`<p class="err" role="alert">${e}</p>`}</form>
  <ul class="cps">${S.coupons.map(c => html`<li key=${c.code} class=${c.on ? '' : 'off'}><b dir="ltr">${c.code}</b><span>خصم ${c.type === 'percent' ? c.value + '%' : iqd(c.value)}${c.min ? ` من يوصل المجموع ${iqd(c.min)}` : ''}</span><${Switch} on=${c.on} label=${'تفعيل ' + c.code} set=${v => save(s => { s.coupons.find(x => x.code === c.code).on = v; })}/><button class="icon-b" onClick=${() => { save(s => { s.coupons = s.coupons.filter(x => x.code !== c.code); }); toast('انمسح الكود'); }} aria-label=${'امسح ' + c.code}><${Icon} n="trash-2" s=${20}/></button></li>`)}</ul>`;
}

const Serv = () => html`<div class="olist">${S.service.map(o => html`<article class="ord" key=${o.no}><div class="ord-h"><div class="oh"><bdi>${o.no}</bdi><span>${o.device}${o.model ? '، ' + o.model : ''}<small>${o.fault}${o.note ? '، ' + o.note : ''}</small></span></div><select aria-label=${'حالة ' + o.no} onChange=${e => { const v = e.target.value; save(s => { s.service.find(x => x.no === o.no).st = v; }); toast(`${o.no}: ${SSTATUS[v]}`); }}>${Object.entries(SSTATUS).map(([k, t]) => html`<option value=${k} selected=${o.st === k}>${t}</option>`)}</select></div><div class="ord-b"><p>${o.name}، <bdi><a href=${'tel:' + o.phone}>${o.phone}</a></bdi>، ${when(o.at)}</p></div></article>`)}</div>`;

function Shop() {
  const [ask, setAsk] = useState(false);
  return html`<div class="shopf"><${Field} id="sh" label="أجور التوصيل لكل المحافظات (د.ع)"><${Num} v=${S.ship} label="أجور التوصيل" on=${v => save(s => { s.notice = s.notice.replace(nf(s.ship), nf(v)); s.ship = v; })}/><//><${Field} id="nt" label="شريط الإعلان فوق الموقع" hint="اتركه فارغ حتى يختفي الشريط."><input id="nt" value=${S.notice} onInput=${e => save(s => { s.notice = e.target.value; })}/><//></div>
  <section class="rst"><h3>ارجع لبيانات العرض الأصلية</h3><p>يمسح كل التجارب اللي سويتها بهذا المتصفح: الطلبات والأسعار والبنرات.</p><button class="btn line" onClick=${() => setAsk(true)}>رجّع البيانات</button></section>
  ${ask && html`<${Dialog} title="ترجّع البيانات الأصلية؟" onClose=${() => setAsk(false)} foot=${html`<button class="btn red" onClick=${() => { resetAll(); setAsk(false); toast('رجعت البيانات الأصلية'); }}>رجّع البيانات</button><button class="btn text" onClick=${() => setAsk(false)}>إلغاء</button>`}><p>كل تعديلاتك بهذا المتصفح تنمسح.</p><//>`}`;
}

const VIEW = { orders: Orders, products: Products, banners: Banners, coupons: Coupons, service: Serv, shop: Shop };
export function Admin({ tab = 'orders' }) {
  useStore();
  const t = VIEW[tab] ? tab : 'orders', V = VIEW[t], news = { orders: S.orders.filter(o => o.st === 'new').length, service: S.service.filter(o => o.st === 'new').length };
  return html`<div class="adm"><aside><a class="brand" href="#home"><${Logo} s=${38} white/><span>لوحة التحكم</span></a><nav class="scroll" aria-label="أقسام لوحة التحكم">${TABS.map(([k, n, i]) => html`<a key=${k} href=${'#admin-' + k} class=${k === t ? 'on' : ''} aria-current=${k === t ? 'page' : null}><${Icon} n=${i}/>${n}${news[k] ? html`<em>${news[k]}</em>` : null}</a>`)}</nav><a class="back" href="#home"><${Icon} n="store" s=${20}/>شوف المتجر</a></aside>
  <main id="main"><h1>${TABS.find(x => x[0] === t)[1]}</h1><p class="demo-line"><${Icon} n="circle-help" s=${18}/><span>نسخة عرض بطلبات تجريبية. التغييرات تنحفظ بهذا المتصفح فقط، والنسخة النهائية يكون بيها تسجيل دخول وصلاحيات.</span></p><${V}/></main></div>`;
}
