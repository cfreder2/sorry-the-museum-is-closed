# Open Library and the Internet Archive in a paid game

Checked 12 Dec 2026 against the official pages linked. Not legal advice. **UNCONFIRMED** marks what no official page
settled. Used by: `tools/books.mjs` (build time), `data/books.json`, `src/books.js`, `src/bookshop.js`, `src/bookview.js`.

## What the terms say

**Open Library data** (titles, authors, keys, cover ids): public domain / CC0. "Our catalog was created by the generous
donations of libraries who dedicated their data into the public domain" (<https://openlibrary.org/help/faq/using>);
"The Internet Archive does not assert any new copyright or other proprietary rights over any of the material in the Open
Library database" (<https://openlibrary.org/developers/licensing>). No attribution required.
API rules (<https://openlibrary.org/developers/api>): don't "use Open Library as a backend for high-traffic commercial
services"; no bulk metadata downloads (use the dumps); 1 request a second anonymous, 3 with a `User-Agent` naming the
app *and an email*; cache answers. Contact: openlibrary@archive.org.

**Covers** (<https://openlibrary.org/dev/docs/api/covers>): "intended for displaying covers on public facing websites and
not for bulk download"; display with a `src` pointing at covers.openlibrary.org; "do not crawl"; bulk copies only from the
archive.org items `covers_0000`–`covers_0014`; "a courtesy link back to Open Library is appreciated". That is a rule for
using their servers, **not a copyright licence**: cover art belongs to its publisher or artist. Whether showing covers in
a paid game is fair use is **UNCONFIRMED** (for a lawyer: *Kelly v. Arriba Soft*, *Perfect 10 v. Amazon*, and the
rights warranty in the Steamworks Distribution Agreement).

**Internet Archive reader** (`archive.org/embed/<id>`): the Terms of Use (<https://archive.org/about/terms.php>, text dated
2014; **UNCONFIRMED** that it is current) grant access "for scholarship and research purposes only", limited to
"noninfringing or fair use". IA counts a paid or ad-supported product giving the material away as commercial
(<https://help.archive.org/help/rights/>). Embedding works technically; no page allows or forbids it in a commercial
product (**UNCONFIRMED**). "Borrowable" books are in-copyright scans lent under controlled digital lending, which
*Hachette v. Internet Archive* (2d Cir. 2024; IA did not appeal) held is not fair use, and titles are withdrawn when
publishers ask.

## What the game does (from build .251)

| Feature | Web (free) | Desktop (paid) | Why |
|---|---|---|---|
| Book data in `data/books.json`, built by `tools/books.mjs` | yes | yes | CC0. The tool's User-Agent now names Snabbles Games and dev@snabblesgames.com. |
| Covers, hot-linked from covers.openlibrary.org | yes | **no**: the cloth binding with its title in gilt | Allowed for display, but the art is the publishers'. Free web: as Open Library intends. Paid: not until a lawyer or Open Library says yes. |
| Covers bundled offline | no | no | Copying and selling third-party art. Public-domain covers (pre-1931 US) only, from the `covers_*` dumps, if ever. |
| Reader, public-domain scans | in-game | opens in the player's browser | IA's terms say scholarship and research; a link out keeps the paid game from hosting it. |
| Reader, borrowable (in-copyright) scans | **no** | **no** | *Hachette*. The book's Open Library page is linked instead. |

## Open questions

- Ask openlibrary@archive.org (from dev@) for a written OK to show hot-linked covers in a paid game. If they say yes,
  the desktop build can show covers when online.
- Have the IP lawyer look at cover thumbnails as fair use, alongside the rest of `docs/COMMERCIAL-RELEASE.md`.
