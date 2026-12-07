// The quiet rooms: nothing roams into them (src/escapes.js), and nothing in them can be knocked about (src/knockables.js).
// Sacred, devotional, memorial, private. No three.js here: src/furnish.js reads it, and it runs headless too.
//
// Rooms nothing roams into (docs/ESCAPES.md's "nothing" rows): 202 Jean Gros, 209 Claude's Delphi, 211 El Greco and Sánchez
// Cotán, 218 Reynolds and David, 223 Moreau and Beata Beatrix, 247 Mahana no atua. (222 and 241 were quiet rooms for one
// picture each; the owner, 2026-12-08, made those two pictures quiet works instead, so Daubigny's cock and van Gogh's chair
// can get out in their own rooms: Courbet's Mère Grégoire and Gauguin's Arlésiennes keep their 4.5 m.)
export const QUIET = new Set(['G202', 'G209', 'G211', 'G218', 'G223', 'G247',
  'G101A', 'G140',      // (the two rooms of Buddhist sculpture and painting that open off Gallery 130, where Shen Kai's goose gets out: escape/goose.js)
  'G101',               // (and 101, which opens off Bonheur's study in 124A: the Buddha, the bodhisattvas and the mandala hang there, devotional works though none of them is alive, and no loose horse walks in among them: escape/sketchhorse.js)
  'G102', 'G103', 'G104',      // (the three small rooms off Gallery 105, where the Joyous Banquet's stag gets out: the Bodhisattva Seishi, the Kasuga Deer Mandala, Daruma, each alone in its room: escape/stag.js)
  'F1-regenstein']);    // (and Regenstein Hall, a door off Gallery 135, where Xugu's goldfish gets out: Ecce Homo, the Virgin and Child, the saints and Saint Jerome hang there, and no loose fish swims in among them: escape/goldfish.js)
