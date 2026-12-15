/* Maison Aurea — demo jewellery marketplace. Frontend only: everything below runs in the browser. */
(() => {
'use strict';
const { sides, products, orders } = window.CATALOG;

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const money = n => '$' + n.toLocaleString('en-US');
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('ma_' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('ma_' + k, JSON.stringify(v)); } catch { /* storage full or blocked: keep working in memory */ } }
};
const byId = id => products.find(p => p.id === id);
const pct = p => p.old ? Math.round((1 - p.price / p.old) * 100) : 0;
const catLabel = p => sides[p.side].cats.find(c => c[0] === p.cat)[1];
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const FREE_SHIP = 500;

/* ---------- state ---------- */
const view = { men: {cat: 'all', sort: 'featured'}, women: {cat: 'all', sort: 'featured'}, tag: 'all' };
let cart = store.get('cart', {});           // {id: qty}
let favs = store.get('favs', []);
let user = store.get('user', null);          // demo profile or null
let chat = store.get('chat', []);
let searchScope = 'all';
let utab = 'profile';
const cartQty = () => Object.values(cart).reduce((a, b) => a + b, 0);

/* ---------- toasts ---------- */
function toast(msg, kind = '') {
  const e = document.createElement('div');
  e.className = 'toast ' + kind;
  e.textContent = msg;
  const box = $('#toasts');
  box.append(e);
  while (box.children.length > 3) box.firstElementChild.remove(); // never stack more than three
  setTimeout(() => e.remove(), 2800);
}

/* ---------- focus keeping: re-rendering must not drop keyboard focus ---------- */
const FOCUS_ATTRS = ['data-a', 'data-cat', 'data-sort', 'data-q', 'data-d', 'data-u', 'data-add', 'data-fav', 'data-x'];
function selectorFor(el, root) {
  if (!el || el === document.body || !root.contains(el)) return null;
  const sel = FOCUS_ATTRS.filter(a => el.hasAttribute(a)).map(a => '[' + a + '="' + CSS.escape(el.getAttribute(a)) + '"]').join('');
  if (!sel) return '';
  const ctx = el.parentElement && el.parentElement.closest('[data-id]');
  return (ctx && root.contains(ctx) && ctx !== root ? '[data-id="' + ctx.dataset.id + '"] ' : '') + el.tagName.toLowerCase() + sel;
}
function keepFocus(root, render, fallback) {
  const sel = selectorFor(document.activeElement, root);
  render();
  if (sel === null) return;
  const target = (sel && root.querySelector(sel)) || (fallback && root.querySelector(fallback));
  if (target) target.focus({preventScroll: true});
}

