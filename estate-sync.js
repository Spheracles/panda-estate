/* 三方同步：從莊園後台（Google 試算表）讀取公開的菜單、售價、售完與優惠，更新官網。
   只讀取公開資料。讀不到時依序使用上次成功的資料、data.js／data2.js 內建菜單，網站不會空白。 */
(function () {
  'use strict';
  const P = window.PE; if (!P || !P.ORDER_URL) return;
  const { ITEMS, byId, FLAV, ORDER_URL, store, toast, renderMenu, renderMenu2, renderCart, saveCart } = P;
  const FEED = ORDER_URL + '?page=shop&data=1', SHOP = ORDER_URL + '?page=shop', KEY = 'pe-estate-feed', EVERY = 5 * 60000, WAIT = 25000;
  const clean = v => String(v == null ? '' : v).replace(/[<>"]/g, '').trim();
  /* 內建菜單的順序就是後台商品編號：酒品 D001 起、餐點 F001 起 */
  const base = ITEMS.map(x => Object.assign({}, x)), code = {}; let d = 0, f = 0;
  ITEMS.forEach(x => { code[(x.food ? 'F' + String(++f).padStart(3, '0') : 'D' + String(++d).padStart(3, '0'))] = x; });
  const baseOf = new Map(ITEMS.map((x, i) => [x, base[i]])), extra = {}, order = ITEMS.slice();
  let last = '', at = 0, busy = false;

  function valid(j) { return j && Array.isArray(j.items) && j.items.length > 20 && Array.isArray(j.cats) && j.items.every(i => Array.isArray(i) && i[0] && i[1] && Number(i[5]) >= 0); }
  function section(c) {
    const food = c[4] === '餐點', list = food ? SECTIONS2 : SECTIONS, other = food ? SECTIONS : SECTIONS2;
    let s = list.find(x => x.id === c[0]);
    if (!s) {
      if (other.some(x => x.id === c[0])) return;
      s = { id: c[0], ch: c[0], page: 0, items: [], img: c[5], extra: true }; list.push(s);
      const b = document.createElement('button'); b.dataset.ch = s.ch; b.setAttribute('aria-pressed', 'false'); b.textContent = clean(c[1]);
      document.querySelector(food ? '#chapters2' : '#chapters').appendChild(b);
    }
    s.zh = clean(c[1]) || s.zh; s.en = clean(c[2]); s.desc = clean(c[3]); if (s.extra) s.img = c[5];
  }
  function apply(j) {
    j.cats.forEach(section);
    const kind = {}; j.cats.forEach(c => { kind[c[0]] = c[4]; });
    const seen = new Set(), next = [];
    j.items.forEach(i => {
      const id = String(i[0]); let x = code[id]; const b = x && baseOf.get(x);
      if (!x) x = extra[id] || (extra[id] = { id: 'n-' + id.replace(/[^\w-]/g, ''), isNew: true, tags: '', flav: [] });
      const note = clean(i[4]).replace('莊園推薦', '★ 推薦'), food = kind[i[6]] === '餐點';
      x.zh = clean(i[1]); x.en = clean(i[2]); x.ing = clean(i[3]); x.price = Number(i[5]); x.sec = i[6]; x.out = !i[7];
      x.note = food ? note : note.split('｜')[0]; if (!food) x.tags = note.split('｜')[1] || '';
      if (food) x.food = 1; else delete x.food;
      if (!food && (x.isNew || x.ing !== b.ing || x.zh !== b.zh)) x.flav = FLAV.filter(v => new RegExp(v[1], 'i').test(x.zh + x.en + x.ing + note)).map(v => v[0]).slice(0, 3);
      const s = (food ? SECTIONS2 : SECTIONS).find(v => v.id === x.sec); if (!s) return;
      x.ch = s.ch; byId[x.id] = x; seen.add(x); if (x.isNew) next.push(x);
    });
    ITEMS.splice(0, ITEMS.length, ...order.filter(x => seen.has(x)), ...next);
    Object.keys(byId).forEach(k => { if (!seen.has(byId[k])) delete byId[k]; });
    let gone = 0; Object.keys(P.cart).forEach(k => { if (!byId[k] || byId[k].out) { delete P.cart[k]; gone++; } });
    renderMenu(); renderMenu2(); if (gone) { saveCart(); toast('有 ' + gone + ' 項已售完或下架，已從清單移除'); } else renderCart();
    promos(j.promos || []);
  }
  function promos(list) {
    const now = new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 16).replace('T', ' ');
    list = list.filter(p => String(p.end) > now);
    let el = document.getElementById('estatePromo');
    if (!list.length) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'estatePromo'; el.className = 'epromo'; document.querySelector('#menu .vols').before(el); }
    el.textContent = '';
    list.slice(0, 3).forEach(p => {
      const a = document.createElement('a'), b = document.createElement('b'), s = document.createElement('span');
      a.href = SHOP; a.target = '_blank'; a.rel = 'noopener'; b.textContent = p.name;
      s.textContent = [p.desc, '優惠至 ' + String(p.end).slice(5, 16).replace('-', '/'), p.code ? '需輸入優惠碼' : '', '限線上商店使用 ›'].filter(Boolean).join('・');
      a.append(b, s); el.append(a);
    });
  }
  function use(j, save) {
    const text = JSON.stringify([j.cats, j.items, j.promos]);
    if (text !== last) { apply(j); last = text; } else promos(j.promos || []);
    if (save) store.set(KEY, j);
  }
  async function refresh() {
    if (busy || document.hidden) return; busy = true;
    const c = new AbortController(), t = setTimeout(() => c.abort(), WAIT);
    try {
      const r = await fetch(FEED, { signal: c.signal, credentials: 'omit' }), j = await r.json();
      if (!valid(j)) throw new Error('資料格式不符'); use(j, true); at = Date.now();
    } catch (e) { console.info('菜單同步暫時略過，沿用現有資料：' + e.message); } finally { clearTimeout(t); busy = false; }
  }
  const old = store.get(KEY, null); if (valid(old)) try { use(old, false); } catch (e) { console.warn(e); }
  refresh(); setInterval(refresh, EVERY);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - at > 60000) refresh(); });
})();
