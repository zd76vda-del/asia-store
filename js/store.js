// حالة المتجر: السلة والطلبات والمنتجات. كلها تنحفظ بمتصفح الجهاز في نسخة العرض.
import { PRODUCTS, BANNERS, COUPONS, CATS, GROUPS, SHOP, seedOrders, seedService } from './data.js';
import { useState, useEffect } from '../vendor/htm-preact.js';

const KEY = 'asia-store-v1';
const fresh = () => ({
  products: structuredClone(PRODUCTS), banners: structuredClone(BANNERS), coupons: structuredClone(COUPONS),
  orders: seedOrders(), service: seedService(), cart: [], code: '', mine: [],
  ship: 5000, notice: 'توصيل لكل محافظات العراق بـ 5,000 د.ع', seq: 1047, sseq: 209, pid: 100,
});
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };

export const S = { ...fresh(), ...read() };
// المسودات تبقى لنفس الجلسة فقط
export const draft = { order: {}, service: {}, ...(window.claude?.hot?.data?.draft || {}) };
window.claude?.hot?.snapshot?.(() => ({ draft }));

const subs = new Set();
let full = false;
export function save(fn) {
  fn?.(S);
  try { localStorage.setItem(KEY, JSON.stringify(S)); full = false; } catch { full = true; }
  subs.forEach(f => f());
}
export const storageFull = () => full;
export function useStore() {
  const [, set] = useState(0);
  useEffect(() => { const f = () => set(n => n + 1); subs.add(f); return () => subs.delete(f); }, []);
  return S;
}
export function resetAll() { save(s => { Object.keys(s).forEach(k => delete s[k]); Object.assign(s, fresh()); }); }

// ---------- أدوات ----------
export const nf = n => Math.round(n).toLocaleString('en-US');
export const iqd = n => nf(n) + ' د.ع';
export const src = k => !k ? '' : k.startsWith('data:') ? k : `img/${k}.webp`;
export const norm = t => String(t ?? '').toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/گ/g, 'ك').replace(/چ/g, 'ج').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).trim();
export const digits = t => norm(t).replace(/\D/g, '');
export const cleanPhone = t => { let d = digits(t); if (d.startsWith('00964')) d = '0' + d.slice(5); else if (d.startsWith('964')) d = '0' + d.slice(3); else if (d.length === 10 && d[0] === '7') d = '0' + d; return d; };
export const validPhone = t => /^07[3-9]\d{8}$/.test(cleanPhone(t));
export const cat = id => CATS.find(c => c.id === id);
export const live = () => S.products.filter(p => !p.hide);
export const byId = id => S.products.find(p => p.id === +id);
export const when = t => { const h = (Date.now() - t) / 36e5; return h < 1 ? 'قبل أقل من ساعة' : h < 24 ? (n => n === 1 ? 'قبل ساعة' : n === 2 ? 'قبل ساعتين' : `قبل ${n} ${n <= 10 ? 'ساعات' : 'ساعة'}`)(Math.floor(h)) : new Date(t).toLocaleDateString('ar-IQ-u-nu-latn', { day: 'numeric', month: 'long' }); };
export const wa = text => `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(text)}`;

// بحث يتحمل الأخطاء الإملائية البسيطة
function near(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, e = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++e > 1) return false;
    if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
  }
  return e + (a.length - i) + (b.length - j) <= 1;
}
const strip = w => w.replace(/^(ال|لل|و)(?=.{3})/, '');
export function search(q) {
  const ws = norm(q).split(/\s+/).filter(Boolean).map(strip);
  if (!ws.length) return [];
  const run = loose => live().map(p => {
    const c = cat(p.cat), nameW = norm(p.name + ' ' + p.brand).split(/\s+/).map(strip), more = norm([p.words, c?.name, c?.words, ...(p.pills || [])].join(' ')).split(/\s+/).map(strip);
    let score = 0;
    for (const w of ws) {
      const hit = nameW.some(x => x.startsWith(w)) ? 5 : more.some(x => x.startsWith(w)) ? 3 : w.length > 2 && [...nameW, ...more].some(x => x.includes(w)) ? 2 : loose && w.length > 3 && [...nameW, ...more].some(x => near(x, w)) ? 1 : 0;
      if (!hit) return null;
      score += hit;
    }
    return { p, score };
  }).filter(Boolean).sort((a, b) => b.score - a.score || (a.p.demo ? 1 : 0) - (b.p.demo ? 1 : 0)).map(x => x.p);
  const hits = run(false);
  return hits.length ? hits : run(true);
}

