// The controls, drawn (the owner, 2026-12-06: "We need a way to show the controls at the start of the game, nobody really
// knows how they work."). One card, for whatever is in your hands: keycaps for a keyboard, the thumbstick and the buttons
// for glass, a pad drawn with its buttons named. Shown once when a new game is first played (main.js, ctlCard), and
// always from the pause menu and Settings (the Controls screen). It is a panel the player has in front of them, so it
// names keys; it is never a line on the screen (src/words.js).
//
//   controlsCard(kind, o) -> an element.  kind: 'keys' | 'touch' | 'pad'.  o: { autogo, foot }  (foot: the line at the
//   bottom, e.g. "Any key to start"; none on the Controls screen, which has its Done button)

const CSS = `
.cc { --ink: #f3ead6; --dim: #b9ad95; --cap: #2a2620; --capE: #6b5f4a; font: 15px/1.3 var(--serif, Georgia, serif); color: var(--ink); }
.cc .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px 18px; align-items: start; }
.cc .it { display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; min-width: 0; }
.cc .it.wide { grid-column: span 2; }
.cc .lab { font-size: 14px; color: var(--ink); }
.cc .sub { display: block; font-size: 12px; color: var(--dim); }
.cc .caps { display: grid; gap: 4px; justify-content: center; }
.cc .row { display: flex; gap: 4px; justify-content: center; }
.cc kbd.k { display: inline-flex; align-items: center; justify-content: center; min-width: 30px; height: 30px; padding: 0 7px; box-sizing: border-box;
  font: 600 13px var(--mono, ui-monospace, monospace); color: var(--ink); background: linear-gradient(#3a342b, var(--cap)); border: 1px solid var(--capE);
  border-bottom-width: 3px; border-radius: 6px; }
.cc kbd.k.sp { min-width: 132px; }
.cc kbd.k.blank { visibility: hidden; }
.cc .pill { display: inline-block; padding: 5px 10px; border-radius: 999px; border: 1px solid rgba(243,234,214,.55); font: 600 12px var(--mono, ui-monospace, monospace); letter-spacing: .08em; }
.cc svg { display: block; }
.cc .foot { margin-top: 16px; text-align: center; font: 600 12px var(--mono, ui-monospace, monospace); letter-spacing: .14em; color: var(--dim); text-transform: uppercase; }
.cc .cams { font-size: 12px; color: var(--dim); }
@media (max-width: 560px) {
  .cc { font-size: 13px; }
  .cc .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 10px; }
  .cc .it.wide { grid-column: span 2; }
  .cc kbd.k { min-width: 26px; height: 26px; font-size: 12px; padding: 0 5px; }
  .cc kbd.k.sp { min-width: 104px; }
  .cc .lab { font-size: 13px; }
}
@media (max-height: 460px) {
  .cc .grid { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px 10px; }
  .cc kbd.k { min-width: 24px; height: 24px; font-size: 11px; }
  .cc .it { gap: 3px; }
}
`;

function css() {
  if (typeof document === 'undefined' || document.getElementById('ccCss')) return;
  const s = document.createElement('style'); s.id = 'ccCss'; s.textContent = CSS; document.head.appendChild(s);
}

const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const k = (t, cls = '') => `<kbd class="k ${cls}">${t}</kbd>`;
const item = (pic, label, sub, wide) => { const d = el('div', 'it' + (wide ? ' wide' : '')); d.innerHTML = `<div class="pic">${pic}</div><div class="lab">${label}${sub ? `<span class="sub">${sub}</span>` : ''}</div>`; return d; };

// The shopping bag by the pause button (index.html #bInv): the inventory.
const BAG = `<svg width="30" height="30" viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 7h11l1.2 10.5H3.3z" fill="#f3ead6"/><path d="M7.2 10V5.8a2.8 2.8 0 0 1 5.6 0V10" fill="none" stroke="#f3ead6" stroke-width="1.4"/><circle cx="7.2" cy="10" r="1" fill="#14120e"/><circle cx="12.8" cy="10" r="1" fill="#14120e"/></svg>`;
const CAMS = '<span class="cams">high · low · inside</span>';

