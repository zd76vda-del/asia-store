// الهيكل العام والتنقل بين الصفحات
import { html, render, useState, useEffect, useRef } from '../vendor/htm-preact.js';
import { SHOP, CATS, GROUPS } from './data.js';
import { S, useStore, cartCount, wa, src } from './store.js';
import { Icon, Logo, Toasts, Dialog, bindCart } from './ui.js';
import { Home, Catalog, Product, Cart, Checkout, Done, Track, Service, Help, SearchBox } from './shop.js';
import { Admin } from './admin.js';

function Mega({ onClose }) {
  return html`<div class="mega" id="mega" onClick=${e => e.target.closest('a') && onClose()}><div class="wrap">
    ${Object.entries(GROUPS).map(([g, x]) => html`<section key=${g} class=${g}><a class="mg-h" href=${'#g-' + g}>${x.name}<${Icon} n="chevron-left" s=${18}/></a><ul>${CATS.filter(c => c.group === g).map(c => html`<li key=${c.id}><a href=${'#c-' + c.id}><span><img src=${src(c.img)} alt="" width="84" height="84"/></span>${c.name}</a></li>`)}</ul></section>`)}
  </div></div>`;
}
function Top({ r, onMenu, onFind, onCart }) {
  const n = cartCount(), [mega, setMega] = useState(false), box = useRef(), tm = useRef(), on = k => (r === k ? 'on' : '');
  const hov = (v, ms) => { clearTimeout(tm.current); tm.current = setTimeout(() => setMega(v), ms); };
  useEffect(() => { setMega(false); clearTimeout(tm.current); }, [r]);
  useEffect(() => { if (!mega) return; const f = e => { if (e.key === 'Escape' || (e.type === 'pointerdown' && !box.current?.contains(e.target))) setMega(false); }; addEventListener('keydown', f); addEventListener('pointerdown', f); return () => { removeEventListener('keydown', f); removeEventListener('pointerdown', f); }; }, [mega]);
  return html`${S.notice && html`<div class="notice"><div class="wrap"><a href="#help">شلون أطلب؟</a><p><${Icon} n="truck" s=${19}/>${S.notice}</p><a href=${'tel:' + SHOP.phones[0]}><${Icon} n="phone" s=${17}/><bdi>${SHOP.phones[0]}</bdi></a></div></div>`}
  <header class="top" ref=${box}><div class="wrap">
    <button class="icon-b m" onClick=${onMenu} aria-label="افتح القائمة"><${Icon} n="menu" s=${25}/></button>
    <a class="brand" href="#home"><${Logo} s=${46}/><span>آسيا ستور</span></a>
    <nav class="main-n" aria-label="التنقل الرئيسي">
      <button class=${mega || /^[cg]-(?!offers)/.test(r) ? 'on' : ''} aria-expanded=${mega} aria-controls="mega" onClick=${() => { clearTimeout(tm.current); setMega(!mega); }} onPointerEnter=${e => e.pointerType === 'mouse' && hov(true, 160)} onPointerLeave=${e => e.pointerType === 'mouse' && hov(false, 260)}><${Icon} n="layout-grid" s=${20}/>الأقسام<${Icon} n="chevron-left" s=${17}/></button>
      <a href="#g-offers" class=${on('g-offers')}>العروض</a><a href="#service" class=${on('service')}>الصيانة</a></nav>
    <${SearchBox}/>
    <a class="act" href="#track"><${Icon} n="package" s=${24}/><span>طلباتي</span></a>
    <button class="act cart-b" onClick=${onCart} aria-label=${`السلة، ${n} منتج`}><${Icon} n="shopping-bag" s=${24}/><span>السلة</span>${n > 0 && html`<em key=${n}>${n}</em>`}</button>
    <a class="icon-b m" href=${'tel:' + SHOP.phones[0]} aria-label="اتصل بالمحل"><${Icon} n="phone" s=${23}/></a></div>
    ${!/^(checkout|done|admin)/.test(r) && html`<div class="find-m"><button onClick=${onFind}><${Icon} n="search" s=${21}/>اكتب شنو تدور: سماعة، شاحن</button></div>`}
    ${mega && html`<div onPointerEnter=${() => clearTimeout(tm.current)} onPointerLeave=${e => e.pointerType === 'mouse' && hov(false, 260)}><${Mega} onClose=${() => setMega(false)}/></div>`}</header>`;
}
const Menu = ({ onClose }) => html`<${Dialog} title="الأقسام" side="start" onClose=${onClose}><nav class="menu" onClick=${e => e.target.closest('a') && onClose()}>
  <a href="#g-offers"><${Icon} n="tag"/>العروض</a>
  ${Object.entries(GROUPS).map(([g, x]) => html`<h3>${x.name}</h3>${CATS.filter(c => c.group === g).map(c => html`<a href=${'#c-' + c.id}><${Icon} n=${c.icon}/>${c.name}</a>`)}`)}
  <h3>خدمات</h3><a href="#service"><${Icon} n="wrench"/>الصيانة</a><a href="#track"><${Icon} n="receipt"/>تابع طلبك</a><a href="#help"><${Icon} n="circle-help"/>شلون أطلب؟</a></nav><//>`;
