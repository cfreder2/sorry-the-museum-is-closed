// The inventory (the owner, 2026-12-09: "where do I see my inventory slots for my car, and the number of credits I have? I
// feel like I should be able to press "i" to see all of this in a frame? I can then manage my inventory, drop stuff, etc.").
// One screen, in the pause menu's gilt frame (#inv in index.html; main.js opens it with I, the pad's D-pad down, the bag by
// the pause button, or Inventory in the pause menu, and the game waits while it is up, as it does for the pause menu):
//   * your chips (the card game's stack, src/poker.js: what tasks pay and the shops take);
//   * the toy you are driving, and what it is fitted with: the flag on the car's aerial (any you have bought at the Museum
//     Shop's till, or none: src/giftshop.js) and its paint (any can you own from the vending machines, or its own: garage.js);
//   * what it is carrying, a slot each (src/features.js Carry), with DROP for anything whose feature can put it down;
//   * your things: what is on your shelf behind the till, and the toys you own: pick one to switch to it, as V does (main.js
//     G.toyFromInv), and swap the flag on the aerial the same way.
// The hot chocolate and the pop are drunk as they are bought, so they are not here. Nothing is bought or sold here.
import { PAINTS } from './garage.js';

const $ = id => document.getElementById(id);
const hex = n => '#' + n.toString(16).padStart(6, '0');
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

const CSS = `
#inv { justify-content: center; background: rgba(4,5,9,.74); backdrop-filter: blur(5px); z-index: 35; }
#inv .panel { margin: auto; width: 100%; max-width: 760px; padding: 18px 22px 14px; text-align: left; }
#inv h2 { margin: 0 0 6px; text-align: center; }
#inv h3 { font: 11px var(--mono); letter-spacing: .2em; text-transform: uppercase; color: var(--gilt-dim); font-weight: 400; margin: 14px 0 6px; display: flex; justify-content: space-between; gap: 8px; }
#inv h3:first-child { margin-top: 0; }
#inv h3 small { font-size: 11px; letter-spacing: .08em; color: var(--gilt-dim); }
#invChips { display: flex; align-items: baseline; justify-content: center; gap: 12px; margin: 0 0 12px; }
#invChips span { font: 12px var(--mono); letter-spacing: .22em; text-transform: uppercase; color: var(--gilt-dim); }
#invChips b { font: 400 40px/1 var(--serif); letter-spacing: .06em; color: var(--gilt); text-shadow: 0 0 22px rgba(226,205,148,.3); }
#invBody { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 0 26px; }
#inv .toy { display: flex; align-items: center; gap: 10px; }
#inv .toy img { width: 96px; height: 61px; object-fit: contain; }
#inv .toy b { font-weight: 400; font-size: 20px; letter-spacing: .06em; color: var(--cream); }
#inv .fit { display: flex; align-items: baseline; gap: 10px; margin: 10px 0 5px; font-size: 15px; color: var(--cream); }
#inv .fit span { font: 11px var(--mono); letter-spacing: .16em; text-transform: uppercase; color: var(--gilt-dim); min-width: 44px; }
#inv .pick { display: flex; flex-wrap: wrap; gap: 6px; }
#inv .pick button { border: 1px solid rgba(226,205,148,.3); background: rgba(12,13,19,.7); border-radius: 4px; padding: 0; color: var(--gilt); }
#inv .pick button[aria-pressed=true] { border-color: var(--gilt); box-shadow: 0 0 0 2px var(--gilt); }
#inv .pick button:focus-visible, #inv .slots button:focus-visible, #inv .col button:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
#inv .flags button { width: 54px; height: 40px; display: grid; place-items: center; font: 600 10px var(--mono); letter-spacing: .08em; text-transform: uppercase; }
#inv .flags canvas { width: 42px; height: 28px; display: block; border-radius: 2px; }
#inv .paints button { width: 28px; height: 28px; border-radius: 50%; }
#inv .toys button { display: flex; align-items: center; gap: 6px; padding: 3px 10px 3px 4px; font-size: 14px; color: var(--cream); }
#inv .toys button[aria-pressed=true] { color: var(--gilt); }
#inv .toys img { width: 44px; height: 28px; object-fit: contain; }
#inv .paints button.own { background: repeating-linear-gradient(45deg, #2a2620 0 4px, #4a4234 4px 8px); }
#inv ul { list-style: none; margin: 0; padding: 0; }
#inv .slots li { display: flex; align-items: center; gap: 8px; min-height: 38px; padding: 3px 3px 3px 10px; margin-bottom: 5px; border: 1px solid rgba(226,205,148,.3); border-radius: 4px; background: rgba(12,13,19,.7); font-size: 15px; color: var(--cream); }
#inv .slots li.empty { border-style: dashed; color: var(--gilt-dim); font-size: 13px; background: none; }
#inv .slots li span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
#inv .slots button { height: 32px; padding: 0 12px; border-radius: 4px; border: 1px solid rgba(226,205,148,.6); background: rgba(226,205,148,.16); font: 700 11px var(--mono); letter-spacing: .14em; color: var(--gilt); }
#inv .things { display: flex; flex-wrap: wrap; gap: 5px 14px; font-size: 14px; color: var(--cream); }
#inv .things li { display: flex; align-items: center; gap: 6px; }
#inv .things i { width: 14px; height: 14px; border-radius: 50%; display: inline-block; box-shadow: inset -2px -2px 0 rgba(0,0,0,.25); }
#inv .things img { width: 44px; height: 28px; object-fit: contain; }
#inv .things li.on { color: var(--gilt); }
#inv .none { font-size: 13px; color: var(--gilt-dim); }
#inv .note { min-height: 1.3em; margin-top: 8px; text-align: center; font-size: 13px; color: #cfc8b6; }
#inv .col { max-width: 260px; margin: 6px auto 0; }
body.inv-open #rotate { display: none !important; }      /* (it reads either way up, as the notebook does) */
#bInv { display: grid; place-items: center; padding: 0; }
@media (max-width: 620px) {
  #invBody { grid-template-columns: minmax(0, 1fr); }
  #invBody > div + div > h3:first-child { margin-top: 14px; }
  #inv .panel { padding: 12px 12px 10px; }
  #inv h2 { font-size: 26px; }
  #invChips b { font-size: 32px; }
  #inv .toy img { width: 72px; height: 46px; }
}
@media (max-height: 520px) {
  #inv .panel { padding: 8px 14px 8px; }
  #inv .invTop { display: flex; align-items: baseline; justify-content: center; gap: 26px; margin-bottom: 8px; }      /* (the title and the chips on one line: a phone on its side has the height for little else) */
  #inv h2 { font-size: 20px; margin: 0; }
  #invChips { margin: 0; } #invChips b { font-size: 28px; }
  #inv h3 { margin: 8px 0 4px; }
  #inv .toy img { width: 72px; height: 46px; }
  #inv .fit { margin: 6px 0 4px; }
  #inv .slots li { min-height: 30px; margin-bottom: 4px; padding-top: 1px; padding-bottom: 1px; }
  #inv .slots button { height: 26px; }
  #inv .flags button { height: 34px; } #inv .flags canvas { height: 24px; width: 36px; }
  #inv .things img, #inv .toys img { width: 32px; height: 20px; }
  #inv .things { gap: 3px 14px; }
  #inv .note { margin-top: 4px; min-height: 0; }
  /* (Close up in the corner by the title: at the foot it was off the bottom of a phone on its side) */
  #inv .panel { position: relative; }
  #inv .col { position: absolute; top: 4px; right: 8px; margin: 0; width: auto; }
  #inv .col button { padding: 4px 14px; font-size: 13px; }
}
`;