export function listFor(view) {
  const L = live();
  if (GROUPS[view]) return L.filter(p => cat(p.cat)?.group === view);
  if (view === 'offers') return L.filter(p => p.old > p.price);
  if (view === 'picks') return L.filter(p => p.pick);
  if (view === 'all') return L;
  return L.filter(p => p.cat === view);
}

// ---------- السلة ----------
export const cartLines = () => S.cart.map(l => ({ ...l, p: byId(l.id) })).filter(l => l.p && !l.p.hide);
export const cartCount = () => cartLines().reduce((n, l) => n + l.qty, 0);
export function addToCart(p, color, qty = 1) {
  const have = S.cart.filter(l => l.id === p.id).reduce((n, l) => n + l.qty, 0);
  const n = Math.min(qty, p.stock - have);
  if (n <= 0) return false;
  save(s => { const l = s.cart.find(l => l.id === p.id && l.color === color); l ? l.qty += n : s.cart.push({ id: p.id, color, qty: n }); });
  return true;
}
export function setQty(line, q) {
  save(s => {
    const i = s.cart.findIndex(l => l.id === line.id && l.color === line.color); if (i < 0) return;
    if (q <= 0) { s.cart.splice(i, 1); return; }
    const others = s.cart.filter((l, k) => k !== i && l.id === line.id).reduce((n, l) => n + l.qty, 0);
    s.cart[i].qty = Math.max(1, Math.min(q, byId(line.id).stock - others));
  });
}
export function checkCode(code, sub) {
  const c = S.coupons.find(c => c.code.toUpperCase() === code.trim().toUpperCase());
  if (!c || !c.on) return { err: 'هذا الكود غير موجود أو متوقف. تأكد من الحروف وجرب مرة ثانية.' };
  if (sub < c.min) return { err: `هذا الكود يشتغل من يوصل مجموع المنتجات ${iqd(c.min)}.` };
  return { c, off: Math.min(sub, c.type === 'percent' ? Math.round(sub * c.value / 100 / 250) * 250 : c.value) };
}
export function totals() {
  const sub = cartLines().reduce((n, l) => n + l.p.price * l.qty, 0);
  const r = S.code ? checkCode(S.code, sub) : {};
  const off = r.off || 0, ship = sub ? S.ship : 0;
  return { sub, off, ship, total: sub - off + ship, codeErr: S.code ? r.err : '' };
}
export function placeOrder(f) {
  const t = totals(), no = 'A' + S.seq;
  const lines = cartLines().map(l => ({ id: l.id, name: l.p.name, color: l.color, qty: l.qty, price: l.p.price }));
  save(s => {
    s.orders.unshift({ no, at: Date.now(), name: f.name.trim(), phone: cleanPhone(f.phone), gov: f.gov, addr: f.addr.trim(), note: (f.note || '').trim(), lines, sub: t.sub, off: t.off, code: t.off ? s.code.toUpperCase() : '', ship: t.ship, total: t.total, st: 'new' });
    lines.forEach(l => { const p = s.products.find(p => p.id === l.id); if (p) p.stock = Math.max(0, p.stock - l.qty); });
    s.seq++; s.cart = []; s.code = ''; s.mine.unshift(no);
  });
  draft.order = {};
  return no;
}
export function placeService(f) {
  const no = 'S' + S.sseq;
  save(s => { s.service.unshift({ no, at: Date.now(), device: f.device, model: (f.model || '').trim(), fault: f.fault, name: f.name.trim(), phone: cleanPhone(f.phone), note: (f.note || '').trim(), st: 'new' }); s.sseq++; s.mine.unshift(no); });
  draft.service = {};
  return no;
}
export const go = h => { location.hash = h; };
