// The Director's files: what is in the long steel cabinet in his office in the base (src/dirfiles.js opens it), and how a
// page of it is typed. The owner, 2026-12-09: "the directors office should let you see more files. Should contain secret
// files on each of the aliens ... he can give them cute names. He should misunderstand their intentions and think they are
// going to try and steal his art to infiltrate our culture and destroy our civilization. He should have long musings about
// how he is saving the world from this untold corruption of art ... There should be lots of 'ordered' studies as to the use
// of some deadly artifacts he recovered (which should amount to like futuristic paint brushes, etc)."
//
// Three drawers: the visitors (a dossier each, and one on their pets), the studies he ordered of what was found in the
// craft (each: his order, what the laboratory found, his conclusion), and his journal. All of it from BEFORE his last note
// on the floor (src/story.js D_NOTE): it runs from the first night's certainty, through a year of working out their "plan",
// to the night he listens to the call instead of humming it back, and goes to write that note. The reader can see what he
// cannot: they are art lovers, and kind, and they only wanted to look. A family game: he is pompous and wrong, never cruel,
// and the visitors are comfortable, if bored.
//
// The facts kept with the rest of the game: two of them, tall and very polite (src/secfiles.js, the first night's log); in
// jars on Sub-level 9, the elder in the store with an easel beside it, the young one in Observation 2 where he shows it
// pictures (src/specimens.js); the young one waves, and nobody is to wave back (src/boardtext.js); 31 glowing pets, all
// escaped, one with his desk key (src/nests.js); the craft wants twenty; five notes, which he hummed back, wrongly, on the
// first night; the robots that replaced Franky and Lou; his plates (src/topsecret.js SAYS), "SUBJECT B. KEEP FROM PAINTINGS."
// among them. On Sub-level 9 the jars' plates say SUBJECT 1 and 2: here they are A and B, the jars 1 and 2.
//
// How it is written: a paragraph is a string, wrapped to the page when it is typed. '## ' begins a heading, '✎ ' a note
// in his own hand, '— D.' alone is his signature, '' a gap; '█' is blacked out. No three.js in here: the canvas only.