/* ---------- ProductCard / CollectionSection ---------- */
function PriceBlock(p) {
  const d = pct(p);
  return '<div class="prices"><span class="now">' + money(p.price) + '</span>' +
    (p.old ? '<span class="was"><span class="sr-only">Was </span><s>' + money(p.old) + '</s></span><span class="save">' + d + '% off</span>' : '') + '</div>';
}
const heart = on => '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z" fill="' + (on ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';

function ProductCard(p) {
  const fav = favs.includes(p.id), d = pct(p), name = esc(p.name);
  return `<article class="card" data-id="${p.id}" aria-labelledby="pc-${p.side}-${p.id}">
    <div class="pic-wrap">
      <button class="pic" data-a="qv" aria-label="Quick view: ${name}">${jewelArt(p)}
        <span class="badges">${p.isNew ? '<span class="badge badge-new">New</span>' : ''}${d ? `<span class="badge badge-off">-${d}%</span>` : ''}</span>
        <span class="qv-hint" aria-hidden="true">Quick view</span>
      </button>
      <button class="fav ${fav ? 'on' : ''}" data-a="fav" aria-pressed="${fav}" aria-label="Save ${name} to wishlist">${heart(fav)}</button>
    </div>
    <div class="cbody">
      <span class="cat">${esc(catLabel(p))}</span>
      <h3 id="pc-${p.side}-${p.id}">${name}</h3>
      ${PriceBlock(p)}
      <p class="ship">${p.price >= FREE_SHIP ? '<span class="dot" aria-hidden="true"></span>Free insured delivery' : 'Insured delivery'}</p>
      <button class="btn btn-primary btn-block" data-a="add">Add to bag<span class="sr-only">: ${name}</span></button>
    </div>
  </article>`;
}

const TAGS = {all: '', new: 'New arrivals', best: 'Best sellers', offers: 'Offers'};
const tagOk = p => view.tag === 'all' || (view.tag === 'new' && p.isNew) || (view.tag === 'best' && p.pop >= 85) || (view.tag === 'offers' && p.old);
const SORTS = {featured: (a, b) => a.id - b.id, popular: (a, b) => b.pop - a.pop, low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price};

function sideItems(side) {
  const v = view[side];
  return products.filter(p => p.side === side && (v.cat === 'all' || p.cat === v.cat) && tagOk(p)).sort(SORTS[v.sort]);
}

function CollectionSection(side) {
  const s = sides[side], v = view[side], items = sideItems(side);
  const chips = [['all', 'All']].concat(s.cats).map(([k, l]) =>
    `<button class="chip ${v.cat === k ? 'on' : ''}" data-side="${side}" data-cat="${k}" aria-pressed="${v.cat === k}">${esc(l)}</button>`).join('');
  const sortOpts = [['featured', 'Featured'], ['popular', 'Most popular'], ['low', 'Price: low to high'], ['high', 'Price: high to low']]
    .map(([k, l]) => `<option value="${k}" ${v.sort === k ? 'selected' : ''}>${l}</option>`).join('');
  return `
    <div class="side-head">
      <h2 id="t-${side}" tabindex="-1">${esc(s.title)}</h2>
      <p>${esc(s.blurb)}</p>
      <p class="count" aria-live="polite">${plural(items.length, 'piece')}${view.tag !== 'all' ? ' · ' + TAGS[view.tag] : ''}</p>
    </div>
    <div class="toolbar">
      <div class="chips" role="group" aria-label="${esc(s.title)} categories">${chips}</div>
      <label class="sort"><span>Sort</span><select data-side="${side}" data-sort>${sortOpts}</select></label>
    </div>
    <div class="grid">${items.length ? items.map(ProductCard).join('') : '<div class="empty"><p>No pieces match these filters.</p><button class="btn btn-secondary" data-reset>Reset filters</button></div>'}</div>`;
}

function PromoBanner() {
  const deals = products.filter(p => p.old), top = deals.reduce((a, b) => (pct(b) > pct(a) ? b : a), deals[0]);
  return `<div class="promo-copy">
      <p class="eyebrow"><span class="dot dot-y" aria-hidden="true"></span>Offers on selected pieces</p>
      <h2 id="promoTitle">Up to ${pct(top)}% off fine jewellery</h2>
      <p>${deals.length} pieces across both collections are reduced right now, including the ${esc(top.name)}.</p>
      <div class="promo-act">
        <button class="btn btn-primary" data-tag="offers">Shop offers</button>
        <button class="btn btn-secondary" data-tag="new">See new arrivals</button>
      </div>
    </div>
    <button class="promo-art" data-promo-qv="${top.id}" aria-label="Quick view: ${esc(top.name)}">${jewelArt(top)}<span class="badge badge-off">-${pct(top)}%</span></button>`;
}

function renderHeader() {
  const n = cartQty();
  $('#cartCount').textContent = n;
  $('#cartCount').classList.toggle('zero', n === 0);
  $('#cartSr').textContent = ', ' + plural(n, 'item');
  $('#utilWish').textContent = 'Wishlist (' + favs.length + ')';
  $('#utilHi').innerHTML = user
    ? `Hi, <button class="link" data-open-account="profile">${esc(user.name)}</button>! <span class="muted">(demo profile)</span>`
    : 'Hi! <button class="link" data-open-account="profile">Sign in</button> or <button class="link" data-open-account="profile">register</button> <span class="muted">(demo)</span>';
  $$('.nav [data-tag]').forEach(b => { if (b.dataset.tag !== 'all') { const on = b.dataset.tag === view.tag; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); } });
}