const Foot = () => html`<footer class="foot"><div class="wrap">
  <div><a class="brand" href="#home"><${Logo} s=${46} white/><span>آسيا ستور</span></a><p>${SHOP.address}</p></div>
  <div><h2>اتصل بينا</h2>${SHOP.phones.map(p => html`<a href=${'tel:' + p}><bdi>${p}</bdi></a>`)}<a href=${wa('مرحباً آسيا ستور')} target="_blank" rel="noopener">واتساب</a></div>
  <div><h2>تابعنا</h2><a href=${SHOP.instagram} target="_blank" rel="noopener">إنستغرام</a><a href=${SHOP.tiktok} target="_blank" rel="noopener">تيك توك</a></div>
  <div><h2>مساعدة</h2><a href="#help">شلون أطلب؟</a><a href="#track">تابع طلبك</a><a href="#service">احجز صيانة</a><a href="#welcome">شوف الترحيب مرة ثانية</a><a href="#admin">لوحة التحكم (للمالك)</a></div>
  <p class="fine">نسخة عرض أولية. المنتجات المكتوب عليها «سعر تجريبي» أمثلة، والصور المجسمة مؤقتة لحد ما توصل صور البضاعة.</p></div></footer>`;
const Tabs = ({ r, onFind, onCart }) => { const n = cartCount(), a = (k, h, i, t) => html`<a href=${h} class=${k ? 'on' : ''} aria-current=${k ? 'page' : null}><${Icon} n=${i}/>${t}</a>`; return html`<nav class="tabs" aria-label="التنقل السريع">${a(r === 'home', '#home', 'house', 'الرئيسية')}${a(/^[cg]-/.test(r), '#g-all', 'layout-grid', 'الأقسام')}<button onClick=${onFind}><${Icon} n="search"/>البحث</button><button data-cart onClick=${onCart}><${Icon} n="shopping-bag"/>السلة${n > 0 && html`<em key=${n}>${n}</em>`}</button>${a(r === 'track', '#track', 'receipt', 'طلباتي')}</nav>`; };

function App() {
  useStore();
  const get = () => decodeURIComponent(location.hash.slice(1)) || 'home', [r, setR] = useState(get()), [q, setQ] = useState(''), [ui, setUi] = useState('');
  bindCart(() => setUi('cart'));
  useEffect(() => { if (get() === 'welcome') history.replaceState(null, '', '#home'); const f = () => { const h = get(); if (h === 'welcome') { location.replace('#home'); window.asiaIntro?.(); return; } setR(h); setQ(window.__q || ''); scrollTo(0, 0); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  const [k, ...rest] = r.split('-'), a = rest.join('-');
  if (k === 'admin') return html`<${Admin} tab=${a || 'orders'}/><${Toasts}/>`;
  const page = k === 'c' ? html`<${Catalog} view=${a}/>` : k === 'g' ? html`<${Catalog} view=${a}/>` : k === 'p' ? html`<${Product} id=${+a}/>` : k === 'find' ? html`<${Catalog} q=${q}/>` : k === 'checkout' ? html`<${Checkout}/>` : k === 'done' ? html`<${Done} no=${a}/>` : k === 'track' ? html`<${Track}/>` : k === 'service' ? html`<${Service}/>` : k === 'help' ? html`<${Help}/>` : html`<${Home}/>`;
  const find = () => setUi('find'), cart = () => setUi('cart');
  return html`<a class="skip" href="#main" onClick=${e => { e.preventDefault(); document.getElementById('main').focus(); }}>روح للمحتوى</a><${Top} r=${r} onMenu=${() => setUi('menu')} onFind=${find} onCart=${cart}/><main id="main" tabindex="-1"><div class="pg" key=${r}>${page}</div></main><${Foot}/>${k !== 'p' && k !== 'checkout' && html`<${Tabs} r=${r} onFind=${find} onCart=${cart}/>`}
  ${ui === 'cart' && html`<${Cart} onClose=${() => setUi('')}/>`}${ui === 'menu' && html`<${Menu} onClose=${() => setUi('')}/>`}${ui === 'find' && html`<${Dialog} title="شنو تدور؟" side="topd" onClose=${() => setUi('')}><${SearchBox} auto onGo=${() => setUi('')}/><${CatsQuick} onGo=${() => setUi('')}/><//>`}<${Toasts}/>`;
}
const CatsQuick = ({ onGo }) => html`<div class="chips">${CATS.map(x => html`<a key=${x.id} href=${'#c-' + x.id} onClick=${onGo}><${Icon} n=${x.icon} s=${18}/>${x.name}</a>`)}</div>`;

const root = document.getElementById('app'); root.textContent = ''; render(html`<${App}/>`, root);