export const DRAWERS = [
  {
    id: 'visitors', label: 'THE VISITORS', paper: '#f5f1e6', rule: 'rgba(70,110,170,.16)', stamp: 'EYES ONLY',
    files: [
      {
        id: 'subject-a', code: 'V-1', title: 'SUBJECT A ("BUBBLES")',
        head: ['HELD:    Jar 1, Sub-level 9 (the store)', 'CAME:    19██, in Object 9', 'HEIGHT:  tall. Taller in the jar.', 'COLOUR:  lavender-grey. It changes', '         when it is pleased.', 'EYES:    amber. Two. (Counted twice.)', 'WEARS:   a long teal robe, a gold scarf', 'DANGER:  EXTREME (see my notes)'],
        body: [
          '## WHAT THE NIGHT STAFF SAW',
          '(Franky and Lou, night guards, before the robots)',
          'Night 3. It floats a hand above the bottom of the jar and never touches it. Lou says it is like a heron standing in a pond.',
          'Night 9. Franky held up a postcard of the lions out at the front. It looked at the lions for an hour. Then it bowed to the postcard.',
          'Night 14. It hums when the lights go down. Five notes, the same every night. Then it waits, as if somebody might answer.',
          'Night 20. Lou had a cold. It put its hand flat on the glass, and Lou says his head went warm and his cold got better. Lou wants it written down that he is not making this up.',
          'Night 22. There is an easel by its jar now (the Director\'s idea, for tests). It paints by thinking. Tonight it painted the Moon, with the Earth hanging over it, and a little toy car down on the Moon. None of us know what that means.',
          '## WHAT IT ALL MEANS',
          '(the Director)',
          'Do not be taken in by the bowing. Bowing is what one does just before one takes a thing. I have seen it at every auction I have ever lost.',
          'Subject A is the elder, and the planner. It moves slowly so that we will think it is harmless. It hums to wear us down. It warms the heads of guards so that the guards grow fond of it, and a guard who is fond of a thing is a guard who opens its jar.',
          'And it painted the Moon. Why the Moon? I will tell you why. Because it means to take our pictures there.',
          'I have named it Bubbles. It is not a fond name. It is a name for a thing in a jar, and a thing in a jar should be reminded of it.',
          '✎ It bowed to ME this morning. I did not bow back. My back was stiff.',
          '— D.',
        ],
      },
      {
        id: 'subject-b', code: 'V-2', title: 'SUBJECT B ("SMUDGE")',
        head: ['HELD:    Jar 2, Observation 2', 'CAME:    19██, in Object 9', 'HEIGHT:  smaller. Bigger head.', '         Much bigger eyes.', 'COLOUR:  silver-blue. Pink when it', '         laughs, which is often.', 'WEARS:   a painter\'s apron, a red beret', '         (it came in the beret)', 'FINGERS: four a hand. All of them painty.', 'DANGER:  EXTREME. KEEP FROM PAINTINGS.'],
        body: [
          '## WHAT THE NIGHT STAFF SAW',
          'Night 2. It waved. Lou waved back before anybody could stop him. Lou has been spoken to.',
          'Night 5. The Director held up a postcard of the haystacks (Monet). It looked at it for a long time. Then it painted it on its canvas, by thinking, every stroke. Then the haystacks on the canvas began to steam in the sun.',
          'Night 6. We went upstairs and checked the real haystacks. Still on the wall. Not a speck of paint missing. It took nothing. It only copied.',
          'Night 11. It painted a picture of its own: a whole family of them, holding hands, outside a big building with columns. Franky says the building is a museum. Franky says it must be homesick.',
          'Night 12. Franky has been spoken to.',
          'Night 15. It drew on the inside of the glass with one painty finger, and the paint stayed put: the little toy car from the gift shop window. Then a heart.',
          '## WHAT IT ALL MEANS',
          '(the Director)',
          'Subject B is the young one, and the more dangerous, because it is charming. The charming ones always get in.',
          'It is learning our art. First a postcard. Then the haystacks. Then, mark me, the whole collection, copied stroke for stroke and carried off in that red beret.',
          '"But it did not take anything," says Franky. That is exactly the trouble. A thief takes a picture, and there is a hole on the wall, and everybody knows where they stand. This one leaves the picture where it is and takes away the LOOKING. Imagine it: our pictures, looked at, by THEM, on some other world, without so much as a ticket.',
          'The family picture is a trick. Nobody that small has a family that big.',
          'From tonight: no postcards. No waving. And it is to be kept from paintings. All of them.',
          '✎ It drew me on the glass, from the inside. A good likeness. I have asked for the glass to be wiped. Nobody can work out how.',
          '— D.',
        ],
      },
      {
        id: 'pets', code: 'V-3', title: 'THE PETS (SUBJECTS C TO AG)',
        head: ['HELD:    the cages. See ESCAPED.', 'COUNT:   31', 'ESCAPED: 31', 'SIZE:    a mouse. They are mice.', '         Green ones.', 'GLOW:    yes. Do not say so.'],
        body: [
          '## WHAT THE NIGHT STAFF SAW',
          'Thirty-one small green animals came out of Object 9 on the first night. We put them in cages beside the jars. They lie against the bars, as close to the jars as they can get, and squeak at the glass. They will not stop looking at the jars.',
          'They like cheese, music, being tickled under the chin, and the five notes. When the jars hum, they hum along.',
          'Night 30. All 31 got out through a grille. They took nothing but a pencil and the spare key to the Director\'s desk.',
          '## WHAT IT ALL MEANS',
          '(the Director)',
          'Scouts. Small, sweet and everywhere. That is how it is done: first you send something adorable to have a look round, and then you send the ones with the plans.',
          'They want to get back to their people. They must not be helped. Anybody seen being nice to a mouse will be spoken to.',
          '✎ One sat on my shoe tonight and purred. I did not move, in case it was a test. It may have been a test. I think I passed.',
          '— D.',
        ],
      },
    ],
  },
  {
    id: 'studies', label: 'STUDIES ORDERED', paper: '#eaf1e4', rule: 'rgba(60,130,80,.17)', stamp: 'STUDY ORDERED',
    files: [
      {
        id: 'wand', code: 'S-1', title: 'STUDY 1: "THE WAND"',
        head: ['FOUND:   in Object 9, in a pot by the', '         door (it has no door: by where', '         a door would be)', 'ORDERED: by the Director', 'BY:      the laboratory (Dr. R. Amari)'],
        body: [
          '## THE ORDER',
          'A thin silver rod, with soft bristles at one end that glow. Plainly a ray gun. Find out how far it fires, what it melts, and whether it can be pointed at a museum from space. Handle with tongs.',
          '## WHAT THE LABORATORY FOUND',
          'It is a paintbrush. Brush it through the air and it leaves a line of light, which hangs there for about a minute and then drifts away like smoke. The colour changes with how you hold it.',
          'It melts nothing. Tested on: steel, glass, a sandwich.',
          'The technician painted a cat in the air. It was a good cat. Everyone in the laboratory stopped to look at it, and then the night shift came in to look at it, and somebody laughed out loud, and then it faded away. We have never had a better night in the laboratory.',
          '## CONCLUSION',
          'A weapon that makes people stop what they are doing and look at a cat is a weapon all the same. Think of the work not done. Lock it up.',
          '— D.',
        ],
      },
      {
        id: 'dish', code: 'S-2', title: 'STUDY 2: "THE DISH"',
        head: ['FOUND:   in Object 9, on a shelf', 'ORDERED: by the Director', 'BY:      the laboratory (Dr. R. Amari)'],
        body: [
          '## THE ORDER',
          'A shallow dish with seven little wells, each with some dried colour in it. Poison, surely. Test every colour for venom, for mind control, and for how it might be used to spoil a perfectly good painting.',
          '## WHAT THE LABORATORY FOUND',
          'It is a palette. Add a drop of water, stir two wells together, and you get a colour none of us has ever seen. Not a new shade: a new colour, as new as green would be if you had never seen green.',
          'Dr. Amari mixed one that was somewhere between blue and the smell of rain. The technician cried a little and said she did not know why. We have named the new colours glimmer, puddlegold, woolly and nana.',
          'Nobody was poisoned. Several people rang their mothers.',
          '## CONCLUSION',
          'They mean to paint our pictures in colours we have not got, until our own colours look dull. A plot against brown. We have perfectly good colours, and plenty of them; some we have not even used up yet. Sealed in a biscuit tin.',
          '— D.',
        ],
      },
      {
        id: 'book', code: 'S-3', title: 'STUDY 3: "THE BOOK"',
        head: ['FOUND:   in Object 9, under a seat', 'ORDERED: by the Director', 'BY:      the laboratory (Dr. R. Amari)'],
        body: [
          '## THE ORDER',
          'A little book of blank pages, bound in something soft. Blank pages are how spies hide things. Read what is not written in it.',
          '## WHAT THE LABORATORY FOUND',
          'Draw in it, and it draws back.',
          'Dr. Amari drew a line. A second line drew itself beside hers, and then the two curled up together into a wave. She drew a house. A family appeared at the window, waving. The technician drew a sad face, to test it. It drew a cup of tea beside the face.',
          'The ink is warm. We do not think it is a spy. We think it is a pen pal.',
          '## CONCLUSION',
          'Gathering intelligence. It is learning how we draw, so that they can draw like us.',
          'I tested it myself, in private. I drew the museum. It drew one tiny figure on the steps, all on its own, and then, beside it, a question mark: was I lonely? It has no business asking. It is impertinent, and it is confiscated.',
          '— D.',
        ],
      },
      {
        id: 'chalk', code: 'S-4', title: 'STUDY 4: "THE CHALK"',
        head: ['FOUND:   in Object 9, in a little', '         drawer marked with a smile', 'ORDERED: by the Director', 'BY:      the laboratory (Dr. R. Amari)'],
        body: [
          '## THE ORDER',
          'Five sticks of something like chalk, glowing faintly, in the five colours of that wretched tune. Markers. They will mark which of our buildings to take first. Find out who can see the marks, and from how far up.',
          '## WHAT THE LABORATORY FOUND',
          'It is chalk. What you draw with it on the floor glows, and after a moment the drawing stands up off the floor, about a hand high, and wobbles.',
          'The night shift drew a hopscotch in the corridor. Each square played a note when you landed on it: the five notes, in order, if you hopped it right. The robots tried to sweep it up and could not.',
          'The night shift played hopscotch until four in the morning. Nobody wanted to go home.',
          'Seen from space: no. Seen from the corridor: very much so.',
          '## CONCLUSION',
          'A weapon against morale. It made it far too high. Morale is not to be raised in this base without a written request.',
          '— D.',
        ],
      },
      {
        id: 'easel', code: 'S-5', title: 'STUDY 5: "THE STAND"',
        head: ['FOUND:   in Object 9, folded up', '         by the window', 'ORDERED: by the Director', 'BY:      the laboratory (Dr. R. Amari)'],
        body: [
          '## THE ORDER',
          'A tall three-legged stand, of pale wood that is not wood. It hums. A transmitter, calling the rest of them. Find out what it is telling them.',
          '## WHAT THE LABORATORY FOUND',
          'It is an easel. With nothing on it, it is quiet. Put a picture on it and it hums, and the hum is different for every picture.',
          'A postcard of the haystacks: a slow, warm hum, like a bee in the sun. The rainy Paris street: a soft hum, a little bit damp. A Sunday on La Grande Jatte: a hum so happy that every glass in the laboratory rang. (It seems to like the monkey best.)',
          'We do not think it is sending anything. We think it is listening to the pictures, the way you listen to a shell.',
          '## CONCLUSION',
          'It hummed loudest for La Grande Jatte, which is the very picture they keep asking to see. It is telling them which pictures to come for first.',
          'Wrapped in lead and put in a cupboard. It hums through the lead. It hums through the cupboard. It is humming now.',
          '— D.',
        ],
      },
      {
        id: 'specs', code: 'S-6', title: 'STUDY 6: "THE SPECTACLES"',
        head: ['FOUND:   in Object 9, in a soft case', 'ORDERED: by the Director', 'BY:      the laboratory (Dr. R. Amari)'],
        body: [
          '## THE ORDER',
          'Spectacles with four lenses, for four eyes, which we have not got. Hypnosis. Find out what they make a person do.',
          '## WHAT THE LABORATORY FOUND',
          'Two of the lenses fit a person, if you hold them on. Wear them in front of a picture and you see it the way the painter saw it, on the day.',
          'In front of the haystacks the field was warm and you could hear the wind in it. In front of The Bedroom you could smell the floor polish. In front of the rainy Paris street you got a little bit rained on.',
          'They make a person do one thing: stand very still in front of a picture for a very long time. By Tuesday there was a queue.',
          '## CONCLUSION',
          'Highly habit-forming. They mean to get us used to looking at pictures properly, and then they will charge for it. Staff are not to queue.',
          '— D.',
        ],
      },
      {
        id: 'frame', code: 'S-7', title: 'STUDY 7: "THE FRAME"',
        head: ['FOUND:   in Object 9, hanging on', '         the wall, with nothing in it', 'ORDERED: by the Director', 'BY:      the laboratory (Dr. R. Amari)'],
        body: [
          '## THE ORDER',
          'A small empty frame, gold-ish, as light as a leaf. A frame with nothing in it is a frame waiting for something to steal. This is the heart of their plot. Find out how it works.',
          '## WHAT THE LABORATORY FOUND',
          'Hold it up to anything and look through it, and a moment later the frame is full: a picture of what you looked at, painted, and better than a photograph. Lift the picture out and it comes away like a leaf, and the frame is empty again, ready for the next.',
          'We held it up to the haystacks, and we got the haystacks. The real ones were still on the wall, every brush mark, not a speck missing. It does not take. It copies. And the copies move a little, the way the pictures upstairs move at night.',
          '## CONCLUSION',
          'There it is in black and white: THEY DO NOT TAKE. THEY COPY. Which is worse.',
          'A thief leaves you an empty wall, and an empty wall you can be cross at. A copier leaves you everything you had, and gives it to everybody else as well. If everyone, everywhere, may have a Seurat, then what, I ask you, is a Seurat for?',
          'I have had the laboratory build a big one, the scanner in Stores, so that we may study how it is done. Nobody is to copy anything.',
          '✎ The big one works. I made one copy, of the Seurat, for the study. It is in my office. It is for the study.',
          '— D.',
        ],
      },
      {
        id: 'crown', code: 'S-8', title: 'STUDY 8: "THE CROWN"',
        head: ['FOUND:   in Object 9, on a hook', 'ORDERED: by the Director', 'BY:      the laboratory (Dr. R. Amari)'],
        body: [
          '## THE ORDER',
          'A thin silver ring, for wearing on the head. Mind control, plainly. Find out whose minds, and how many at once.',
          '## WHAT THE LABORATORY FOUND',
          'Put it on and think of something, and whoever is near you sees a little of it, like a picture in their head.',
          'Dr. Amari thought of her grandmother\'s garden, and we all saw the garden: the bees, the bench, a cat asleep in the sun. Then the technician thought of lunch, and we all saw lunch.',
          'It is not mind control. It is more like showing somebody a photograph, if the photograph were of how you feel.',
          '## CONCLUSION',
          'This is exactly how they mean to do it: show the whole of humanity what they see, until we all want to share our pictures with them.',
          'I have had a bigger one built, the amplifier (behind the shutter, here in my office), to listen in on what they think. It picks up pictures. Pictures, pictures, pictures, all night long. And once, very faintly, a lullaby.',
          '— D.',
        ],
      },
      {
        id: 'box', code: 'S-9', title: 'STUDY 9: "THE BOX"',
        head: ['FOUND:   in Object 9, tucked in', '         beside the young one\'s seat', 'ORDERED: by the Director', 'BY:      the laboratory (Dr. R. Amari)'],
        body: [
          '## THE ORDER',
          'A small box, warm, with a lid that will not stay shut. It ticks. It may be a bomb. Open it from behind a wall.',
          '## WHAT THE LABORATORY FOUND',
          'It is not ticking. It is humming the five notes, very quietly, over and over.',
          'Open the lid and a little picture stands up inside: three of them, two tall and one small, in front of a building with columns, waving. Close it and the humming stops, as if it were waiting for an answer.',
          'We think it is a keepsake. We think somebody packed it for the journey, the way you might pack a photograph of home.',
          '## CONCLUSION',
          'Propaganda. They want us to think they have homes and families and pictures of their own, so that we feel sorry for them. I do not feel sorry for them.',
          'I have put it in my desk drawer, so that it is safe. I open it sometimes, so that it is checked.',
          '— D.',
        ],
      },
    ],
  },
  {
    id: 'journal', label: 'MY JOURNAL', paper: '#f4e9d0', rule: 'rgba(150,110,60,.15)', stamp: 'PRIVATE',
    files: [
      {
        id: 'night1', code: 'J-1', title: 'NIGHT 1, 19██',
        head: ['FROM THE DESK OF THE DIRECTOR', 'On the night it came'],
        body: [
          'Tonight something came down out of the sky over the lake and landed in the snow on Butler Field, as neatly as a cup on a saucer, and I was the only person in Chicago with a tarpaulin ready.',
          'People will ask why I had a tarpaulin ready. People will ask why I had a room ready, twelve metres down, with a lift that stops at a floor that is not on the buttons. The answer is simple. A museum director must be ready for anything: fire, flood, moths, and visitors from another world who wish to look at our pictures.',
          'Because that is what they wish. I knew it the moment I saw them: two of them, tall and very polite, stepping out of the light and looking about them. Not at the city. Not at the lake. At the museum. They looked at the museum the way I look at an auction catalogue. I know that look. I invented that look.',
          'The craft sang five notes at me. A question, plainly. I hummed it back, to show them who was in charge, and it went quiet, as if I had got the answer wrong. I had not got it wrong. I simply had not answered yet.',
          'They are in jars now, quite comfortable, with a nice view of a wall. Their little animals have the run of the place. No matter.',
          'History will never know what I did tonight, which is how you can tell it was important. Somebody must stand at the door of humanity and say: not you. Not our pictures. Not tonight.',
          'I have been appointed to that job by nobody, which is the purest kind of appointment there is.',
          '— D.',
        ],
      },
      {
        id: 'night30', code: 'J-2', title: 'NIGHT 30',
        head: ['FROM THE DESK OF THE DIRECTOR', 'On art, and who may have it'],
        body: [
          'I have been thinking about what art is for, which is a thing a director is paid to do and is seldom given the time.',
          'Art is for us. I do not mean "us" as in everybody. I mean us, the ones who know which way up it goes. A picture on a wall is a door, and a door must have somebody standing at it, checking tickets.',
          'Now consider our guests. They do not steal pictures. I have had every picture counted (twice; the registrar got two different numbers; that is another matter) and not one is missing. They copy. They look at a picture, and then they have it, and the picture still has itself. And at night, while they dream in their jars, the pictures upstairs wake and move about, as if somebody who loved them very much had been looking at them.',
          'Where is the harm, you say? I will tell you where the harm is.',
          'Today, a copy of the haystacks. Tomorrow, a copy of the whole museum, carried off into space and hung on some far wall, and looked at, by millions of them, every day, for free.',
          'And then what? Then they will understand us. And once they understand us, they will like us. And once they like us, they will want to visit. Have you seen the queue on a Saturday? Civilisation could not survive the queue.',
          'This is the untold corruption of art, and I alone can see it coming: art, shared. Art going out of the door and never needing to come back. Art belonging to anybody at all who looks at it properly.',
          'I will not have it. Somebody must stand at the door.',
          '— D.',
        ],
      },
      {
        id: 'night31', code: 'J-3', title: 'NIGHT 31',
        head: ['FROM THE DESK OF THE DIRECTOR', 'On their names'],
        body: [
          'The night guards have started calling the visitors by names. Lou calls the tall one "Your Lordship". Franky calls the small one "Kiddo". This will not do. The name you give a thing says how you feel about it, and nobody is to feel anything about it at all.',
          'So I have named them myself, properly. The tall one is Bubbles, because it floats, and it lives in a jar. The small one is Smudge, because it puts its painty hands all over the glass. They are good, sensible names, the sort you would give a goldfish. Nobody gets fond of a goldfish.',
          '(Lou says he is very fond of his goldfish. Lou has been spoken to.)',
          'They seem to like their names. Bubbles bowed. Smudge went pink and painted a bubble on the glass with one finger, and then a little smudge beside it, and then a heart round the both of them. Very cunning. That is how they get you.',
          'I have also bought robots, for the night watch. Robots do not give things names. Franky and Lou have been thanked for their service. They waved to the jars on their way out, and the jars waved back. I have written it down.',
          '— D.',
        ],
      },
      {
        id: 'night365', code: 'J-4', title: 'NIGHT 365',
        head: ['FROM THE DESK OF THE DIRECTOR', 'The plan, as I understand it'],
        body: [
          'A year. And I have worked it out, step by step, the whole of their plan:',
          '1. Come down quietly in the night, beside a museum. (Done.)',
          '2. Get caught by its Director. (Done. Clever. Who would think of looking for an invader in a jar?)',
          '3. Dream, so that the pictures upstairs wake. (Every night. The cleaners have noticed. The cleaners have been told it is the heating.)',
          '4. Copy the pictures, one by one. The craft is counting: it wants twenty. Why twenty? The best twenty, I expect. The cream.',
          '5. Fly home with the copies.',
          '6. Hang them up.',
          '7. Look at them.',
          '8. ?',
          'It is step 8 that keeps me awake. I lie in the dark trying to think of a step 8 that is not dreadful, and I cannot. If step 8 were only "be happy", why would anybody go to all this bother?',
          'And then there is the tune. Every night, at the same time, it comes up through the floor: five notes, the last one held, like somebody calling at a door. I have had the scientists on it for a year. They have charts. They have graphs. They have a whole wall of screens that says WHAT DO THEY WANT? in very large letters. Nobody has an answer.',
          'I hummed it back again tonight. Nothing happened. I am fairly sure I hummed it right.',
          'The craft must not get twenty. I will move the pictures about. I will sit up with them. I will stand at the door.',
          '— D.',
        ],
      },
      {
        id: 'waving', code: 'J-5', title: 'NIGHT ████',
        head: ['FROM THE DESK OF THE DIRECTOR', 'The waving'],
        body: [
          'Smudge waved at me tonight. It does this. I went into Observation 2 to show it a picture (for science), and it waved, and I am writing this down because I want to be quite clear about what happened next.',
          'I did not wave back.',
          'My hand came up, because my hand was cold, and I put it flat on the glass to warm it. And Smudge put its hand on the other side of the glass, exactly over mine, four fingers to my five.',
          'And then I heard it. Not with my ears. A picture, inside my head: our museum, seen from the steps, with the doors wide open and every light on, and people going in. Their sort of people and our sort, together, looking.',
          'A trick, obviously. A very good one. I have been in charge of that museum for a long time, and I have never once seen it look like that.',
          'I took my hand off the glass. I said "Goodnight, Subject B", very firmly. It said nothing, because they do not say things. But I felt it. It was not cross with me. It was sorry for me.',
          'I will not be felt sorry for by something in a jar. I have had a cell built for it here in the base, in case it ever needs moving, with a plate on it: SUBJECT B. KEEP FROM PAINTINGS. And I have asked, again, for the glass to be wiped.',
          '— D.',
        ],
      },
      {
        id: 'listening', code: 'J-6', title: 'NIGHT ████ (LATE)',
        head: ['FROM THE DESK OF THE DIRECTOR', 'Listening'],
        body: [
          'It called again tonight. It calls every night: five notes, a question.',
          'I went down and stood in front of the jars, and for the first time I did not hum it back. I only listened. I have been hearing it for years, and I do not think I ever listened to it before.',
          'It is not an order. It is not a signal to a fleet. It goes up, like a question, and then it comes down and waits, the last note held, the way you hold a door open for somebody.',
          'Tonight I read the laboratory\'s studies again, all of them, which I have not done since I wrote CONCLUSION at the bottom of each one. A brush that paints a cat in the air. A book that asks if you are lonely. A box with a picture of home in it. I have been calling them weapons for so long that I never noticed they are paint boxes.',
          'What if step 8 is only "be happy"?',
          'What if they came all this way, thirty-nine light years, give or take, only to look at our pictures, and copy them, and carry them home to show their families? And I put them in jars for it.',
          'No. I am the Director. I stand at the door. That is what the door is for.',
          'Only, tonight, I find I cannot remember who I was keeping out.',
          'I shall write a note, in case somebody comes down here who knows the answer. I shall leave it on the floor, where somebody small will find it.',
          '— D.',
        ],
      },
    ],
  },
];