function renderAll() {
  ['men', 'women'].forEach(side => { const root = $('#side-' + side); keepFocus(root, () => { root.innerHTML = CollectionSection(side); }, '#t-' + side); });
  renderHeader();
}

/* ---------- market events ---------- */
$('#top').addEventListener('click', e => {
  const chip = e.target.closest('[data-cat]');
  if (chip) { view[chip.dataset.side].cat = chip.dataset.cat; return renderAll(); }
  if (e.target.closest('[data-reset]')) {
    view.men = {cat: 'all', sort: 'featured'}; view.women = {cat: 'all', sort: 'featured'}; view.tag = 'all';
    renderAll(); return toast('Filters reset');
  }
  const a = e.target.closest('[data-a]'), c = e.target.closest('.card');
  if (!a || !c) return;
  const id = +c.dataset.id;
  if (a.dataset.a === 'fav') toggleFav(id);
  else if (a.dataset.a === 'add') addToCart(id);
  else quickView(id, a);
});
$('#top').addEventListener('change', e => {
  if (e.target.matches('[data-sort]')) { view[e.target.dataset.side].sort = e.target.value; renderAll(); }
});

/* ---------- header filters, nav and mobile tabs ---------- */
function setSide(side, focusTab = false) {
  $('#top').dataset.active = side;
  $$('#tabsM [role=tab]').forEach(b => {
    const on = b.dataset.side === side;
    b.setAttribute('aria-selected', String(on));
    b.tabIndex = on ? 0 : -1;
    if (on && focusTab) b.focus();
  });
}
$('#tabsM').addEventListener('click', e => { const b = e.target.closest('[data-side]'); if (b) setSide(b.dataset.side); });
$('#tabsM').addEventListener('keydown', e => {
  const keys = {ArrowLeft: 'men', ArrowRight: 'women', Home: 'men', End: 'women'};
  if (keys[e.key]) { e.preventDefault(); setSide(keys[e.key], true); }
});
function applyTag(tag, label) {
  view.tag = tag;
  renderAll();
  toast(tag === 'all' ? 'Showing all pieces' : 'Filtered: ' + label);
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-tag]');
  if (t && !t.closest('#top')) {
    applyTag(t.dataset.tag, TAGS[t.dataset.tag]);
    if (t.closest('#promo, .util')) $('#top').scrollIntoView({behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start'});
  }
  const n = e.target.closest('[data-nav]');
  if (n) {
    setSide(n.dataset.nav);
    $('#side-' + n.dataset.nav).scrollIntoView({behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start'});
    $('#t-' + n.dataset.nav).focus({preventScroll: true});
  }
  const acc = e.target.closest('[data-open-account]');
  if (acc) { utab = acc.dataset.openAccount; openLayer('userPop', renderUser); }
  if (e.target.closest('[data-open-chat]')) openLayer('chatPop', openChat);
  const pq = e.target.closest('[data-promo-qv]');
  if (pq) quickView(+pq.dataset.promoQv, pq);
});

/* ---------- favourites / cart ---------- */
function toggleFav(id) {
  const on = favs.includes(id);
  favs = on ? favs.filter(x => x !== id) : [...favs, id];
  store.set('favs', favs);
  toast(on ? 'Removed from wishlist' : 'Saved to wishlist');
  renderAll();
  if (!$('#userPop').hidden) renderUser();
  if (!$('#qv').hidden) refreshQv(id);
}
function addToCart(id) {
  const q = cart[id] || 0;
  if (q >= 10) return toast('Maximum of 10 per piece', 'err');
  cart[id] = q + 1;
  store.set('cart', cart);
  toast(byId(id).name + ' added to bag');
  renderAll();
  if (!$('#cartDrawer').hidden) renderCart();
}
function setQty(id, q) {
  if (q <= 0) delete cart[id]; else cart[id] = Math.min(q, 10);
  store.set('cart', cart);
  renderAll();
  renderCart();
  if (!$('#userPop').hidden) renderUser();
}
function CartLine(i) {
  const p = byId(i), name = esc(p.name);
  return `<div class="ci" data-id="${i}">
      <div class="thumb">${jewelArt(p)}</div>
      <div class="ci-main"><b>${name}</b><span class="ci-price">${money(p.price)}</span>
        <div class="qty" role="group" aria-label="Quantity for ${name}">
          <button data-q="${i}" data-d="-1" aria-label="Decrease quantity">−</button>
          <span aria-live="polite">${cart[i]}</span>
          <button data-q="${i}" data-d="1" aria-label="Increase quantity" ${cart[i] >= 10 ? 'disabled' : ''}>+</button>
        </div>
      </div>
      <button class="link" data-rm="${i}">Remove<span class="sr-only"> ${name}</span></button>
    </div>`;
}
function renderCart() {
  const ids = Object.keys(cart).map(Number), total = ids.reduce((s, i) => s + byId(i).price * cart[i], 0);
  const toFree = FREE_SHIP - total;
  const root = $('#cartDrawer');
  keepFocus(root, () => {
    root.innerHTML = `<div class="pop-head"><h2 id="bagTitle">Shopping bag <span class="muted">(${plural(cartQty(), 'item')})</span></h2><button class="x" data-x aria-label="Close bag">×</button></div>
      <div class="d-body">${ids.length ? ids.map(CartLine).join('') : '<div class="empty"><p>Your bag is empty.</p><button class="btn btn-secondary" data-x>Continue shopping</button></div>'}</div>
      ${ids.length ? `<div class="d-foot">
        <p class="ship-note">${toFree > 0 ? 'Add ' + money(toFree) + ' more for free insured delivery.' : '<span class="dot" aria-hidden="true"></span>Free insured delivery on this order.'}</p>
        <div class="tot"><span>Subtotal</span><b>${money(total)}</b></div>
        <button class="btn btn-primary btn-block btn-lg" id="checkout">Checkout (demo)</button>
        <p class="muted small">Demo only — no payment is taken.</p></div>` : ''}`;
  }, '[data-x]');
}
$('#cartDrawer').addEventListener('click', e => {
  if (e.target.closest('[data-x]')) return closeLayers();
  const q = e.target.closest('[data-q]');
  if (q) setQty(+q.dataset.q, cart[q.dataset.q] + +q.dataset.d);
  const r = e.target.closest('[data-rm]');
  if (r) { const name = byId(+r.dataset.rm).name; setQty(+r.dataset.rm, 0); toast(name + ' removed from bag'); }
  if (e.target.closest('#checkout')) toast('Demo only — no payment is taken.', 'err');
});
$('#cartBtn').addEventListener('click', () => openLayer('cartDrawer', renderCart));

/* ---------- layers: popovers, bag drawer and quick-view modal ---------- */
const POPS = {searchPop: 'searchFab', chatPop: 'chatFab', userPop: 'userFab'};
const TRIGGERS = Object.assign({cartDrawer: 'cartBtn'}, POPS);
const MODAL = ['cartDrawer', 'qv'];
let returnTo = null;   // {el, sel}: where focus goes when the layer closes

const isOpen = id => !$('#' + id).hidden;
const openModal = () => MODAL.find(isOpen);
const openLayerId = () => Object.keys(TRIGGERS).concat('qv').find(isOpen);
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea, [tabindex]:not([tabindex="-1"])';

function rememberFocus(el) {
  if (!el || el === document.body) return null;
  const card = el.closest('.card'), side = el.closest('.side');
  const sel = card && side && el.dataset.a ? '#' + side.id + ' .card[data-id="' + card.dataset.id + '"] [data-a="' + el.dataset.a + '"]' : (el.id ? '#' + el.id : null);
  return {el, sel};
}
function restoreFocus() {
  if (!returnTo) return;
  const t = returnTo.el.isConnected ? returnTo.el : (returnTo.sel && $(returnTo.sel));
  returnTo = null;
  if (t) t.focus({preventScroll: true});
}
function closeLayers(restore = true) {
  Object.keys(TRIGGERS).forEach(id => { $('#' + id).hidden = true; $('#' + TRIGGERS[id]).setAttribute('aria-expanded', 'false'); });
  $('#qv').hidden = true;
  $('#scrim').hidden = true;
  document.body.classList.remove('locked');
  if (restore) restoreFocus();
}
function openLayer(id, render, opener = document.activeElement) {
  // Opening from inside another layer (e.g. a search result) returns focus to that layer's trigger later.
  const fromLayer = opener && opener.closest && opener.closest('.pop, .drawer, .modal');
  const prev = returnTo;
  closeLayers(false);
  returnTo = fromLayer ? (prev || rememberFocus($('#' + TRIGGERS[fromLayer.id]))) : rememberFocus(opener);
  const el = $('#' + id);
  if (render) render();
  el.hidden = false;
  if (TRIGGERS[id]) $('#' + TRIGGERS[id]).setAttribute('aria-expanded', 'true');
  if (MODAL.includes(id)) { document.body.classList.add('locked'); $('#scrim').hidden = id !== 'cartDrawer'; }
  if (!el.contains(document.activeElement)) { const f = el.querySelector('[data-autofocus]') || el.querySelector(FOCUSABLE); if (f) f.focus(); }
}
function togglePop(id, render) { isOpen(id) ? closeLayers() : openLayer(id, render); }

$('#scrim').addEventListener('click', () => closeLayers());
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && openLayerId()) { e.preventDefault(); return closeLayers(); }
  const m = openModal();
  if (e.key !== 'Tab' || !m) return;
  const items = $$(FOCUSABLE, $('#' + m)).filter(x => x.offsetParent !== null);
  if (!items.length) return;
  const first = items[0], last = items[items.length - 1];
  if (!$('#' + m).contains(document.activeElement)) { e.preventDefault(); first.focus(); }
  else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});
