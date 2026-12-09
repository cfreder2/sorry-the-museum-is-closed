// Attributed to Ghasi (active about 1820-36), Maharana Bhim Singh in Procession (about 1820), Mewar, Udaipur, Gallery 142.
// The word: rain.
//
// Opaque watercolour and gold on paper, a page a little more than half a metre high. Across a flat green ground the
// Maharana rides from left to right on a white horse caparisoned in gold, a gold halo round his head, the reins in one
// hand and the mouthpiece of a hookah in the other; a red parasol on a long pole is held over him from the left; men
// in white jamas and orange turbans walk round him carrying fly-whisks, maces, standards, a falcon on the glove, and
// the black disc with a gold sun at its middle that the museum calls the emblem of the Sisodia clan; a cheetah in a
// striped red cloth walks on a lead at the bottom. The museum calls it a dazzling procession that "projects an image of
// power combined with pleasure and comfort", and says (it is the second half of its note) that he was in fact a weak
// ruler, who had to sign a treaty accepting British protection in 1818.
//
// What only this page has, of everything that is alive in this museum, is its sky. The top fifth of the page is a band
// of heaped clouds, deep indigo laid on thick, each heap's edge a chain of little round scallops picked out in a hair-line
// of gold, a curl inside it drawn with the same gold line turning in on itself; pale blue and white streaked between
// them. Under them his green ground runs to the horizon set with small clumps, pink rounded lobes splayed on the ground
// under a crinkled heap of gold leaf, and along the horizon tufts of long pointed leaves. Heavy dark clouds over a green
// ground: the sky of the rains, which the painters of Rajasthan painted again and again. In the picture the procession
// goes on under it, dry. The show is what that sky is about to do.
//
// Look, and his clouds come out over the top of the frame one after another, each starting small at the top rail and
// swelling as it rolls out into the room: six heaps, flat, cut from his greyed indigo with his gold scallops and curls.
// They settle in two banks, one each side of the picture and outside it, from beside its top corners down to below its
// foot, so the page has its sky round it in the room as it has on the paper, and stays whole and clear in the middle. A far roll of thunder rises and dies. Then the
// rain, drawn as his school draws rain, fine straight silver lines all at one slant (the way the procession goes): from
// the clouds, first the upper right, then the others, a curtain on each side of the picture and none over it (the cloud
// at its upper left corner holds its rain); each line leaves a small ring where it lands, and the floor under them
// darkens with wet. Where it falls, his garden comes up out of the floor: the tufts of long leaves first, shooting up and
// shivering in the rain, then the clumps, pink lobes and gold, painted in as they come. The rain eases; the clouds lift a
// little and the light comes back into them, and the gold catches it, the gold on the clumps and the gold round every
// cloud, a slow band of light going across. While you keep looking it drizzles, and the clouds drift and breathe. When
// you stop, the rain stops, the clouds go back up and in over the top of the frame, the garden sinks into the floor and
// the wet dries.
//
// Who is in it, and whose it is. Everyone in the picture is a real man of the Mewar court, painted by a painter of that
// court; the ruler wears a halo, the mark of a king in this painting, and the standards and the sun disc are the state's
// and the clan's (the sun disc is also the clan's descent from the sun). None of them is moved, built or copied: the show
// is the sky over them, and it ends by going back up over their heads, so the eye goes back to the procession. Nothing
// is put here to say where the picture is from: no music, no instrument, no costume, no animal that is not on the page;
// the sounds are the rain's and a far thunder. The cheetah and the falcon stay on their lead and their glove (two
// animals held by men; one of them a hunting animal on a lead: to let either loose and have it herded home would be to
// act out its catching, the same judgement the monkey's portrait in this room made). The gods in this room are well away
// from all of it, and the little cloud that gets out keeps its distance from them.
//
// What gets out: the smallest cloud, the one that comes out last and rains last (src/escape/raincloud.js): weather, with
// nobody's leave needed. While it is out the sky has five clouds, and its rain and the garden under it do not come.
//
// How it is made: three draw calls. The clouds and the garden are flat cards cut from one sheet, painted once by the 2D
// canvas (src/life/ghasi.js; the clouds turned full to the eye, the plants standing and turned to it about the upright,
// so nothing is ever seen edge on); they come and go in flecks of paint. The rain is one instanced quad per drop, every
// drop placed in the shader from where the clouds are and how hard each is raining. The floor under them (their faint
// shade, and the wet, with a broken edge) is one flat mesh with one shader. The sheet is painted a cloud at a time
// between frames (L.slices). Nothing is solid; nothing climbs the wall; nothing is over the picture or within 0.6 m of
// its face below its top rail but the clouds coming out over the rail (above it); the clouds keep within 1.1 m left and
// right of the picture's middle, 0.7 to 1.0 m out, 1.2 to 2.25 m up; the rain and the garden land 0.5 to 1.1 m out. The
// look camera stands well back (5.2 m, a long lens), so the page is about a ninth of the view's width with its sky round it
// and its garden under it, and the Karttikeya's case is outside its view. The nearest thing in the room, the Karttikeya on
// its plinth by the south wall, is more than 1.5 m from any of it.
// With "Reduce motion and flashing" on the thunder is fainter, the gold's band of light comes up slower and dimmer and
// travels at half speed, and the tufts barely shiver; at any setting nothing flashes.
//
// What it does not do: it moves no person, animal, standard or emblem of the procession, and plays no music, because those
// are the court's and the clan's and not ours to move or to sound.
import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp } from '../paintlife.js';
import { LOWMEM } from '../budget.js';
import { paintSheet, keepSheet, Cards, rainMesh, rect } from './ghasi.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const sm = ease.smooth;
// The bank: where each cloud comes to rest (u along the wall from the picture's middle, out from it, its middle's
// height above the floor, its width), which of his clouds it is, which way it goes round the picture, when it comes out
// (s) and when it begins to rain (s). Cloud 5, the little one with the mauve in it, is the one that gets out.
const BANK = [
  { u: -0.82, out: 0.72, h: 1.42, w: 0.54, cell: 'cloud0', side: -1, at: 0.5, rain: 3.25 },
  { u: -0.66, out: 0.92, h: 1.76, w: 0.5, cell: 'cloud3', side: -1, at: 0.25, rain: 3.5 },
  { u: -0.5, out: 0.8, h: 2.0, w: 0.48, cell: 'cloud2', side: -1, at: 0.0, rain: 0 },
  { u: 0.68, out: 0.94, h: 1.74, w: 0.5, cell: 'cloud1', side: 1, at: 0.38, rain: 2.95 },
  { u: 0.84, out: 0.7, h: 1.4, w: 0.54, cell: 'cloud4', side: 1, at: 0.75, rain: 3.35 },
  { u: 0.56, out: 0.76, h: 2.0, w: 0.42, cell: 'cloud5', side: 1, at: 1.0, rain: 3.7 },
];
const LOOSE = 5;                         // (the cloud that gets out)
const WIND = [-0.15, 0.02];               // (the rain's slant: metres along the wall and out, for each metre it falls; it falls the way the procession goes)
const FLY = 1.6;                         // seconds from the top rail to its place
const NC = BANK.length, NCLUMP = 10, NTUFT = 14, NP = NCLUMP + NTUFT;
const DROPS = LOWMEM ? 120 : 220;
const ASPECT = 0.75;                     // (a cloud's card: its height for its width)
let TOLD = false;

