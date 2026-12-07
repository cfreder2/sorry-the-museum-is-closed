---
name: copy-review
description: Review the player-facing words in "Sorry, the Museum is Closed" for slop (literary filler, leaked internals, directions, hints that repeat a button, fake status, decoration) and propose plain rewrites. Use when asked to review the game's copy, words, captions, labels or text, or before landing work that adds on-screen lines.
---

# Copy review

The game's words were written by many helpers over many weeks. This skill finds the lines that read as written by a model, not a person, and proposes plain replacements. It **reports**: it changes nothing unless the owner asks for the fixes.

## What counts as copy

Count everything a player can read:
- toasts and callouts, through `src/words.js`;
- action cards and hints;
- button and menu labels;
- the HUD and the room names;
- show captions (`L.k.say`) and escapee lines (`spec.line`, `spec.back`);
- the notebook, reading cards and book cards;
- the Director's notes, staff notes, plates and signs (canvas text);
- settings, the title screen and `index.html`'s `<title>` and meta description.

Leave these out:
- code comments and file headers;
- painting titles, artist names and label text from the Art Institute's API (quote them as they are);
- the itch page, which another agent session owns.

The catalogue is `docs/ON-SCREEN-WORDS.md`: about 800 rows, one per line, each with an ID, the file, the channel and the trigger. Start there.

## The owner's rules (they outrank everything below)

1. **A few words.** A line says what just happened or what this is. "You're thrown out." is the model. It never explains how a system works.
2. **Never directions.** No "head for", "follow", "press E to", "drive in", or any key or route. The guide mouse and the action card do that. The only exception is inside a panel the player opened (`{ keep: true }`), and it has to be justified.
3. **Plain labels.** A button, tag, goal or menu item says what it does in plain words. Flavour belongs in story text (notes, the Director, room lines), never on controls.
4. **An 8-year-old must understand it,** reading alone, on first sight.
5. **Story canon.** The visitors look at art and copy it; they never steal. There are two aliens. Nothing says the crystals made the mice. See the memory "museum-story-lore".
6. **One line at a time.** Two lines that say one thing are one too many.

## Smells

For each smell, check the line itself and also what is around it: the same card, or the line before it.

**A. Leaked internals.** The player sees our process or our machinery: `show`, `escapee`, `living painting`, `guard`, `slice`, `build`, `shader`, `data`, `API`, `fetch`, `telemetry`, `feature`, `W123`, `mode`, `state`, `quiet works`, a file or feature id, "loading textures". Words that describe the code, not the world. Say what the player sees ("A chair is out."), not how we made it.

**B. Literary or performative voice.** This is the biggest smell here. Helpers write two or three pretty sentences where three plain words would do. Tells:
- personification for effect: "the room holds its breath", "the museum remembers", "the paintings are watching";
- portent: "something stirs", "secrets await", "if you listen closely", "not everything is as it seems";
- the formula "It's not X. It's Y.", or "not just X but Y";
- triads of fragments ("Quiet. Patient. Waiting.") and stacked em dashes;
- stock words: whisper, dance, tapestry, testament, echo, symphony, journey, magical, whimsical, breathtaking, immersive, delve, embark, unlock (as a verb for feelings), timeless, ethereal, hauntingly, gently (as a crutch), simply, truly, once more;
- rhetorical questions and trailing ellipses;
- "you feel…" or "you sense…": the line tells the player what to feel.

The fix is the plain fact, or nothing at all.

**C. A hint that repeats its control.** For example, a card titled "Drive" whose line says "Drive this car." Or a disabled button whose label is an instruction. Cut the hint and keep the label.

**D. Fake status.** A word for a normal, permanent state ("READY", "ONLINE", "ACTIVE"), or a HUD readout that tells the player nothing they can act on. Show a state only when it changes or matters.

**E. Decoration.** Emoji, ornament characters, or a small eyebrow tag over every heading. The HUD's place names are motivated, because they say where you are; an eyebrow that repeats the heading is not.

**F. Length and pile-ups.** A toast over about 8 words is suspect, and over 12 almost always wrong. So are two sentences where one will do, or three lines firing in one moment (the catalogue's "collisions" list).

**G. Inconsistent names.** One thing called two names (drone or quad, the Director or the curator, green lamp or scanner), or capitals that disagree. Pick the one the player meets first.

**H. Untrue or stale.** A line that promises what the game doesn't do, or describes an older version (a renamed room, a removed blaster, a count that changed).

## How to run it

1. **Scan.** Run `node .claude/skills/copy-review/scan.mjs`. It writes `scratch/copy-review.md` (the scratchpad works too) with the candidate rows, each tagged with the smells the rules caught. It also lists string literals in `src/` that look player-facing but are not in the catalogue. The scan is only a sieve: it misses voice and catches some false positives.
2. **Read in context.** For every candidate, and for a pass by eye over each file's rows, open the line where it lives. Ask the motivated question: **does the player need these words to understand what happened, what this is, or what this control does?** If not, the fix is CUT.
3. **Propose.** Give a rewrite in the game's own plain voice: short declaratives, present tense, concrete nouns. Good lines already in the game:
   - "You're thrown out."
   - "A chair is out."
   - "The moonlight is home."
   - "The herd gathers."
   - "The sea goes still."
   - "The whole world."

   Don't swap one flourish for another.
4. **Report.** Give a markdown table grouped by file: ID, where (file:line), the line as it is, smell letters, the rewrite (or CUT), and confidence. Put the 20 worst first, then the rest. Close with counts per smell and any names to make consistent across the game (G). Publish it as a page if the owner wants something to mark up.
5. **Apply, only when asked.**
   - Change the string at its source and the row in `docs/ON-SCREEN-WORDS.md`, keeping the same ID.
   - Keep `{ keep: true }` only where a panel truly needs a rule.
   - Put new code comments at the end of a line, never in the middle: lines pack several statements, and a mid-line `//` swallows the code after it.
   - Then bump `BUILD`, run `node tools/dev/stamp.mjs` and a boot test, and read the boot test's output for `error:` lines before pushing.

## Out of bounds

- Don't rewrite Art Institute label text, artists' names or titles.
- Don't add new lines while reviewing.
- Don't touch the itch kit (`~/Desktop/Sorry-the-Museum-is-Closed-itch`).
- Don't run the full test suite: targeted checks only, unless the owner asks.