$$('[data-closepop]').forEach(b => b.addEventListener('click', () => closeLayers()));

/* ---------- ProductQuickView ---------- */
function refreshQv(id) {
  const p = byId(id), fav = favs.includes(id), q = $('#qv');
  q.dataset.qid = id;
  keepFocus(q, () => {
    q.innerHTML = `<div class="qv-box">
      <button class="x qv-close" data-x aria-label="Close quick view">×</button>
      <div class="qv-img">${jewelArt(p)}</div>
      <div class="qv-info">
        <span class="cat">${esc(sides[p.side].title)} · ${esc(catLabel(p))}</span>
        <h2 id="qvTitle">${esc(p.name)}</h2>
        ${p.isNew ? '<span class="badge badge-new">New arrival</span>' : ''}
        ${PriceBlock(p)}
        <p>${esc(p.desc)}</p>
        <p class="ship"><span class="dot" aria-hidden="true"></span>Free insured delivery on orders over ${money(FREE_SHIP)} <span class="muted">(demo text)</span></p>
        <div class="qv-act">
          <button class="btn btn-primary btn-lg" data-add data-autofocus>Add to bag</button>
          <button class="btn btn-secondary btn-lg" data-fav aria-pressed="${fav}">${heart(fav)} ${fav ? 'In wishlist' : 'Wishlist'}</button>
        </div>
      </div>
    </div>`;
  });
}
function quickView(id, opener) { openLayer('qv', () => refreshQv(id), opener); }
$('#qv').addEventListener('click', e => {
  const id = +$('#qv').dataset.qid;
  if (e.target === $('#qv') || e.target.closest('[data-x]')) return closeLayers();
  if (e.target.closest('[data-add]')) addToCart(id);
  if (e.target.closest('[data-fav]')) toggleFav(id);
});

