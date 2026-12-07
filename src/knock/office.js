// What can be knocked about in the offices and the staff rooms (src/knockables.js says how a table like this one is read).
// The owner, 2026-12-08: "desks in offices, etc. basically across the board, we want you to be able to knock stuff around!"
//
// Private rooms with no robots in them and nothing on the way anywhere: the most fun for the least risk. Never a desk with
// the room's computer on it (src/officepc.js sits the toy down there) nor the Director's (its drawer, src/nests.js), never a
// whiteboard or a noticeboard (clues), a vending machine, a security desk or console, or anything that holds art.

export const OFFICE = {
  homes: true,      // (keeps the mice's secrets and everything set down after the fit-out where they were before .205: src/knockables.js knockOf)
  recipes: new Set(['office', 'directorsOffice', 'reception', 'boardRoom', 'seminar', 'staffEntrance', 'mailRoom', 'messRoom', 'greenRoom',
    'canteen', 'library', 'stacks', 'flatStore', 'stockRoom']),
  items: {
    desk: o => (o.pc || o.grand ? null : 'desk'),                 // (the one with the computer, and the Director's, stay where they are)
    meetingTable: (o, room, recipe) => (recipe === 'seminar' ? 'mtable' : null),
    printer: 'printer', armchair: 'armchair', coffeeTable: 'ctable', waterCooler: 'cooler',
    plant: 'plant', bin: 'bin', coatstand: 'coatstand', kickstool: 'kickstool',
  },
};