// Every file, in order, with its drawer: [{ drawer, file, i (in its drawer) }].
export const ALL = DRAWERS.flatMap((d, di) => d.files.map((f, i) => ({ di, drawer: d, file: f, i })));

/** The words of a file as plain text, for the clue log and anybody who cannot see the page. */
export function fileText(f) {
  const out = [...f.head, ''];
  for (const p of f.body) out.push(p.startsWith('## ') ? p.slice(3) : p.startsWith('✎ ') ? '(in his hand) ' + p.slice(2) : p);
  return out.join('\n').replace(/█+/g, '(blacked out)');
}

// ---------------------------------------------------------------- the page
// A page is 768 by 1064 (about the shape of a sheet of foolscap). The type is big, for a phone held upright: about 36
// letters to the line and 21 lines to the page.
export const PW = 768, PH = 1064;
const TYPE = '"Courier New", Courier, "Nimbus Mono PS", "Liberation Mono", ui-monospace, monospace';
const HAND = '"Bradley Hand", "Segoe Print", "Marker Felt", "Comic Sans MS", cursive';
const ML = 62, MR = 52, TOP1 = 0, BOT = 968, LH = 40, BODY = `bold 29px ${TYPE}`, BOLD = `bold 30px ${TYPE}`, HANDF = `34px ${HAND}`;
const INK = '#26241f', BLUE = '#1f3270', RED = 'rgba(184,32,26,.88)';