/* ---------- SearchWidget ---------- */
const qIn = $('#q');
const SCOPE_LABEL = {all: 'all collections', men: "Men's", women: "Women's"};
function SearchResult(p) {
  return `<button class="res" data-res="${p.id}"><span class="thumb">${jewelArt(p)}</span><span class="res-txt"><b>${esc(p.name)}</b><small>${esc(sides[p.side].title)} · ${money(p.price)}${p.old ? ' · ' + pct(p) + '% off' : ''}</small></span></button>`;
}
function renderSearch() {
  const raw = qIn.value.trim(), q = raw.toLowerCase(), body = $('#qBody');
  const scopeNote = searchScope === 'all' ? '' : `<p class="scope">Searching in ${SCOPE_LABEL[searchScope]} · <button class="link" data-scope-all>Search everywhere</button></p>`;
  if (!q) {
    body.innerHTML = scopeNote + '<h3 class="sug-title">Popular searches</h3><div class="chips">' +
      ['Ring', 'Chain', 'Pearl', 'Diamond', 'Gold', 'Bracelet'].map(s => `<button class="chip" data-s="${s}">${s}</button>`).join('') + '</div>';
    return;
  }
  const m = products.filter(p => (searchScope === 'all' || p.side === searchScope) && (p.name.toLowerCase().includes(q) || p.cat.includes(q) || p.metal.includes(q)));
  const sug = [...new Set(m.map(p => p.name))].slice(0, 4);
  body.innerHTML = scopeNote + (m.length
    ? '<h3 class="sug-title">Suggestions</h3><div class="chips">' + sug.map(s => `<button class="chip" data-s="${esc(s)}">${esc(s)}</button>`).join('') + '</div>' +
      `<h3 class="sug-title">${plural(m.length, 'result')}</h3>${m.map(SearchResult).join('')}`
    : `<p class="muted">No jewellery matches “${esc(raw)}”. Try “ring” or “gold”.</p>`);
}
qIn.addEventListener('input', renderSearch);
$('#qClear').addEventListener('click', () => { qIn.value = ''; renderSearch(); qIn.focus(); });
$('#qBody').addEventListener('click', e => {
  const s = e.target.closest('[data-s]');
  if (s) { qIn.value = s.dataset.s; renderSearch(); qIn.focus(); }
  if (e.target.closest('[data-scope-all]')) { searchScope = 'all'; $('#hScope').value = 'all'; renderSearch(); qIn.focus(); }
  const r = e.target.closest('[data-res]');
  if (r) quickView(+r.dataset.res, r);
});
function openSearch() { openLayer('searchPop', renderSearch); qIn.focus(); }
$('#searchFab').addEventListener('click', () => (isOpen('searchPop') ? closeLayers() : openSearch()));
$('#hSearch').addEventListener('submit', e => {
  e.preventDefault();
  qIn.value = $('#hq').value;
  searchScope = $('#hScope').value;
  openSearch();
});