export class Inventory {
  constructor(G, garage) {
    this.G = G; this.garage = garage;
    const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
    $('inv').addEventListener('click', e => {
      const b = e.target.closest('button[data-k]'); if (!b) return;
      const k = b.dataset.k, at = k.indexOf(':'), kind = k.slice(0, at), id = k.slice(at + 1);
      let note = '';
      if (kind === 'flag') { const S = G.giftshop; if (S && S.fly) S.fly(id || null); }
      else if (kind === 'toy') { if (G.toyFromInv) G.toyFromInv(id); }      // (already in it, in a race, or held: nothing happens)
      else if (kind === 'paint') { const t = this._toy(); if (t) garage.setCoat(t.id, id || null); }
      else if (kind === 'drop') { const C = this._carry(); if (C && C.letGo) note = C.letGo(id) || ''; }
      this.draw(note, b.dataset.k);
    });
  }
  _carry() { return this.G.features && this.G.features.kit && this.G.features.kit.carry; }
  _toy() { const v = this.G.vehicle; if (!v) return null; return this.garage.get(this.garage.on[v.kind] || this.garage.sel[v.kind]) || null; }
  // Everything as it stands now. `note`: a line under it (where a dropped thing went); `again`: the button to keep the focus on.
  draw(note = '', again = null) {
    const G = this.G, garage = this.garage, body = $('invBody');
    const chips = G.poker ? G.poker.chips() : 0;
    $('invChips').innerHTML = ''; $('invChips').append(el('span', '', 'Chips'), el('b', '', chips.toLocaleString('en-US')));
    body.textContent = '';
    const left = el('div'), right = el('div'); body.append(left, right);
    const btn = (k, label, pressed) => { const b = el('button'); b.type = 'button'; b.dataset.k = k; if (label) { b.setAttribute('aria-label', label); b.title = label; } if (pressed != null) b.setAttribute('aria-pressed', String(!!pressed)); return b; };

    // ---- the toy you are driving, and what it is fitted with
    const toy = this._toy();
    left.append(el('h3', '', 'Your toy'));
    if (toy) {
      const row = el('div', 'toy'), src = garage.thumbs && garage.thumbs[toy.id];
      if (src) { const img = el('img'); img.alt = ''; img.src = src; row.append(img); }
      row.append(el('b', '', toy.name)); left.append(row);
    }
    // the flag on the aerial (the car's: a drone has none, and the flag waits on the car)
    const S = G.giftshop, flags = S && S.flags ? S.flags() : [], flying = S && S.flag ? S.flag() : null, flown = flags.find(f => f.id === flying);
    const fit = (lab, val) => { const d = el('div', 'fit'); d.append(el('span', '', lab), document.createTextNode(val)); return d; };
    left.append(fit('Flag', flown ? flown.name : 'None'));
    if (flags.length) {
      const pick = el('div', 'pick flags'); pick.setAttribute('role', 'group'); pick.setAttribute('aria-label', 'Flag');
      const none = btn('flag:', 'No flag', !flown); none.textContent = 'None'; pick.append(none);
      for (const f of flags) {
        const b = btn('flag:' + f.id, f.name, f.id === flying), cv = document.createElement('canvas'); cv.width = 84; cv.height = 56;
        try { f.draw(cv.getContext('2d'), 84, 56); } catch { /* the name is on the button */ }
        b.append(cv); pick.append(b);
      }
      left.append(pick);
    }
    // its paint (not the saucer, which takes none: garage.js)
    if (toy && (toy.id !== 'ufo' || garage.coatOf('ufo'))) {
      const coat = garage.coatOf(toy.id);
      left.append(fit('Paint', coat ? coat.name : 'Its own'));
      if (garage.paints.size) {
        const pick = el('div', 'pick paints'); pick.setAttribute('role', 'group'); pick.setAttribute('aria-label', 'Paint');
        const own = btn('paint:', 'Its own paint', !coat); own.className = 'own'; pick.append(own);
        for (const p of PAINTS) if (garage.paints.has(p.id)) { const b = btn('paint:' + p.id, p.name, coat && coat.id === p.id); b.style.background = hex(p.hex); pick.append(b); }
        left.append(pick);
      }
    }

    // ---- what it is carrying: a slot each
    const C = this._carry(), list = C ? C.list : [], max = C ? Math.max(C.max, list.length) : 3;
    const h = el('h3', '', 'Carrying'); h.append(el('small', '', `${list.length} of ${C ? C.max : 3}`)); right.append(h);
    const slots = el('ul', 'slots');
    for (let i = 0; i < max; i++) {
      const it = list[i], li = el('li', it ? '' : 'empty');
      if (!it) { li.append(el('span', '', 'Empty')); slots.append(li); continue; }
      const name = cap(it.name || String(it.id).replace(/[-_:]+/g, ' ').replace(/\d+$/, '').trim());
      li.append(el('span', '', name));
      if (it.put) { const b = btn('drop:' + it.id, `Drop ${name}`); b.textContent = 'DROP'; li.append(b); }
      slots.append(li);
    }
    right.append(slots);

    // ---- your things: the shelf behind the till, the toys you own
    const shelf = S && S.shelf ? S.shelf() : [];
    const hs = el('h3', '', 'Your shelf'); hs.append(el('small', '', `${shelf.length} of ${(S && S.shelfAll) || 5}`)); right.append(hs);
    if (shelf.length) { const ul = el('ul', 'things'); for (const it of shelf) { const li = el('li'), dot = el('i'); dot.style.background = it.icon; li.append(dot, document.createTextNode(it.name)); ul.append(li); } right.append(ul); }
    else right.append(el('div', 'none', 'Nothing yet.'));
    const owned = garage.owned();
    const ht = el('h3', '', 'Toys'); ht.append(el('small', '', String(owned.length))); right.append(ht);
    const pickT = el('div', 'pick toys'); pickT.setAttribute('role', 'group'); pickT.setAttribute('aria-label', 'Switch toy');
    for (const v of owned) { const b = btn('toy:' + v.id, v.name, toy && v.id === toy.id), src = garage.thumbs && garage.thumbs[v.id]; if (src) { const img = el('img'); img.alt = ''; img.src = src; b.append(img); } b.append(document.createTextNode(v.name)); pickT.append(b); }
    right.append(pickT);

    $('invNote').textContent = note;
    // the focus back where it was, or on the next DROP, or on Close
    if (again) { const b = $('inv').querySelector(`button[data-k="${CSS_ESC(again)}"]`) || $('inv').querySelector('.slots button') || $('inv').querySelector('[data-act="closeInv"]'); if (b) b.focus({ preventScroll: true }); }
  }
}
const CSS_ESC = s => (window.CSS && window.CSS.escape ? window.CSS.escape(s) : s.replace(/["\\]/g, '\\$&'));