let _g = null;
const meas = () => _g || (_g = document.createElement('canvas').getContext('2d'));
function wrap(g, text, w) {
  const out = []; let line = '';
  for (const word of String(text).split(' ')) { const t = line ? line + ' ' + word : word; if (line && g.measureText(t).width > w) { out.push(line); line = word; } else line = t; }
  out.push(line); return out;
}
// The file laid out as lines, each { t, kind, gap }, cut into pages: [[line, ...], ...]. The first page has the header.
const _lay = new Map();
export function layout(f) {
  if (_lay.has(f)) return _lay.get(f);
  const g = meas(), W = PW - ML - MR, lines = [];
  let pi = 0;
  for (const p of f.body) {
    pi++;
    if (p === '') { lines.push({ kind: 'gap', h: LH / 2 }); continue; }
    if (p === '— D.') { lines.push({ kind: 'sig', t: '— D.', h: LH + 6 }); continue; }
    if (p.startsWith('## ')) { lines.push({ kind: 'gap', h: LH * 0.45 }); lines.push({ kind: 'head', t: p.slice(3), h: LH + 4 }); continue; }
    if (p.startsWith('✎ ')) { g.font = HANDF; for (const t of wrap(g, p.slice(2), W - 24)) lines.push({ kind: 'hand', t, h: LH + 2, p: pi }); lines.push({ kind: 'gap', h: LH * 0.3 }); continue; }
    g.font = BODY; const ind = /^\d\. /.test(p) ? '   ' : '';
    wrap(g, p, W - (ind ? g.measureText(ind).width : 0)).forEach((t, i) => lines.push({ kind: 'type', t: (i && ind ? ind : '') + t, h: LH, p: pi }));
    lines.push({ kind: 'gap', h: LH * 0.35 });
  }
  // (The signature may run on into the margin above the foot rather than sit on a page of its own; and a paragraph's last
  // line is never left alone at the head of a page: the line before it goes over with it.)
  const pages = []; let cur = [], y = headH(f);
  lines.forEach((l, i) => {
    if (y + l.h > (l.kind === 'sig' ? BOT + 26 : BOT) && cur.length) {
      const carry = [];
      if (l.p && !(lines[i + 1] && lines[i + 1].p === l.p) && cur.length > 2 && cur[cur.length - 1].p === l.p && cur[cur.length - 2].p === l.p) carry.push(cur.pop());
      pages.push(cur); cur = carry; y = 132 + carry.reduce((a, q) => a + q.h, 0); if (l.kind === 'gap') return;
    }
    cur.push(l); y += l.h;
  });
  if (cur.length) pages.push(cur);
  _lay.set(f, pages);
  return pages;
}
const headH = f => 262 + f.head.length * 36;      // (the header's lines, and under them room for the stamp)