/* ---------- OwnerChatWidget ---------- */
// ChatService is the single swap point: replace "reply" with a fetch() to a real AI or owner-messaging backend later.
const ChatService = {
  simulated: true,
  async reply(text) {
    await new Promise(r => setTimeout(r, 900));
    const t = text.toLowerCase();
    const rules = [
      [/price|cost|how much|\$/, 'Prices are shown on every product card, and many pieces have a previous price and discount label. Tell me which piece you like and I can point to its details.'],
      [/deliver|ship|arrive|post/, 'Standard delivery is typically 3–5 working days and orders over $500 ship free and insured.'],
      [/custom|engrav|bespoke|design/, 'We welcome custom requests such as engraving, sizing and bespoke designs. Describe your idea and the store owner can follow up once a real messaging channel is connected.'],
      [/order|track|refund|return/, 'You can see sample orders under the account button at the bottom right. In a live store this would show your real order status and returns.'],
      [/stock|avail|have|size/, 'Pieces shown on the site are listed as available. Sizes and exact stock would be confirmed by the owner in a live store.'],
      [/hello|hi\b|hey/, 'Hello! Ask me about prices, delivery, custom jewellery, orders or availability.']
    ];
    const hit = rules.find(([re]) => re.test(t));
    return hit ? hit[1] : 'Thanks for your question! In this demo I can answer about prices, delivery, custom pieces, orders and availability.';
  }
};
const WELCOME = 'Hello! Welcome to our jewellery store. How can we help you find something special today?';
const fmt = ts => new Date(ts).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
let chatBusy = false;
function renderChat(typing) {
  const msgs = chat.length ? chat : [{me: false, t: WELCOME, ts: Date.now()}];
  $('#chatLog').innerHTML = msgs.map(m => `<div class="b ${m.me ? 'me' : ''}"><p>${esc(m.t)}</p><time>${m.me ? 'You' : 'Demo assistant (automated)'} · ${fmt(m.ts)}</time></div>`).join('') +
    (typing ? '<div class="b typing" aria-label="Assistant is typing"><span></span><span></span><span></span></div>' : '');
  $('#chatLog').scrollTop = 1e9;
}
$('#chatQuick').innerHTML = ['Product availability', 'Prices', 'Delivery', 'Custom jewellery', 'My order'].map(s => `<button class="chip" type="button">${s}</button>`).join('');
$('#chatQuick').addEventListener('click', e => { const c = e.target.closest('.chip'); if (c) sendChat(c.textContent); });
async function sendChat(text) {
  text = text.trim();
  if (!text) return toast('Type a message first', 'err');
  if (chatBusy) return toast('One moment — the demo assistant is replying', 'err');
  chatBusy = true;
  if (!chat.length) chat.push({me: false, t: WELCOME, ts: Date.now()});
  chat.push({me: true, t: text, ts: Date.now()});
  store.set('chat', chat);
  renderChat(true);
  const r = await ChatService.reply(text);
  chat.push({me: false, t: r, ts: Date.now()});
  store.set('chat', chat);
  chatBusy = false;
  renderChat();
}
$('#chatForm').addEventListener('submit', e => { e.preventDefault(); const i = $('#chatIn'), v = i.value; i.value = ''; sendChat(v); });
function openChat() { renderChat(); setTimeout(() => $('#chatIn').focus(), 0); }
$('#chatFab').addEventListener('click', () => togglePop('chatPop', openChat));

