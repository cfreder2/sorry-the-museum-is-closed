# The base: each room does one thing

The owner, 2026-12-05: "Something unique must be in each room that you interact with ... every room must do SOMETHING.
They also should not be just repetitive and plainly created and arranged."

Each thing is worked by driving: into it, or onto it. There are no words. What happens is seen and heard, and the guide
mouse leads. What stands still is in `src/finalefit.js` (the `b*` defs, placed by each room's recipe, solid like the rest).
What moves is in `src/baserooms.js`, at the marks those defs leave. It is built and ticked with the run (`src/baserun.js`).
Each thing puts itself back about 2 s after the toy has left its room. A new game puts them all back.

| Room | Its one thing | What it gives |
|---|---|---|
| Tunnel (B-tunnel) | The stunt run: ramps, and crates and barriers to crash through | Speed: the way in |
| Checkpoint (B-check) | The queue belts: the toy ducks under the tape, and the robots must walk round | Distance on the robots |
| Concourse (B-conc) | The loader, one staged set piece: parked along the north wall off the way, facing the KEEP CLEAR shutter down its own chevron lane; the guide mouse sits by the shutter (the goal) as you come in; drive into the lit bay on the south side and, in a cut from the bay, the loader ahead wakes, charges down its lane, flattens the robot guarding the shutter and topples onto it (any key skips) | The shutter opens. It never chases or catches the toy (the redesign of 2026-12-07) |
| Laboratory (B-labA) | The reaction rig: knock the tall bench and the blue flask tips, slides down the chute into the green vat, and the vat boils and foams up and over | Every robot within 10 m is knocked out, and any that comes within 6 m in the next 8 s |
| Crystal laboratory (B-labB) | The resonance plate in front of the big jar: drive onto it and the crystal rings, sending a ring of light out over the floor | Robots in the room are stunned for 4.5 s (7 s to recharge) |
| Crew quarters (B-crew) | The wind-up alarm clock on the footlocker: bump it and it rings for 9 s | Every robot within 34 m (the concourse too) goes to see what is ringing and leaves the toy alone |
| Mess hall (B-mess) | The drinks machine: drive into it and it spills a fan of 16 cans that roll over the floor | A robot that runs over a can slips and goes down |
| Robot bay (B-bay) | The charging plate: drive over it. And the mouse game (`src/robotbay.js`, the owner, 2026-12-09): park on the lit ring beside the robot at the dock by the east wall and DRIVE; you drive the robot for 40 s, and its bolt zaps the wind-up mice let out of the red tin box into the taped pen | For 10 s the toy is 45% quicker and accelerates 35% harder, trailing sparks (14 s to recharge). The game: mice zapped, and a best kept |
| Records (B-records) | A row of seven filing cabinets standing on their own: knock one and they go over like dominoes, both ways from it | Any robot beside them is flattened; the fallen row stops being a wall |
| Generator hall (B-power) | The breakers. Its door is wide; once the loader is down its lights come on and spill out over the concourse, while the service way's door stands dark, barred and chained. No robot waits inside: one comes out after the first breaker | Thrown, they cut the lockdown's power; one thrown beside a robot shorts it out |
| Stores (B-stores) | The box trap: drive under the box hanging on its rope and it drops over the toy | Under it, the robots cannot see the toy (no chase, no catch) until it leaves the room or 30 s pass |
| Service way (B-way) | The stunts and the closing shutter | The way to the control room |
| Office (B-office) | TOP SECRET: E at the scanner. And his files (`src/dirfiles.js`, 2026-12-09): the long cabinet, three drawers | The story: how the copies are made; and what he made of them, in his own words |
| Situation room (B-sit) | The plan table: drive onto the green plate beside it and a plan of light stands up off the table | The base, the way to the craft (moving green), the breakers (red, or green once thrown) and where the toy is |
| Control room (B-ctrl) | The tone console | The launch |
| Hangar (B-hangar) | The craft | The ending |
| Archive (B-archive) | The twenty easels (the ending's, `src/finaleplan.js`) | Where the pictures go; its middle is kept clear to drive down |

## The Laboratory, rearranged

The two long benches and the back bench (`src/baserunplan.js`) and the grid of tables (`src/finalefit.js` `bLab`) are
gone. The reaction rig stands in the middle. Round it, things stand alone or in twos at different heights: tables turned
different ways, a light table, an X-ray table, a lead screen, a microscope bench, stools and trolleys. Along the walls is
one of each: a fume cupboard, a sink, jars, gas bottles, a fridge, a wash tank and a drying rack, spaced out.

## The Laboratory's kit (2026-12-09)

The owner: "The labratory needs more science experiemnts that work, open the fridge, etc. it should have beakers on
shelves you can knock over and they break and fize and sparkle". Besides the rig, `src/labkit.js` (what stands still:
`src/labkitfit.js`):

- **Glass on low shelves** (four along the walls, and the Bunsen bench): drive into one and it all rocks; what is near the
  knock goes over (more the harder). Each piece that hits the floor breaks: shards, a splash, a puddle glowing in its
  colour that fizzes up into foam, sparkles. **Two colours spilled close together react**: a bigger fizz, a pop, coloured
  smoke, sparks; any robot within 3 m is knocked out.
- **The fridge**: the action button in front of it (or a bump) opens it: the door swings, the light comes on, cold mist
  spills out; specimen jars, a rack of samples, green cheese, and a violet flask that tips out and breaks. The button
  again, or driving off, shuts it.
- **The Tesla coil**: drive into its hazard ring; it winds up and throws lightning at the toy and the floor for 2.4 s (a
  robot in reach is shorted out), then winds up again.
- **The Bunsen bench**: bump it and the burner lights; the flask boils, its cork pops and flies, it gushes sparks and foam;
  the flame goes out after 11 s.

All of it puts itself back with the rest of the room.

## The Director's files (2026-12-09)

The owner: "the directors office should let you see more files. Should contain secret files on each of the aliens ... He
should misunderstand their intentions ... lots of 'ordered' studies as to the use of some deadly artifacts he recovered
(which should amount to like futuristic paint brushes, etc)." A long, low cabinet of olive steel against a wall of the office
(`src/finalefit.js` `bDirFiles`, placed by the room's recipe, the floor in front of it kept clear), a sloped reading board on
its top under a green banker's lamp. Three drawers:

- **The visitors**: a dossier each on Subject A ("Bubbles", the elder, Jar 1) and Subject B ("Smudge", the young one, Jar 2),
  and one on their 31 pets. What the night guards saw (kind, curious, homesick) and what he made of it (infiltrators).
- **Studies ordered**: nine things found in the craft, each his order (what he fears it does), what the laboratory found
  (a brush that paints in light, a palette of colours nobody has seen, a sketchbook that draws back, glowing chalk, a humming
  easel, spectacles that show a picture as its painter saw it, a frame that copies, a crown that shares a thought, a music box
  with a picture of home) and his conclusion, still wrong.
- **His journal**: six entries, from the first night to the night he listens to the call instead of humming it back, and
  goes to write the note on the floor (`src/story.js`).

Pull up to a drawer and press the action button: it slides out, the folder lifts onto the board and opens, and the camera
comes down over the page (`k.camClose`; `G.cineEye` in the inside view). Left and right (keys, stick, D-pad; on glass a
swipe or a tap on either half; a mouse click) turn the pages, on into the next file. On a short screen (a phone on its
side) a page is read in two views, the camera gliding down it. The button again, Esc, a pad's B, or driving off puts it
back. Each file read is ticked on the drawer's card and inside the cover, and goes whole into the notebook's clues; kept in
`after-hours.dfiles`, forgotten by a new game. Built the first time the toy comes near, drawn only near.