// A thing to paint on the page: the paper, the header (first page) or the running head, the lines, the foot.
// drawer: the DRAWERS entry; f: the file; n: the page (from 0); next: whether another file follows in this drawer.
export function drawPage(g, drawer, f, n, next) {
  const pages = layout(f), lines = pages[n] || [], last = n >= pages.length - 1, w = PW, h = PH;
  g.save();
  g.fillStyle = drawer.paper; g.fillRect(0, 0, w, h);
  // a little grain, the same every time for this page
  let s = (f.id.length * 977 + n * 131) >>> 0; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(110,90,60,${0.03 + rnd() * 0.05})`; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 30, 1); }
  g.fillStyle = 'rgba(0,0,0,.05)'; g.fillRect(0, 0, 10, h);      // (the shadow of the clip, down the left)
  // the punched holes and the clip
  for (const y of [h * 0.18, h * 0.82]) { g.fillStyle = 'rgba(60,50,40,.35)'; g.beginPath(); g.arc(30, y, 9, 0, 7); g.fill(); }
  g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  let y;
  if (n === 0) {
    g.font = `bold 20px ${TYPE}`; g.fillStyle = 'rgba(40,40,40,.7)'; g.fillText(drawer.id === 'journal' ? 'PRIVATE · NOT TO BE READ' : 'CLEARANCE 9 · EYES ONLY', ML, 52);
    g.textAlign = 'right'; g.fillText('FILE ' + f.code, w - MR, 52); g.textAlign = 'left';
    g.fillStyle = 'rgba(40,40,40,.55)'; g.fillRect(ML, 64, w - ML - MR, 2);
    g.font = `bold 40px ${TYPE}`; g.fillStyle = INK; fitText(g, f.title, ML, 124, w - ML - MR - 10, 40);
    g.fillStyle = 'rgba(40,40,40,.55)'; g.fillRect(ML, 146, w - ML - MR, 2);
    // the header: a form, typed in
    g.font = `bold 26px ${TYPE}`;
    f.head.forEach((t, i) => { g.fillStyle = i === 0 && drawer.id === 'journal' ? 'rgba(38,36,31,.7)' : INK; typed(g, t, ML, 196 + i * 36, i === 1 && drawer.id === 'journal' ? `italic bold 28px ${TYPE}` : null); });
    y = 196 + f.head.length * 36;
    g.fillStyle = drawer.rule; g.fillRect(ML, y - 8, w - ML - MR, 3);
    stamp(g, drawer.stamp, w - MR - 150, y + 22, drawer.id === 'journal' ? 0.07 : -0.07);      // (under the header, clear of its words)
    y = headH(f);
  } else {
    g.font = `bold 20px ${TYPE}`; g.fillStyle = 'rgba(40,40,40,.6)'; g.fillText(f.title + ' (cont.)', ML, 52, w - ML - MR - 120);
    g.textAlign = 'right'; g.fillText('FILE ' + f.code, w - MR, 52); g.textAlign = 'left';
    g.fillStyle = 'rgba(40,40,40,.4)'; g.fillRect(ML, 64, w - ML - MR, 2);
    y = 132;
  }
  for (const l of lines) {
    const by = y + l.h - 12;
    if (l.kind === 'type') { g.font = BODY; g.fillStyle = INK; typed(g, l.t, ML, by); }
    else if (l.kind === 'head') { g.font = BOLD; g.fillStyle = INK; g.fillText(l.t, ML, by); g.fillRect(ML, by + 6, g.measureText(l.t).width, 2.5); }
    else if (l.kind === 'hand') { g.font = HANDF; g.fillStyle = BLUE; g.fillText(l.t, ML + 18, by); }
    else if (l.kind === 'sig') { g.font = `italic 44px ${HAND}`; g.fillStyle = BLUE; g.textAlign = 'right'; g.fillText(l.t, w - MR - 30, by + 4); g.textAlign = 'left'; }
    y += l.h;
  }
  // the foot: the page, and what comes next
  g.fillStyle = 'rgba(40,40,40,.4)'; g.fillRect(ML, 990, w - ML - MR, 2);
  g.font = `bold 22px ${TYPE}`; g.fillStyle = 'rgba(38,36,31,.75)';
  g.fillText(`page ${n + 1} of ${pages.length}`, ML, 1030);
  g.textAlign = 'right'; g.fillText(!last ? 'continued  ▸' : next ? 'END OF FILE · next  ▸' : 'END OF FILE', w - MR, 1030); g.textAlign = 'left';
  g.restore();
}
// A line typed, with anything blacked out drawn as a bar.
function typed(g, t, x, y, font) {
  if (font) g.font = font;
  if (!t.includes('█')) { g.fillText(t, x, y); return; }
  for (const part of t.split(/(█+)/)) {
    if (!part) continue;
    const pw = g.measureText(part.replace(/█/g, 'M')).width;
    if (part[0] === '█') { const c = g.fillStyle; g.fillStyle = '#111'; g.fillRect(x, y - 24, pw, 30); g.fillStyle = c; } else g.fillText(part, x, y);
    x += pw;
  }
}
function fitText(g, t, x, y, w, size) { let s = size; while (s > 22) { g.font = `bold ${s}px ${TYPE}`; if (g.measureText(t.replace(/█/g, 'M')).width <= w) break; s -= 2; } typed(g, t, x, y); }
// A rubber stamp, in red, a little crooked and a little patchy.
function stamp(g, text, x, y, rot) {
  g.save(); g.translate(x, y); g.rotate(rot); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `900 ${text.length > 9 ? 34 : 42}px "Stencil", "Impact", "Arial Black", sans-serif`;
  const tw = g.measureText(text).width + 34;
  g.strokeStyle = RED; g.lineWidth = 5; g.strokeRect(-tw / 2, -32, tw, 64); g.fillStyle = RED; g.fillText(text, 0, 2);
  g.globalCompositeOperation = 'destination-out'; let s = text.length * 31;
  for (let i = 0; i < 40; i++) { s = (s * 1103515245 + 12345) >>> 0; const a = (s % 1000) / 1000, b = ((s >>> 10) % 1000) / 1000; g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(-tw / 2 + a * tw, -32 + b * 64, 3 + a * 6, 2); }
  g.restore();
}

// The folder's cover, outside: manila, the drawer's name, TOP SECRET, his initial. (w by h: 512 by 709.)
export function drawCover(g, drawer, w, h) {
  g.fillStyle = '#d4b77a'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(120,90,40,.12)'; for (let i = 0; i < 60; i++) g.fillRect((i * 97) % w, (i * 61) % h, 3 + (i * 13) % 40, 1);
  g.fillStyle = 'rgba(90,60,20,.25)'; g.fillRect(0, 0, w, 8); g.fillRect(0, 0, 8, h);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#2b2418'; g.font = `bold 40px ${TYPE}`; g.fillText(drawer.label, w / 2, h * 0.3);
  g.font = `bold 22px ${TYPE}`; g.fillText('PROPERTY OF THE DIRECTOR', w / 2, h * 0.3 + 46);
  stamp(g, 'TOP SECRET', w / 2, h * 0.56, -0.08);
  g.font = `italic 64px ${HAND}`; g.fillStyle = BLUE; g.fillText('— D.', w / 2, h * 0.8);
}
// The inside of the cover: what is in the folder, a tick by each file read. read: a Set of file ids.
export function drawIndex(g, drawer, read, w, h, at) {
  g.fillStyle = '#e0c68e'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(120,90,40,.1)'; for (let i = 0; i < 60; i++) g.fillRect((i * 89) % w, (i * 53) % h, 3 + (i * 11) % 40, 1);
  g.fillStyle = 'rgba(90,60,20,.22)'; g.fillRect(w - 8, 0, 8, h);
  g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  g.fillStyle = '#2b2418'; g.font = `bold 30px ${TYPE}`; g.fillText(drawer.label, 40, 70);
  g.fillRect(40, 84, w - 80, 2);
  const n = drawer.files.length, step = Math.min(70, (h - 170) / n);
  drawer.files.forEach((f, i) => {
    const y = 140 + i * step, done = read.has(f.id);
    g.strokeStyle = '#2b2418'; g.lineWidth = 2.5; g.strokeRect(40, y - 26, 30, 30);
    if (done) { g.strokeStyle = BLUE; g.lineWidth = 5; g.beginPath(); g.moveTo(44, y - 12); g.lineTo(54, y); g.lineTo(74, y - 34); g.stroke(); }
    g.fillStyle = i === at ? '#000' : 'rgba(43,36,24,.8)'; g.font = `${i === at ? 'bold ' : ''}24px ${TYPE}`;
    let t = f.code + '  ' + f.title.replace(/^STUDY \d: /, '').replace(/^SUBJECT /, 'SUBJ. ');
    while (g.measureText(t).width > w - 110 && t.length > 8) t = t.slice(0, -2) + '…';
    typed(g, t.replace(/…+$/, '…'), 84, y);
  });
}
// The card in the brass holder on the drawer's front: its name, and a box for every file in it, filled once read.
export function drawLabel(g, drawer, read, w, h) {
  g.fillStyle = '#efe7d0'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#26241f';
  g.font = `bold ${drawer.label.length > 12 ? 34 : 40}px ${TYPE}`; g.fillText(drawer.label, w / 2, h * 0.36);
  const n = drawer.files.length, s = Math.min(26, (w - 40) / n - 6), x0 = w / 2 - (n * (s + 6) - 6) / 2;
  drawer.files.forEach((f, i) => { const x = x0 + i * (s + 6), y = h * 0.66; g.strokeStyle = '#26241f'; g.lineWidth = 2; g.strokeRect(x, y, s, s); if (read.has(f.id)) { g.fillStyle = BLUE; g.fillRect(x + 4, y + 4, s - 8, s - 8); } });
}

/** For the notebook's scrapbook (src/scrapbook.js): the first page of a file, as it lay in the folder. */
export function filePicture(id) {
  const e = ALL.find(a => 'dfile:' + a.file.id === id); if (!e) return null;
  const c = document.createElement('canvas'); c.width = PW; c.height = PH;
  drawPage(c.getContext('2d'), e.drawer, e.file, 0, false);
  return c;
}
