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
| Concourse (B-conc) | The loader: a chevron lane runs to the KEEP CLEAR shutter, with a lit bay beside it where the guide mouse waits. The loader revs, charges, misses the toy in the bay, smashes the shutter and topples | The shutter opens; the robots in the lane are flattened. The chasers hold back during it, a toy in the lane is knocked aside, and the camera shows the crash (steer or throttle skips it) |
| Laboratory (B-labA) | The reaction rig: knock the tall bench and the blue flask tips, slides down the chute into the green vat, and the vat boils and foams up and over | Every robot within 10 m is knocked out, and any that comes within 6 m in the next 8 s |
| Crystal laboratory (B-labB) | The resonance plate in front of the big jar: drive onto it and the crystal rings, sending a ring of light out over the floor | Robots in the room are stunned for 4.5 s (7 s to recharge) |
| Crew quarters (B-crew) | The wind-up alarm clock on the footlocker: bump it and it rings for 9 s | Every robot within 34 m (the concourse too) goes to see what is ringing and leaves the toy alone |
| Mess hall (B-mess) | The drinks machine: drive into it and it spills a fan of 16 cans that roll over the floor | A robot that runs over a can slips and goes down |
| Robot bay (B-bay) | The charging plate: drive over it | For 10 s the toy is 45% quicker and accelerates 35% harder, trailing sparks (14 s to recharge) |
| Records (B-records) | A row of seven filing cabinets standing on their own: knock one and they go over like dominoes, both ways from it | Any robot beside them is flattened; the fallen row stops being a wall |
| Generator hall (B-power) | The breakers | Thrown, they cut the lockdown's power |
| Stores (B-stores) | The box trap: drive under the box hanging on its rope and it drops over the toy | Under it, the robots cannot see the toy (no chase, no catch) until it leaves the room or 30 s pass |
| Service way (B-way) | The stunts and the closing shutter | The way to the control room |
| Office (B-office) | TOP SECRET: E at the scanner | The story: how the copies are made |
| Situation room (B-sit) | The plan table: drive onto the green plate beside it and a plan of light stands up off the table | The base, the way to the craft (moving green), the breakers (red, or green once thrown) and where the toy is |
| Control room (B-ctrl) | The tone console | The launch |
| Hangar (B-hangar) | The craft | The ending |
| Archive (B-archive) | The twenty easels (the ending's, `src/finaleplan.js`) | Where the pictures go; its middle is kept clear to drive down |

## The Laboratory, rearranged

The two long benches and the back bench (`src/baserunplan.js`) and the grid of tables (`src/finalefit.js` `bLab`) are
gone. The reaction rig stands in the middle. Round it, things stand alone or in twos at different heights: tables turned
different ways, a light table, an X-ray table, a lead screen, a microscope bench, stools and trolleys. Along the walls is
one of each: a fume cupboard, a sink, jars, gas bottles, a fridge, a wash tank and a drying rack, spaced out.
