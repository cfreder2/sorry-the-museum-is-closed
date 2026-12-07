// What can be knocked about in the public back rooms: the restaurant, the terrace and the canteens, the foyers, the stage and
// the room behind it (src/knockables.js says how a table like this one is read). The owner, 2026-12-08: "basically across the
// board, we want you to be able to knock stuff around!"
//
// A café table is heavy on its cast foot: it is shoved, it never goes over, and a car still goes under its top; its chairs are
// src/loose.js's, as they always were, and what is on it (a cup; a laid table's glass and plates) rides it and comes off. A
// plant in a pot goes over. A row of stanchions is three posts that go over and the velvet ropes between them, hooked on: pull
// two posts further apart than the rope's slack and it comes off its hook and drops (src/carts.js links). On the stage: the
// lectern, the mic stands and the music stands, each on its own.
//
// Never here: the base's mess hall (it is secret, and is never asked), a vending machine, a card spinner, the Lost & Found box,
// the terrace party and the Director's note (src/terrace.js, src/welcome.js: not furniture), the Balcony Café in a gallery's
// number, and anything in the two rooms of the Chagall windows (a gallery in all but its recipe).

const NOT_A_GALLERY = room => !/gallery/i.test(String(room.gallery || ''));

export const PUBLIC = {
  homes: true,      // (where each stands to begin with is kept clear of what is set down after: src/knockables.js knockOf)
  recipes: new Set(['restaurant', 'terrace', 'canteen', 'messRoom', 'foyer', 'memberServices', 'staffEntrance', 'stage', 'backstage', 'chairStore']),
  items: {
    cafeTable: 'cafetable',
    plant: (o, room, recipe) => (recipe === 'foyer' || recipe === 'restaurant' || recipe === 'memberServices') && NOT_A_GALLERY(room) ? 'plant' : null,      // (the canteen's, the mess room's and the staff entrance's are src/knock/office.js's)
    stanchions: (o, room) => (NOT_A_GALLERY(room) ? 'stanchion' : null),
    lectern: 'lectern', micStand: 'micstand', musicStands: 'musicstand',      // (the flight cases and the cable drums back there: src/knock/teaching.js)
  },
  // the kinds of body these become (src/carts.js KIND; m: how heavy, the toy being 1)
  kinds: {
    cafetable: { m: 2.6, wheels: null, side: 3.2, push: 1.3, heavy: true, nudge: true, creep: 0.25, compound: true, snd: 'cart' },
    stanchion: { m: 1.1, wheels: null, side: 4.5, tip: true, hcK: 0.3, lever: 0.8, snd: 'bin' },
    lectern: { m: 3, wheels: null, side: 3.5, push: 0.9, tip: true, hcK: 0.45, lever: 0.35, snd: 'wood' },
    micstand: { m: 0.8, wheels: null, side: 4, tip: true, hcK: 0.2, lever: 1.0, snd: 'bin' },
    musicstand: { m: 0.5, wheels: null, side: 4, tip: true, hcK: 0.3, lever: 1.2, snd: 'bin' },
    cup: { m: 0.25, wheels: null, side: 3.0, rider: true, tip: true, hcK: 0.45, lever: 1.2, snd: 'mug' },
    glass: { m: 0.2, wheels: null, side: 3.0, rider: true, tip: true, hcK: 0.4, lever: 1.4, snd: 'mug' },
    plate: { m: 0.3, wheels: null, side: 3.2, rider: true, snd: 'mug' },
  },
};
