// العناصر المشتركة: اللوغو، الأيقونات، ملصق السعر، بطاقة المنتج
import { html, useState, useEffect, useRef } from '../vendor/htm-preact.js';
import { ICONS } from './icons.js';
import { nf, src, addToCart, S, save, setQty } from './store.js';

export const Icon = ({ n, s = 22 }) => html`<svg class="ic" width=${s} height=${s} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: ICONS[n] || '' }} />`;

// أعيد رسمه من البوستات لحد ما توصل ملفات اللوغو الأصلية
export const Logo = ({ s = 40, white, id = 'lg' + (white ? 'w' : '') }) => html`<svg class="logo" width=${s} height=${s} viewBox="98 90 450 452" role="img" aria-label="آسيا ستور">
  <defs><linearGradient id=${id} gradientUnits="userSpaceOnUse" x1="130" y1="110" x2="530" y2="520"><stop offset="0" stop-color="#F7A58F"/><stop offset=".3" stop-color="#F0659F"/><stop offset=".55" stop-color="#DB6DB0"/><stop offset=".78" stop-color="#A487CB"/><stop offset="1" stop-color="#6E9DDD"/></linearGradient></defs>
  <path d="M144 140H446A52 52 0 0 1 498 192V440A52 52 0 0 1 446 492H192A52 52 0 0 1 166 397L360 286" fill="none" stroke=${white ? '#fff' : `url(#${id})`} stroke-width="88"/></svg>`;

// ملصق السعر المائل، نفس اللي بالبوستات
export function Tag({ price, old, style, big }) {
  const k = Math.floor(price / 1000), r = String(price % 1000).padStart(3, '0');
  return html`<span class=${'tag' + (big ? ' big' : '')} style=${style} aria-label=${nf(price) + ' دينار عراقي'}>
    <span aria-hidden="true"><small>د.ع</small><b>${nf(k)}</b><i>,${r}</i></span>${old > price && html`<s aria-label=${'بدل ' + nf(old)}>${nf(old)}</s>`}</span>`;
}

let say; export const toast = (t, act) => say?.({ t, act, k: Date.now() });
export function Toasts() {
  const [m, set] = useState(null); say = set;
  useEffect(() => { if (!m) return; const x = setTimeout(() => set(null), 3800); return () => clearTimeout(x); }, [m]);
  return html`<div class="toast-wrap" role="status" aria-live="polite">${m && html`<div class="toast" key=${m.k}><${Icon} n="check" s=${18}/><span>${m.t}</span>${m.act && (typeof m.act[1] === 'string' ? html`<a href=${m.act[1]} onClick=${() => set(null)}>${m.act[0]}</a>` : html`<button onClick=${() => { set(null); m.act[1](); }}>${m.act[0]}</button>`)}</div>`}</div>`;
}

let openCart; export const showCart = () => openCart?.(true); export const bindCart = f => { openCart = f; };

// صورة المنتج تطير للسلة
function flyTo(el) {
  const im = el?.closest('.card,.pd')?.querySelector('.plate img,.pd-i img'), to = [...document.querySelectorAll('[data-cart],.cart-b')].find(x => x.offsetParent !== null || x.getClientRects().length);
  if (!im || !to || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const a = im.getBoundingClientRect(), b = to.getBoundingClientRect(), c = im.cloneNode(); c.removeAttribute('loading'); c.className = 'fly';
  Object.assign(c.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' }); document.body.append(c);
  const x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top + b.height / 2 - a.top - a.height / 2, k = 34 / a.width;
  c.animate([{ transform: 'none' }, { transform: `translate(${x * .45}px,${y * .45 - 70}px) scale(.55) rotate(-8deg)`, offset: .5 }, { transform: `translate(${x}px,${y}px) scale(${k})`, opacity: .4 }], { duration: 620, easing: 'cubic-bezier(.4,0,.3,1)' }).finished.catch(() => { }).then(() => c.remove());
}
export function buy(p, color, qty = 1, open = true, el) {
  if (addToCart(p, color, qty)) { if (open) showCart(); else if (el) { flyTo(el); toast('انضاف للسلة', ['افتح السلة', showCart]); } return true; }
  toast(p.stock ? `المتوفر ${p.stock} فقط، وكلها بسلتك` : 'هذا المنتج نفد حالياً'); return false;
}

export function Card({ p }) {
  const c = p.colors?.[0]?.name || '';
  return html`<article class="card">
    <a class="plate" href=${'#p-' + p.id} tabindex="-1" aria-hidden="true">
      <img src=${src(p.img)} alt="" loading="lazy" width="360" height="360"/>
      <${Tag} price=${p.price} old=${p.old} style=${{ left: (p.tag?.[0] ?? 32) + '%', top: (p.tag?.[1] ?? 80) + '%' }}/>
    </a>
    <div class="card-b">
      <h3><a href=${'#p-' + p.id}>${p.name}</a></h3>
      <p>${(p.pills || []).slice(0, 2).join('، ')}</p>
      <div class="card-f">
        ${p.stock > 0 ? html`<button class="add" onClick=${e => buy(p, c, 1, false, e.currentTarget)} aria-label=${'أضف ' + p.name + ' للسلة'}><${Icon} n="shopping-bag" s=${18}/>أضف للسلة</button>` : html`<span class="out">نفد حالياً</span>`}
        ${p.demo ? html`<span class="demo">سعر تجريبي</span>` : p.stock > 0 && p.stock <= 4 ? html`<span class="low">باقي ${p.stock}</span>` : null}
      </div>
    </div></article>`;
}
export const Grid = ({ list }) => html`<div class="grid">${list.map(p => html`<${Card} key=${p.id} p=${p}/>`)}</div>`;

export const Qty = ({ v, max, on, label = 'العدد' }) => html`<div class="qty" role="group" aria-label=${label}>
  <button onClick=${() => on(v + 1)} disabled=${v >= max} aria-label="زيد واحد"><${Icon} n="plus" s=${18}/></button><output>${v}</output>
  <button onClick=${() => on(v - 1)} aria-label="نقص واحد"><${Icon} n=${v <= 1 && max !== undefined && label === 'سلة' ? 'trash-2' : 'minus'} s=${18}/></button></div>`;

export function Field({ id, label, err, hint, children }) {
  return html`<div class=${'field' + (err ? ' bad' : '')}><label for=${id}>${label}</label>${children}${err ? html`<p class="err" id=${id + '-e'}>${err}</p>` : hint ? html`<p class="hint">${hint}</p>` : null}</div>`;
}

export function Dialog({ title, onClose, side, children, foot }) {
  const ref = useRef();
  useEffect(() => {
    const d = ref.current; d.showModal(); document.documentElement.classList.add('lock');
    return () => { document.documentElement.classList.remove('lock'); if (d.open) d.close(); };
  }, []);
  return html`<dialog ref=${ref} class=${side ? 'drawer ' + side : 'modal'} aria-label=${title} onCancel=${e => { e.preventDefault(); onClose(); }} onClick=${e => e.target === ref.current && onClose()}>
    <div class="dlg"><header><h2>${title}</h2><button class="icon-b" onClick=${onClose} aria-label="سد النافذة"><${Icon} n="x"/></button></header><div class="dlg-b">${children}</div>${foot && html`<footer>${foot}</footer>`}</div></dialog>`;
}
export const DemoLine = ({ children }) => html`<p class="demo-line"><${Icon} n="circle-help" s=${18}/><span>${children}</span></p>`;