// A thumbstick: the ring, the knob pushed a little forward, arrows round it.
const STICK = `<svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27" fill="none" stroke="#f3ead6" stroke-opacity=".55" stroke-width="2"/>
<circle cx="32" cy="24" r="11" fill="#f3ead6" fill-opacity=".85"/><path d="M32 2l-4 5h8zM32 62l-4-5h8zM2 32l5-4v8zM62 32l-5-4v8z" fill="#f3ead6" fill-opacity=".7"/></svg>`;
// A finger dragged: a curved arrow both ways.
const DRAG = `<svg width="78" height="44" viewBox="0 0 78 44" aria-hidden="true"><path d="M8 30 Q39 6 70 30" fill="none" stroke="#f3ead6" stroke-width="2.5"/>
<path d="M4 33l9-1-3-8zM74 33l-9-1 3-8z" fill="#f3ead6"/><circle cx="39" cy="19" r="6" fill="#f3ead6" fill-opacity=".85"/></svg>`;
// A mouse with a button down, and the drag.
const MOUSE = `<svg width="78" height="48" viewBox="0 0 78 48" aria-hidden="true"><rect x="27" y="6" width="24" height="36" rx="12" fill="none" stroke="#f3ead6" stroke-width="2"/>
<path d="M39 6v13M27 19h24" stroke="#f3ead6" stroke-width="2"/><path d="M28 18V14a11 11 0 0 1 10-8v12z" fill="#f3ead6" fill-opacity=".8"/>
<path d="M4 24h16M58 24h16" stroke="#f3ead6" stroke-width="2"/><path d="M2 24l6-4v8zM76 24l-6-4v8z" fill="#f3ead6"/></svg>`;

