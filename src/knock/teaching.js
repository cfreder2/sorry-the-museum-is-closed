// What can be knocked about where things are taught and made: the Ryan Learning Center's classrooms and family room, the
// school's painting, drawing and print studios, the lecture rooms, the stores the stage and the lights are run from, and the
// housekeeping cupboards (src/knockables.js says how a table like this one is read). The owner, 2026-12-08: "basically across
// the board, we want you to be able to knock stuff around!"
//
// A kids' table is shoved (a nudge, and a car goes under it); its four little chairs are each their own and go over, and its
// papers and its pot of pencils come off it. The blocks scatter one by one; a beanbag slides. A class easel goes over with the
// student's painting on it; a taboret rolls on its castors and its tins come off. A drawing horse is shoved. A cable drum rolls
// across its axle; a flight case rolls on its castors, and goes over if it is tall. A mop bucket and a vacuum roll and go over.
//
// Never here: an easel in a conservation studio (it holds a work of art: those recipes are not in this table at all), a plaster
// cast, a press, the plan chests, the boards on the walls (clues), a sink, or anything that holds art.

export const TEACHING = {
  homes: true,      // (where each stands to begin with is kept clear of what is set down after: src/knockables.js knockOf)
  recipes: new Set(['classroom', 'familyRoom', 'paintingClass', 'drawingClass', 'printWorkshop', 'lectureRoom',
    'backstage', 'chairStore', 'lightingStore', 'projectionBooth', 'housekeeping', 'dishRoom']),
  items: {
    kidsTable: 'kidstable', blocks: 'block', beanbag: 'beanbag',
    easel: 'easel',      // (a class easel, a student's painting on it: the conservation studios' are in no table)
    taboret: 'taboret', drawingHorse: 'horse', lectern: 'lectern', bin: 'bin',
    cableDrums: 'drum', flightcase: 'flightcase',
    mopBucket: 'mopbucket', vacuum: 'vacuum', bucket: 'bucket',
  },
  kinds: {
    kidstable: { m: 2, wheels: null, side: 3.2, push: 1.1, nudge: true, creep: 0.3, compound: true, snd: 'wood' },
    kidchair: { m: 0.5, wheels: null, side: 3.5, tip: true, hcK: 0.5, lever: 0.7, snd: 'plastic' },
    block: { m: 0.3, wheels: null, side: 3.2, tip: true, hcK: 0.5, lever: 0.6, snd: 'wood' },
    beanbag: { m: 1.2, wheels: null, side: 5.5, push: 0.4, snd: 'soft' },
    easel: { m: 1.5, wheels: null, side: 4, push: 0.4, tip: true, compound: true, hcK: 0.5, lever: 0.7, snd: 'wood' },      // (its own boxes: a car still goes between its legs)
    taboret: { m: 1.6, wheels: 'castor', roll: 0.6, side: 6, tip: true, hcK: 0.45, lever: 0.5, snd: 'wood' },
    tin: { m: 0.2, wheels: null, side: 3.0, rider: true, tip: true, hcK: 0.5, lever: 1.2, snd: 'bin' },
    horse: { m: 2.5, wheels: null, side: 3, push: 1.3, heavy: true, nudge: true, creep: 0.25, compound: true, snd: 'wood' },
    drum: { m: 1.8, wheels: 'fixed', roll: 0.5, side: 6, push: 0.5, snd: 'wood' },      // (it rolls along, across its axle)
    flightcase: { m: 3, wheels: 'castor', roll: 0.45, side: 6, tip: true, snd: 'cart' },
    mopbucket: { m: 1.5, wheels: 'castor', roll: 0.5, side: 5, tip: true, hcK: 0.3, lever: 0.3, snd: 'plastic' },
    vacuum: { m: 1.2, wheels: 'castor', roll: 0.7, side: 5, tip: true, hcK: 0.3, lever: 0.5, snd: 'plastic' },
    bucket: { m: 0.5, wheels: null, side: 3.5, tip: true, hcK: 0.45, lever: 1.2, snd: 'plastic' },
  },
};