const bez = (a, b, c, d, s, o) => { const q = 1 - s; return o.set(q * q * q * a.x + 3 * q * q * s * b.x + 3 * q * s * s * c.x + s * s * s * d.x, q * q * q * a.y + 3 * q * q * s * b.y + 3 * q * s * s * c.y + s * s * s * d.y, q * q * q * a.z + 3 * q * q * s * b.z + 3 * q * s * s * c.z + s * s * s * d.z); };
const bump = (t, a, b, c) => (t < a || t > c ? 0 : t < b ? sm((t - a) / (b - a)) : 1 - sm((t - b) / (c - b)));

lifeFor(49195, {
  title: /^Maharana Bhim Singh in Procession/,
  word: 'rain',
  stage: { out: 1.9, half: 1.6, cam: { dist: 5.2, side: 0.0, height: 1.2, fov: 31, lookU: 0.0, lookOut: 0.9, lookH: 1.19 } },
  wake: 2.2, ret: 2.2,

  build(L) {
    this.done = false; this.ready = false;
    const job = this.job = L.slices(this.make(L), () => this.finished(L));
    this.finish = () => job.finish();
  },
  finished(L) {
    this.done = true; this.ready = true;
    const G = L.k && L.k.G, r = G && G.renderer;
    if (r && G.camera && L.group) {
      const was = L.group.visible; L.group.visible = true;
      const p = G.warm ? G.warm(L.group) : r.compileAsync ? r.compileAsync(L.group, G.camera, G.scene) : null;
      if (p && p.then) { this.ready = false; const ok = () => { this.ready = true; }; p.then(ok, ok); setTimeout(ok, 2500); }
      L.group.visible = was;
    }
    this.hideAll();
  },
  live() { return this.done === true && this.ready !== false; },

  *make(L) {
    // ---- the sheet, a cloud at a time
    const it = paintSheet(LOWMEM); let r;
    while (!(r = it.next()).done) yield;
    const tex = keepSheet(r.value);
    yield;
    // ---- where everything is
    const crown = L.crown - L.cy;
    this.cl = BANK.map((b, i) => {
      // out over the top rail, up and out into the room, and round: a cloud that comes to rest beside the picture goes
      // down outside it (never across the picture's face), one over it stays up
      const us = [-0.15, -0.08, 0.0, 0.08, 0.15, 0.11][i], over = Math.abs(b.u) < 0.45 && b.h > 1.9;
      const wide = over ? b.u + b.side * 0.25 : b.side * Math.max(0.78, Math.abs(b.u));
      return {
        b, S: L.at(us, crown + 0.06, 0.04, V3()), C1: L.at(us + b.side * 0.3, crown + 0.3, 0.3, V3()),
        C2: L.at(wide, Math.max(b.h, 2.05) + 0.12 - (L.cy - L.y), b.out * 0.8, V3()), F: L.at(b.u, b.h - (L.cy - L.y), b.out, V3()),
        pos: V3(), from: V3(), sc: 0, there: 0, rain: 0, wet: 0, shade: 0, ph: i * 1.7,
      };
    });
    // the garden: under each cloud's rain, clumps and tufts, each with its cloud and a delay (the nearer the middle of
    // the rain, the sooner)
    const R = L.rand;
    this.pl = [];
    const wetC = BANK.map((b, i) => i).filter(i => BANK[i].rain > 0);
    const place = (kind, n) => {
      for (let j = 0; j < n; j++) {
        const c = wetC[j % wetC.length], b = BANK[c];
        // (under its rain: whose foot leans back against the slant, to the left of the cloud, more the higher it is)
        const du = (R() - 0.5) * b.w * 0.55, dout = (R() - 0.5) * b.w * 0.28 + (kind === 'tuft' ? -0.03 : 0.03);
        const p = L.floor(b.u + du - WIND[0] * b.h * 0.85, b.out + dout - WIND[1] * b.h * 0.85, V3());
        const size = kind === 'tuft' ? 0.17 + 0.08 * R() : 0.2 + 0.07 * R();
        this.pl.push({ kind, c, p, size, cell: kind === 'tuft' ? 'tuft' + (j % 4) : 'clump' + (j % 4), delay: Math.abs(du) * 1.6 + 0.25 * R(), ph: R() * 6.28, lean: (R() - 0.5) * 0.12 });
      }
    };
    place('tuft', NTUFT); place('clump', NCLUMP);
    // (the clumps a little in front of the tufts, as the page has them)
    yield;
    // ---- the cards: the clouds, then the garden
    const C = this.cards = new Cards(NC + NP, tex);
    BANK.forEach((b, i) => C.set(i, [0, -9, 0, 0], rect(b.cell), [b.w, b.w * ASPECT, 0, 0], [0, 0, 1, 0.04 * i]));
    this.pl.forEach((p, j) => {
      const tall = p.kind === 'tuft' ? 1.0 : 0.75;
      C.set(NC + j, [p.p.x, L.y, p.p.z, 0], rect(p.cell), [p.size, p.size * tall, 1, 0.5], [0, 0, 1, p.kind === 'clump' ? 0.03 : 0]);
    });
    C.flush(true);
    C.mesh.renderOrder = 6;
    L.add(C.mesh);
    yield;
    // ---- the rain
    const rain = this.rain = rainMesh(DROPS, NC, 49195);
    const ru = this.ru = rain.material.userData.u;
    ru.uFloor.value = L.y; ru.uAlong.value.set(L.tx, 0, L.tz); ru.uOut.value.set(L.nx, 0, L.nz); ru.uWind.value.set(WIND[0], WIND[1]);
    rain.renderOrder = 7; L.add(rain);
    yield;
    // ---- the floor under the bank: the clouds' shade, and the wet with a broken edge
    {
      const g = new THREE.PlaneGeometry(3.6, 2.0); g.rotateX(-Math.PI / 2);
      const u = this.fu = { uC: { value: Array.from({ length: NC }, () => new THREE.Vector4()) }, uW: { value: Array.from({ length: NC }, () => new THREE.Vector4()) } };
      const m = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      m.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, u);
        sh.fragmentShader = sh.fragmentShader
          .replace('#include <common>', `#include <common>\nuniform vec4 uC[${NC}]; uniform vec4 uW[${NC}];
float gn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  float a = fract(sin(dot(i, vec2(12.9898, 78.233))) * 43758.5453), b = fract(sin(dot(i + vec2(1.0, 0.0), vec2(12.9898, 78.233))) * 43758.5453);
  float c = fract(sin(dot(i + vec2(0.0, 1.0), vec2(12.9898, 78.233))) * 43758.5453), d = fract(sin(dot(i + vec2(1.0, 1.0), vec2(12.9898, 78.233))) * 43758.5453);
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y); }`)
          .replace('#include <color_fragment>', /* glsl */`
  vec2 wq = lifeP.xz; float shade = 0.0, wet = 0.0;
  float nz = gn(wq * 7.0) * 0.6 + gn(wq * 19.0) * 0.4;
  for (int i = 0; i < ${NC}; i++) {
    vec4 C = uC[i]; vec4 W = uW[i]; if (C.w <= 0.0 && W.x <= 0.0) continue;
    vec2 d = wq - C.xy; float r = C.z;
    shade = max(shade, C.w * exp(-dot(d, d) / (r * r * 0.22)));
    // the wet: an uneven patch under its rain, its edge broken by the noise, spreading as it rains
    vec2 e = wq - W.yz; float k = length(e / vec2(r * 0.5 + 0.05, r * 0.5 + 0.05)) + (nz - 0.5) * 0.55;
    wet = max(wet, W.x * (1.0 - smoothstep(0.55, 0.95, k / max(0.2, W.w))));
  }
  vec3 wc = vec3(0.03, 0.05, 0.05);
  float a = clamp(shade * 0.55 + wet * 0.45, 0.0, 0.6);
  if (a < 0.004) discard;
  diffuseColor = vec4(wc, a);`);
      };
      m.customProgramCacheKey = () => 'ghasi-floor';
      const mesh = this.floorM = new THREE.Mesh(g, m);
      L.floor(0, 1.15, mesh.position); mesh.position.y += 0.013; mesh.rotation.y = L.yawOut; mesh.renderOrder = 5;
      L.add(mesh);
    }
    // ---- sound: the rain, and a far thunder
    const v = L.voice();
    this.hiss = v.loop({ lp: 5200, hp: 1300 });
    this.roll = v.loop({ lp: 150 });
    this.wind = v.loop({ lp: 520, hp: 120 });
    this.v0 = V3(); this.v1 = V3();
  },

  hideAll() {
    if (this.done !== true) return;
    const C = this.cards;
    for (let i = 0; i < NC + NP; i++) C.dyn(i, 0, 0, 1, 0), C.put(i, 0, -9, 0, 0);
    C.flush();
    for (let i = 0; i < NC; i++) { this.ru.uCB.value[i].x = 0; this.fu.uC.value[i].w = 0; this.fu.uW.value[i].x = 0; }
    this.ru.uK.value = 0;
    if (this.hiss) { this.hiss.set(0); this.roll.set(0); this.wind.set(0); }
  },
  start(L) {
    this.hideAll(); this.ticked = new Set();
    if (this.cl) for (const c of this.cl) c.from.copy(c.S);
    // (no caption over the show: it is seen. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
  },
  back(L) {
    // where each cloud is now, to take it home from there
    if (!this.cl) return;
    for (const c of this.cl) { c.from.copy(c.pos); c.sc0 = c.sc; c.there0 = c.there; c.rain0 = c.rain; c.wet0 = c.wet; c.light0 = c.light == null ? 1 : c.light; c.roll0 = c.roll || 0; }
    if (this.pl) for (const p of this.pl) { p.g0 = p.g || 0; }
    this.glint0 = this.glint || 0;
  },
  end(L) { this.hideAll(); },
  reset(L) { if (this.done === false && L && L.quiet) this.finish(); this.hideAll(); TOLD = false; },

  update(L, dt) {
    if (!this.live()) return;
    const C = this.cards, ru = this.ru, fu = this.fu, t = L.t, ret = L.phase === 'return' ? L.ret : 0, calm = L.calm;
    // (its little cloud is out, src/escape/raincloud.js: it is not in the bank, nor its rain, nor the garden under it; eased,
    // so that it comes and goes in flecks if it is let out or brought home while the show is on)
    const away = this.awayAt != null && performance.now() - this.awayAt < 400;
    this.awayK = (this.awayK || 0) + ((away ? 1 : 0) - (this.awayK || 0)) * Math.min(1, dt * 2 + (L.quiet ? 1 : 0));
    const keep = 1 - this.awayK;
    ru.uT.value = t + (L.phase === 'return' ? L.r : 0); ru.uK.value = 1;
    C.m.userData.u.uT.value = (t + (L.phase === 'return' ? L.r : 0)) * (calm ? 0.5 : 1);
    const lift = sm(ramp(t, 6.3, 7.8));
    let rainSum = 0;
    // ---- the clouds
    for (let i = 0; i < NC; i++) {
      const c = this.cl[i], b = c.b, mine = i === LOOSE ? keep : 1;
      let sc, there, rain, wet, light;
      if (L.phase !== 'return') {
        const e = ramp(t, b.at, b.at + FLY), s = ease.inOut(e);
        bez(c.S, c.C1, c.C2, c.F, s, c.pos);
        // settled: it drifts a little and breathes, and after the rain it lifts
        const k = sm(ramp(e, 0.8, 1)), tt = t + c.ph;
        c.pos.x += k * (L.tx * 0.03 * Math.sin(tt * 0.37) + L.nx * 0.015 * Math.sin(tt * 0.29));
        c.pos.z += k * (L.tz * 0.03 * Math.sin(tt * 0.37) + L.nz * 0.015 * Math.sin(tt * 0.29));
        c.pos.y += k * (0.012 * Math.sin(tt * 0.53) + 0.03 * lift);
        sc = (0.14 + 0.86 * ease.out(ramp(e, 0, 0.7))) * (1 + 0.012 * k * Math.sin(tt * 0.8));
        there = ramp(e, 0, 0.22);
        // its rain: comes on, eases after the burst, then a drizzle that comes and goes
        const on = b.rain > 0 ? sm(ramp(t, b.rain, b.rain + 0.55)) : 0, ebb = sm(ramp(t, 6.0, 7.3));
        rain = on * lerp(1, 0.3 + 0.12 * Math.sin(t * 0.7 + i * 1.3), ebb);
        wet = b.rain > 0 ? sm(ramp(t, b.rain + 0.15, b.rain + 2.4)) : 0;
        light = lerp(1, 0.92, on * (1 - ebb)) + 0.08 * lift;
        c.roll = (1 - ease.out(e)) * 0.55 * -b.side + k * 0.025 * Math.sin(tt * 0.41);
      } else {
        // home: back up and round and in over the top rail, the way it came
        const q = clamp01(ret * 1.08 - (NC - 1 - i) * 0.015), s = ease.inOut(q);
        const back = 1 - s;
        // (from where it was, along its own way out, run backwards)
        bez(c.S, c.C1, c.C2, c.from, back, c.pos);
        sc = (c.sc0 || 1) * (0.14 + 0.86 * ease.out(ramp(back, 0, 0.7)));
        there = (c.there0 || 0) * ramp(back, 0, 0.22);
        rain = (c.rain0 || 0) * (1 - sm(ramp(ret, 0, 0.18)));
        wet = (c.wet0 || 0) * (1 - sm(ramp(ret, 0.1, 1)));
        // (its light and its tilt carried on from where they were, easing home: nothing jumps as the look ends)
        light = lerp(1, c.light0 == null ? 1 : c.light0, back);
        c.roll = (1 - ease.out(back)) * 0.55 * -b.side + (c.roll0 || 0) * back;
      }
      there *= mine; rain *= mine; wet *= mine;
      c.sc = sc; c.there = there; c.rain = rain; c.wet = wet; c.light = light;
      rainSum += rain;
      const w = b.w * sc;
      C.put(i, c.pos.x, c.pos.y, c.pos.z, sc);
      C.dyn(i, c.roll, there, light, 0.04 * i);
      // its rain falls from its underside (a little above it: the heap's underside is high in its card)
      ru.uCA.value[i].set(c.pos.x, c.pos.y - b.w * ASPECT * 0.27 * sc, c.pos.z, w);
      ru.uCB.value[i].x = rain;
      // its shade on the floor, and the wet under its rain (whose foot leans back from the slant)
      fu.uC.value[i].set(c.pos.x, c.pos.z, w * 1.3, there * sm(ramp(sc, 0.6, 1)) * 0.28);
      const fall = c.pos.y - L.y;
      fu.uW.value[i].set(wet, c.pos.x - (L.tx * WIND[0] + L.nx * WIND[1]) * fall * 0.85, c.pos.z - (L.tz * WIND[0] + L.nz * WIND[1]) * fall * 0.85, 0.35 + 0.65 * wet);
    }
    // ---- the garden
    for (let j = 0; j < NP; j++) {
      const p = this.pl[j], c = this.cl[p.c], b = c.b, i = NC + j;
      let g;
      if (L.phase !== 'return') {
        const t0 = b.rain + (p.kind === 'tuft' ? 0.35 : 0.85) + p.delay;
        g = p.kind === 'tuft' ? ease.outBack(ramp(t, t0, t0 + 0.9)) : sm(ramp(t, t0, t0 + 1.0));
        p.g = g;
      } else g = (p.g0 || 0) * (1 - sm(ramp(ret, 0.05, 0.75)));
      if (p.c === LOOSE) g *= keep;
      const shiver = p.kind === 'tuft' ? (calm ? 0.25 : 1) * (0.05 * c.rain + 0.012) * Math.sin(t * (calm ? 3.5 : 7) + p.ph) : 0;
      if (p.kind === 'tuft') { C.put(i, p.p.x, L.y, p.p.z, Math.max(0, g)); C.dyn(i, p.lean + shiver, Math.min(1, g * 3), 0.9, 0); }
      else { C.put(i, p.p.x, L.y - 0.012 * (1 - g), p.p.z, 0.85 + 0.15 * g); C.dyn(i, 0, g, 0.86, 0.03); }
    }
    C.flush();
    // ---- the gold catches the light, after the rain
    const glint = L.phase === 'return' ? (this.glint0 || 0) * (1 - sm(ramp(ret, 0, 0.5))) : sm(ramp(t, 6.1, calm ? 8.2 : 7.5)) * (calm ? 0.6 : 1);
    this.glint = glint; C.m.userData.u.uGlint.value = glint;
    // ---- sound
    if (!L.quiet) {
      const cam = L.k.G.camera.position, near = clamp01(1 - Math.hypot(cam.x - L.cx, cam.z - L.cz) / 11);
      const rain = rainSum / NC;
      this.hiss.set(0.07 * rain * near);
      const th = L.phase === 'return' ? 0 : bump(t, 2.35, 3.0, 5.2) + 0.5 * bump(t, 7.4, 8.1, 10.0);
      this.roll.set((calm ? 0.05 : 0.11) * th * near, 0.4);
      this.wind.set(L.phase === 'return' ? 0.02 * near * (1 - ret) : 0.035 * bump(t, 0.0, 0.8, 3.0) * near);
      // the first drops, one by one, before the rain comes on properly
      for (let i = 0; i < NC; i++) {
        const b = BANK[i]; if (b.rain <= 0 || this.ticked.has(i) || t < b.rain || L.phase === 'return' || (i === LOOSE && keep < 0.5)) continue;
        this.ticked.add(i); const v = L.voice();
        for (let n = 0; n < 4; n++) v.note(1900 + 900 * Math.random(), 0.05, { at: n * (0.09 + 0.08 * Math.random()), vol: 0.012 * near, type: 'sine', to: 900 });
      }
    } else { this.hiss.set(0); this.roll.set(0); this.wind.set(0); }
  },
});
