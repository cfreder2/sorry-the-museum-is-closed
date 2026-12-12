// The Grand Staircase (Gallery 200), as built: where its arcade stands, and what of it is solid. src/grandstair.js draws it.
//
// The owner, 2026-12-12, with four photographs of the real one: "The entrance is all wrong. This grand staircase needs to be
// as iconic as it is in the actual museum." What they show, and what is built here:
//   * from the foot, a single flight up to a landing; from the landing two flights turn back, one each side, to the floor
//     above (the plan already had these: layout.js G200-up, -north, -south, the landing and the galleries round the well);
//   * across the head of the two return flights, over the balcony between them, an arcade of three round arches on pairs of
//     polished pink marble columns with white Corinthian capitals, an entablature block over each pair; the flights come up
//     under the outer arches;
//   * behind it a loggia: a coffered barrel vault over each bay, a globe lamp hanging in each on a chain, and in the back
//     wall a moulded lunette over a glazed screen;
//   * on the balcony a stone balustrade of turned balusters, the marble figure on a pedestal in the middle bay;
//   * the flights and the other galleries railed in grey iron with a rosette now and then, a polished wooden handrail,
//     on a stone string, with stone newels; the return flights float, with a smooth stone soffit under each;
//   * under the balcony, on the ground floor, a stone beam on two square piers framing the foot of the stair;
//   * pale limestone walls, and over the well a skylight on white steel trusses, deep blue at night.

export const GRAND = 'G200';

export function grandPlan(plan) {
  const G = plan.byId[GRAND]; if (!G) return null;
  const deck = id => plan.decks.find(d => d.id === id), ramp = id => plan.ramps.find(q => q.id === id);
  const W = deck('G200-west'), N = deck('G200-north-side'), S = deck('G200-south-side');
  const up = ramp('G200-up'), rn = ramp('G200-north'), rs = ramp('G200-south');
  if (!W || !N || !S || !up || !rn || !rs) return null;
  const D = W.y, ceil = G.y + G.h;
  // The arcade: its face 0.55 m back from the balcony's edge, a pier of two columns at each end and two between, a third
  // of the way along each; the arches between the piers' entablature blocks.
  const AX = W.x1 - 0.55, zA = N.z1 - 0.3, zD = S.z0 + 0.3, PW = 1.5, PD = 0.8;
  const piers = [0, 1, 2, 3].map(i => ({ x: AX, z: zA + (zD - zA) * i / 3 }));
  const PED = 0.32, YI = D + 3.36, YS = YI + 0.6;       // the pedestal under each pair; the top of the capitals; where the arches spring
  const bays = [0, 1, 2].map(i => { const a = piers[i].z + PW / 2, b = piers[i + 1].z - PW / 2; return { a, b, c: (a + b) / 2, r: (b - a) / 2 }; });
  const A = { G, D, ceil, AX, depth: 0.9, piers, PW, PD, PED, YI, YS, bays, back: G.x0, deck: W, up, flights: [rn, rs] };
  // Under the balcony's edge on the ground floor: a beam on two square piers either side of the foot of the stair.
  const BY0 = W.y - W.thick - 0.55, bz = [up.z0 - 0.45, up.z1 + 0.45];
  A.under = { x0: W.x1 - 0.5, x1: W.x1 + 0.03, y0: BY0, y1: W.y - W.thick, piers: bz.map(z => ({ x0: W.x1 - 0.5, x1: W.x1 + 0.2, z0: z - 0.35, z1: z + 0.35 })) };
  // The skylight: over the well, from the arcade to the east wall, but for the pane somebody left propped open.
  const sk = (plan.skylights || []).find(k => k.room === GRAND);
  A.sky = { x0: AX + A.depth / 2, x1: G.x1, z0: G.z0, z1: G.z1, y: ceil - 0.08, hole: sk ? { x0: sk.x0, x1: sk.x1, z0: sk.z0, z1: sk.z1 } : null };
  A.trusses = [0.25, 0.55, 0.85].map(t => A.sky.x0 + (A.sky.x1 - A.sky.x0) * t).map(x => sk && x > sk.x0 - 0.4 && x < sk.x1 + 0.4 ? sk.x1 + 0.6 : x);

  // What is solid: each pier (its pedestal and columns, up to the entablature), the beam's two piers below, and the wall over
  // the arches (as boxes: over each pier from the capitals up, and over the whole arcade from the crowns up).
  const O = plan.obstacles, h = A.depth / 2;
  for (const p of piers) O.push({ x0: p.x - PD / 2, x1: p.x + PD / 2, z0: p.z - PW / 2, z1: p.z + PW / 2, y0: D, y1: ceil, grand: 'pier' });
  const top = YS + Math.max(...bays.map(b => b.r));
  O.push({ x0: AX - h, x1: AX + h, z0: G.z0, z1: G.z1, y0: top, y1: ceil, grand: 'screen' });
  for (const [a, b] of [[G.z0, piers[0].z - PW / 2], [piers[3].z + PW / 2, G.z1]]) if (b - a > 0.05) O.push({ x0: AX - h, x1: AX + h, z0: a, z1: b, y0: YI, y1: ceil, grand: 'screen' });
  for (const q of A.under.piers) O.push({ ...q, y0: G.y, y1: A.under.y0, grand: 'pier' });
  return A;
}