// A pad, its buttons named round it.
function padPicture() {
  const T = (x, y, t, a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="11" fill="#f3ead6" font-family="ui-monospace, monospace">${t}</text>`;
  const L = (x1, y1, x2, y2) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#b9ad95" stroke-width="1"/>`;
  return `<svg width="100%" viewBox="-36 0 500 216" style="max-width:560px" role="img" aria-label="A gamepad and what each button does">
<path d="M130 70 Q150 52 220 56 Q290 52 310 70 L344 150 Q352 182 324 182 Q304 182 288 156 L268 132 H172 L152 156 Q136 182 116 182 Q88 182 96 150 Z" fill="#2a2620" stroke="#6b5f4a" stroke-width="2"/>
<rect x="132" y="46" width="44" height="10" rx="4" fill="#3a342b" stroke="#6b5f4a"/><rect x="264" y="46" width="44" height="10" rx="4" fill="#3a342b" stroke="#6b5f4a"/>
<rect x="138" y="30" width="34" height="14" rx="6" fill="#3a342b" stroke="#6b5f4a"/><rect x="268" y="30" width="34" height="14" rx="6" fill="#3a342b" stroke="#6b5f4a"/>
<circle cx="160" cy="98" r="15" fill="#3a342b" stroke="#f3ead6" stroke-opacity=".6"/><circle cx="252" cy="132" r="15" fill="#3a342b" stroke="#f3ead6" stroke-opacity=".6"/>
<path d="M182 124h10v-10h8v10h10v8h-10v10h-8v-10h-10z" fill="#3a342b" stroke="#6b5f4a"/>
<circle cx="286" cy="98" r="7" fill="#3a342b" stroke="#6b5f4a"/><circle cx="300" cy="84" r="7" fill="#3a342b" stroke="#6b5f4a"/><circle cx="314" cy="98" r="7" fill="#3a342b" stroke="#6b5f4a"/><circle cx="300" cy="112" r="7" fill="#3a342b" stroke="#6b5f4a"/>
${T(286, 102, 'X')}${T(300, 88, 'Y')}${T(314, 102, 'B')}${T(300, 116, 'A')}
<rect x="206" y="80" width="10" height="7" rx="2" fill="#6b5f4a"/><rect x="226" y="80" width="10" height="7" rx="2" fill="#6b5f4a"/>
${L(155, 30, 90, 14)}${T(84, 18, 'LT  brake / back', 'end')}${L(285, 30, 350, 14)}${T(356, 18, 'RT  go', 'start')}
${L(140, 50, 90, 40)}${T(84, 44, 'LB  swap toy', 'end')}${L(300, 50, 350, 40)}${T(356, 44, 'RB  map', 'start')}
${L(146, 98, 90, 74)}${T(84, 78, 'left stick  steer', 'end')}
${L(196, 140, 90, 200)}${T(84, 204, 'D-pad  map · inventory', 'end')}
${L(252, 148, 252, 204)}${T(258, 208, 'right stick  look round', 'start')}
${L(211, 80, 211, 12)}${T(218, 12, 'view  notebook', 'start')}
${L(321, 98, 360, 86)}${T(364, 90, 'B  camera', 'start')}${L(307, 84, 360, 66)}${T(364, 70, 'Y  lights', 'start')}
${L(279, 98, 268, 172)}${T(300, 188, 'X  look closer', 'start')}${L(307, 112, 360, 116)}${T(364, 120, 'A  jump', 'start')}
${T(364, 140, 'menu  pause', 'start')}
</svg>`;
}

export function controlsCard(kind, o = {}) {
  css();
  const root = el('div', 'cc'); root.dataset.kind = kind;
  const grid = el('div', 'grid');
  if (kind === 'pad') {
    const p = el('div', 'it wide'); p.style.gridColumn = '1 / -1'; p.innerHTML = padPicture(); grid.append(p);
    grid.append(item(`<span class="pill">B</span>`, 'Camera', CAMS), item(`<span class="pill">A</span>`, 'Jump', 'hold it in the air to trick'), item(`<span class="pill">X</span>`, 'Look closer', 'by a work'));
  } else if (kind === 'touch') {
    grid.append(
      item(STICK, 'Drive', o.autogo ? 'left thumb: hold to go, slide to steer' : 'left thumb: push to go, lean to steer'),
      item(DRAG, 'Look round', 'drag on the right side'),
      item(`<span class="pill">JUMP</span>`, 'Jump', 'hold it in the air to trick'),
      item(`<span class="pill">LOOK</span>`, 'Look closer', 'by a work'),
      item(`<span class="pill">CAM</span>`, 'Camera', CAMS),
      item(`<span class="pill">SWAP</span>`, 'Swap toy'),
      item(`<span class="pill">LIGHTS</span>`, 'Lights'),
      item(`<svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="15" fill="none" stroke="#f3ead6" stroke-width="2"/><path d="M17 8l4 10h-8z" fill="#f3ead6"/></svg>`, 'Map', 'tap the round map'),
      item(`<span class="pill">II</span>`, 'Pause'),
      item(BAG, 'Inventory'),
    );
  } else {
    grid.append(
      item(`<div class="caps"><div class="row">${k('W')}</div><div class="row">${k('A')}${k('S')}${k('D')}</div></div>`, 'Drive', 'or the arrow keys'),
      item(k('Space', 'sp'), 'Jump', 'hold it in the air to trick'),
      item(MOUSE, 'Look round', 'drag with the mouse'),
      item(k('E'), 'Look closer', 'by a work'),
      item(k('C'), 'Camera', CAMS),
      item(k('V'), 'Swap toy'),
      item(`<div class="row">${k('M')}${k('Tab')}</div>`, 'Map'),
      item(k('N'), 'Notebook'),
      item(k('I'), 'Inventory'),
      item(`<div class="row">${k('L')}${k('Esc')}</div>`, 'Lights · Pause'),
    );
    grid.append(item(`<div class="row">${k('↑')}${k('↓')}</div>`, 'Drone', 'climb and sink · ← → slide', true));
  }
  root.append(grid);
  if (o.foot) root.append(el('div', 'foot', o.foot));
  return root;
}