/* ---------- UserAccountWidget (demo — no real authentication) ---------- */
function Row(label, sub, right = '') { return `<div class="row"><span>${label}<small>${sub}</small></span>${right}</div>`; }
function accountBody() {
  if (utab === 'profile') return user
    ? '<p class="note">Demo profile stored only in this browser.</p>' + Row('Email', esc(user.email)) + Row('Phone', esc(user.phone || '—')) + '<p><button class="btn btn-secondary" data-signout>Sign out</button></p>'
    : `<p class="note">Demo form — no account is created or verified, and nothing is sent anywhere.</p>
       <form id="signForm"><label class="field">Name<input name="name" required autocomplete="name"></label><label class="field">Email<input name="email" type="email" required autocomplete="email"></label>
       <div class="btn-row"><button class="btn btn-primary" name="mode" value="in">Sign in (demo)</button><button class="btn btn-secondary" name="mode" value="reg">Register (demo)</button></div></form>`;
  if (utab === 'orders') return '<p class="note">Sample orders for demonstration.</p>' + orders.map(o => Row(esc(o.item), esc(o.no + ' · ' + o.date + ' · ' + o.status), '<b>' + money(o.total) + '</b>')).join('');
  if (utab === 'wish') return favs.length
    ? favs.map(id => { const p = byId(id), n = esc(p.name); return Row(n, money(p.price), `<span><button class="link" data-view="${id}">View<span class="sr-only"> ${n}</span></button> · <button class="link" data-unfav="${id}">Remove<span class="sr-only"> ${n}</span></button></span>`); }).join('')
    : '<p class="note">No saved pieces yet. Tap the heart on any product.</p>';
  if (utab === 'cart') {
    const ids = Object.keys(cart).map(Number);
    return ids.length
      ? ids.map(i => Row(esc(byId(i).name), 'Qty ' + cart[i] + ' · ' + money(byId(i).price * cart[i]), `<button class="link" data-rm2="${i}">Remove<span class="sr-only"> ${esc(byId(i).name)}</span></button>`)).join('') + '<p><button class="btn btn-primary" data-opencart>Open bag</button></p>'
      : '<p class="note">Your bag is empty.</p>';
  }
  return `<form id="setForm"><label class="field">Display name<input name="name" value="${esc(user?.name || '')}" ${user ? '' : 'disabled placeholder="Sign in first"'}></label>
    <label class="field">Phone<input name="phone" type="tel" value="${esc(user?.phone || '')}" ${user ? '' : 'disabled'}></label>
    <div class="btn-row">${user ? '<button class="btn btn-primary">Save settings</button>' : ''}<button type="button" class="btn btn-secondary" data-clear>Reset demo data</button></div></form>`;
}
function renderUser() {
  const up = $('#userPop');
  const tabs = [['profile', user ? 'Profile' : 'Sign in'], ['orders', 'Orders'], ['wish', 'Wishlist (' + favs.length + ')'], ['cart', 'Bag (' + cartQty() + ')'], ['settings', 'Settings']];
  keepFocus(up, () => {
    up.innerHTML = `<div class="acc">
      <div class="pop-head acc-head"><div class="av" aria-hidden="true">${user ? esc(user.name[0].toUpperCase()) : '?'}</div>
        <div class="acc-who"><b>${user ? esc(user.name) : 'Guest'}</b><small>${user ? esc(user.email) : 'Not signed in'}</small></div>
        <button class="x" data-closepop aria-label="Close account">×</button></div>
      <div class="tabs" role="group" aria-label="Account sections">${tabs.map(([k, l]) => `<button data-u="${k}" class="${utab === k ? 'on' : ''}" aria-pressed="${utab === k}">${l}</button>`).join('')}</div>
      <div class="acc-body">${accountBody()}</div></div>`;
  }, '[data-closepop]');
}
$('#userPop').addEventListener('click', e => {
  const t = e.target.closest('[data-u]');
  if (t) { utab = t.dataset.u; renderUser(); }
  if (e.target.closest('[data-closepop]')) return closeLayers();
  if (e.target.closest('[data-signout]')) { user = null; store.set('user', user); toast('Signed out (demo)'); renderUser(); renderHeader(); }
  const uf = e.target.closest('[data-unfav]'); if (uf) toggleFav(+uf.dataset.unfav);
  const v = e.target.closest('[data-view]'); if (v) quickView(+v.dataset.view, v);
  const r = e.target.closest('[data-rm2]'); if (r) setQty(+r.dataset.rm2, 0);
  if (e.target.closest('[data-opencart]')) openLayer('cartDrawer', renderCart);
  if (e.target.closest('[data-clear]')) { ['cart', 'favs', 'user', 'chat'].forEach(k => localStorage.removeItem('ma_' + k)); location.reload(); }
});
$('#userPop').addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target);
  if (e.target.id === 'signForm') {
    user = {name: f.get('name').trim(), email: f.get('email').trim(), phone: ''};
    if (!user.name) { user = null; return toast('Please enter your name', 'err'); }
    store.set('user', user);
    toast((e.submitter?.value === 'reg' ? 'Registered' : 'Signed in') + ' (demo)');
  } else {
    user = {...user, name: f.get('name').trim() || user.name, phone: f.get('phone').trim()};
    store.set('user', user);
    toast('Settings saved (demo)');
  }
  renderUser();
  renderHeader();
});
$('#userFab').addEventListener('click', () => togglePop('userPop', renderUser));

/* ---------- boot ---------- */
$('#promo').innerHTML = PromoBanner();
renderAll();
})();
