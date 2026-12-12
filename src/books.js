// Real books about the works on view, from Open Library (openlibrary.org).
//
// tools/books.mjs asks Open Library, once, by hand, for books on the artists the game hangs and on the
// periods and places their works come from, and saves the good matches in data/books.json; tools/bookmore.mjs adds what
// can be read of each (an Internet Archive copy) and its length, and writes data/booknotes.json, what each one is about. While the game
// runs, Open Library is asked for a book's cover, only when that book is in front of you (the reading room's
// display, a card, the notebook's reading page); and, for a maker the file has no book on, once a look at
// their work has lasted a few seconds, its search (src/bookslive.js: the name alone, cached, rate-limited).
// data/books.json itself is only asked for once something wants it.
//
// The same module runs in node (the tool reads TOPICS and the name rules from here) and in the browser.

// A period, a place or a kind of thing a work belongs to. `q` (and `q2` if that finds too few) is what Open Library is asked; a book is
// kept only if its title matches `title`; a work is about the topic if `match` finds its style, maker,
// type or gallery ("style|maker|type|gallery"). The first topic that matches a work is the one used.
export const TOPICS = [
  { id: 'thorne', name: 'The Thorne Miniature Rooms', q: 'Thorne miniature rooms', title: /thorne|miniature rooms/i, match: /Miniature room|Narcissa Thorne/i },
  { id: 'ukiyoe', name: 'Japanese prints', q: 'subject:"Ukiyoe"', title: /ukiyo|floating world|japanese (colou?r |woodblock )?prints|woodblock/i, match: /Japan[^|]*\|[^|]*\|Print/i },
  { id: 'egypt', name: 'Ancient Egyptian art', q: 'subject:"Art, Egyptian"', title: /egypt/i, match: /egypt|\bkingdom\b|ptolemaic|dynasty|predynastic|intermediate period|coptic/i },
  { id: 'etruscan', name: 'Etruscan art', q: 'subject:"Art, Etruscan"', q2: 'title:etruscan subject:"Art"', title: /etrusc/i, match: /etrusc/i },
  { id: 'greek', name: 'Ancient Greek art', q: 'subject:"Art, Greek"', title: /greek|greece/i, match: /Ancient Greek|\bgreek\b|high classical|late classical|archaic|hellenistic|attic|red-figure|corinthian|geometric|cycladic|cypriote|gnathian|orientalizing|south italian|campanian/i },
  { id: 'roman', name: 'Ancient Roman art', q: 'subject:"Art, Roman"', title: /\broman\b|\brome\b/i, match: /Ancient Roman|\broman\b|imperial|antonine|hadrianic/i },
  { id: 'chinese', name: 'Chinese art', q: 'subject:"Art, Chinese"', title: /chin/i, match: /chinese|china/i },
  { id: 'japanese', name: 'Japanese art', q: 'subject:"Art, Japanese"', title: /japan/i, match: /japan/i },
  { id: 'korean', name: 'Korean art', q: 'subject:"Art, Korean"', q2: 'title:"Korean art"', title: /korea/i, match: /korea/i },
  { id: 'himalayan', name: 'Himalayan art', q: 'subject:"Art, Tibetan"', title: /tibet|himalaya/i, match: /himalaya|nepal|tibet|mongolia/i },
  { id: 'india', name: 'The art of India', q: 'subject:"Art, Indic"', title: /india/i, match: /south asian|india|pakistan/i },
  { id: 'seasia', name: 'Art of Southeast Asia', q: 'subject:"Art, Southeast Asian"', title: /southeast asia|khmer|angkor|thai|cambodia/i, match: /southeast asian|khmer|siamese|angkor|thailand|burma|indonesia/i },
  { id: 'islamic', name: 'Islamic art', q: 'subject:"Islamic art"', title: /islam/i, match: /islamic|turkish|iznik|rhodian|türkiye|bukhara|uzbekistan|syria|sultanabad|fostat|morocco|algeria/i },
  { id: 'african', name: 'African art', q: 'subject:"Art, African"', title: /africa/i, match: /yoruba|bankoni|\bvili\b|bamileke|dogon|tellem|luluwa|nguni|zulu|\bkuba\b|\bfang\b/i },
  { id: 'americas', name: 'Art of the ancient Americas', q: 'subject:"Indian art" pre-Columbian', title: /pre-?columbian|ancient americas|maya|aztec|mesoamerica|andes|andean/i, match: /maya|mexica|aztec|jalisco|teotihuac|moche|south american|Aj Maxam/i },
  { id: 'medieval', name: 'Medieval art', q: 'subject:"Art, Medieval"', title: /medieval|middle ages|gothic/i, match: /12th century|13th century|14th century|medieval|byzantine|twelfth|thirteenth|fourteenth/i },
  { id: 'renaissance', name: 'Renaissance art', q: 'subject:"Art, Renaissance"', title: /renaissance/i, match: /renaissance|mannerism|15th century|16th century|fifteenth|sixteenth/i },
  { id: 'baroque', name: 'Baroque art', q: 'subject:"Art, Baroque"', title: /baroque/i, match: /17th century|seventeenth|\bbaroque|flemish|dutch/i },
  { id: 'rococo', name: 'Eighteenth-century art', q: 'subject:"Art, Rococo"', title: /rococo|eighteenth[- ]century|18th[- ]century/i, match: /18th century|eighteenth|rococo|chinoiserie/i },
  { id: 'neoclassicism', name: 'Neoclassicism', q: 'subject:"Neoclassicism (Art)"', title: /neo-?classic/i, match: /neoclassic|empire/i },
  { id: 'realism', name: 'Realism', q: 'subject:"Realism in art" subject:"Painting"', q2: 'subject:"Barbizon school"', title: /realis|barbizon/i, match: /realism|barbizon/i },
  { id: 'postimpressionism', name: 'Post-Impressionism', q: 'subject:"Post-impressionism (Art)"', title: /post-?impressionis/i, match: /post-impressionism|pointillism/i },
  { id: 'impressionism', name: 'Impressionism', q: 'subject:"Impressionism (Art)"', title: /impressionis/i, match: /impressionism/i },
  { id: 'american', name: 'American art', q: 'subject:"Art, American"', q2: 'title:"American painting"', title: /\bameric/i, match: /hudson river|luminism|\|Gallery (16\d|17[0-5]|26[2-9]|27[0-3])$/i },
  { id: 'c19', name: 'Nineteenth-century art', q: 'subject:"Art, Modern" nineteenth century', title: /nineteenth[- ]century|19th[- ]century/i, match: /19th century|nineteenth|aestheticism|pre-raphaelite|gothic revival|romanticism|hudson river/i },
  { id: 'modern', name: 'Modern art', q: 'subject:"Modern Art"', q2: 'title:"modern art" subject:"Art, Modern"', title: /modern art|modernism|twentieth[- ]century art|20th[- ]century art/i, match: /modernism|20th century|21st century|cubism|surrealism|expressionism|abstract|contemporary/i },
  { id: 'armor', name: 'Arms and armour', q: 'subject:"Armor"', title: /armou?r/i, match: /\|(Armor|Arms)\|/i },
  { id: 'decorative', name: 'European decorative arts', q: 'subject:"Decorative arts" subject:"History"', q2: 'subject:"Porcelain, European"', title: /decorative arts|porcelain|furniture|silver|interiors/i, match: /\|(Decorative Arts|Ceramics|Furniture|Metalwork|Glass)\|/i },
  { id: 'prints', name: 'Prints and drawings', q: 'prints printmaking history', q2: 'subject:"Engraving" subject:"History"', title: /\b(prints|printmaking|etchings|engravings|woodcuts|lithographs)\b/i, match: /\|(Print|Drawing and Watercolor)\|/i },
  // Not about any one work: for the reading room's display.
  { id: 'aic', name: 'The Art Institute of Chicago', q: 'subject:"Art Institute of Chicago"', title: /art institute/i, match: /$^/ },
];


// ---------------------------------------------------------------- who a book is about
// The museum names a maker as a person ("Claude Monet"), as a person qualified ("Follower of Peter Paul Rubens", "Circle of
// Donatello": the books are on the master), as a people ("Dogon", "Moche": a book on them is a book on the work), or only as a
// place and a time ("French School", "Venetian", "Ancient Egyptian": those are left to the topics). makerOf gives the name a
// book is looked up by, or '' for none. data/books.json keys its makers by it.
const QUAL = /^(?:Follower|Circle|School|Workshop|Studio|Style|Imitator|Manner|Attributed|Copy|After)(?: of| to)?\s+/i;
const NOT_MAKER = /^(?:Ancient|Probably|Possibly|Northern|Southern|Eastern|Western|Central)\b|\b(?:School|Manufactory|Company|Workshop|Factory|Pottery|Studio|Unknown|Architects?|Inc\.|Ltd|Monogrammist)\b|^(?:the )?Master\b|\bPainter$| & |^(?:Spanish|German|Italian|French|Islamic|Siamese|Khmer|Flemish|Dutch|English|American|Netherlandish|Austrian|Japanese|Chinese|Korean|British|Belgian|Tuscan|Venetian|Cretan|Byzantine|Guatemalan|Edo|Roman|Greek|Etruscan|Egyptian|Persian|Indian|Tibetan|Nepalese|Mughal|Coptic|Sienese|Florentine|Lombard|Umbrian|Bohemian|Swiss|Russian|Mexican|Peruvian|Iranian|Turkish|Syrian|Moroccan|Unidentified)$/i;
export function makerOf(a) {
  let n = String(a || '').replace(/\s*\(.*?\)\s*/g, ' ').replace(/[,;]\s*$/, '').replace(/\s+/g, ' ').trim();
  for (let i = 0; i < 2 && QUAL.test(n); i++) n = n.replace(QUAL, '').replace(/^the /i, '');      // ("Follower of the Master of ...": no one to look up)
  return !n || NOT_MAKER.test(n) || /^\W|\?/.test(n) ? '' : n;
}

/** The word a book about this maker must have in its title or subjects (a surname, or what they were called). */
export function surname(name) {
  const called = /called (.+)$/i.exec(name); if (called) return called[1].trim();
  let n = name.replace(/\s*\(.*?\)\s*/g, ' ').replace(/^(Sir|Saint|St\.) /i, '').replace(/,\s*$/, '').trim();
  const special = { 'Francisco José de Goya y Lucientes': 'Goya', 'Hilaire Germain Edgar Degas': 'Degas', 'Rembrandt van Rijn': 'Rembrandt', 'Kitagawa Utamaro': 'Utamaro', 'Katsushika Hokusai': 'Hokusai', 'Utagawa Hiroshige': 'Hiroshige', 'Narcisse Virgile Diaz de la Peña': 'Diaz' };
  if (special[n]) return special[n];
  const of = /^(.+?) of [A-Z]/.exec(n); if (of) n = of[1];      // (Joseph Wright of Derby is Wright; Olowe of Ise, Olowe)
  // the last word, which is what a title uses (Gogh in Van Gogh, Toulouse-Lautrec), past any "the Elder"
  const w = n.split(/\s+/).filter(x => !/^(the|Elder|Younger|Jr\.?|II|III)$/i.test(x));
  return w[w.length - 1] || n;
}
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
export const nameKey = norm;

// ---------------------------------------------------------------- what makes a book worth showing
// The same rules for the books chosen by hand (tools/books.mjs) and those asked for live (src/bookslive.js). A book is kept
// only if it has a cover, an English edition, a title that is not a blank notebook or a colouring book, an art subject, and
// (for a maker) their name in its title or subjects; fiction is left out. A general book on a period or place says what
// it is about in its title.
export const OL_FIELDS = 'key,title,author_name,first_publish_year,publish_year,cover_i,subject,edition_count,language';
const JUNK = /journal|notebook|planner|diary|calendar|colou?ring|sticker|postcard|puzzle|sketch ?book|composition|password|lined|blank|wall art|poster|greeting|address book|untitled|activity|paint by|jigsaw|important information|\bcards?\b|bookmark|fiction|novels?|poems|poetry|[|{}[\]<>]|\?\?/i;
const FICTION = /fiction|novel|poetry|drama|romance|comic/i;
const FOREIGN = /\b(et|les|le|des|der|das|und|mit|avec|mon|son|sa|mondo|degli|della|delle|dei|del|dell|lo|il|gli|nel|sur|pour|une|ein|eine|im|vom|zur|zum|du|e|och|kunst|peinture|pittura|arte|malerei|gusto|cl[aá]sico|y)\b|\b[dl]'/i;      // (a title in another language, though an English edition exists)
const ABOUT_ART = /\b(art|arts|artists?|paintings?|painters|sculpture|prints?|printmaking|drawings?|etchings?|engravings?|woodcuts?|ceramics|armou?r|arms|furniture|porcelain|decorative|architecture|rooms|crafts|floating world|masterpieces|treasures|antiquities|baroque|rococo|renaissance|impressionis\w*|realis[mt]\w*|neo-?classic\w*|modernism|interiors|scepter)\b/i;
const ARTY = /\bart|paint|artist|exhibit|catalog|print|sculpt|drawing|criticism|ukiyo|museum|illustrat|antiquit|ceramic|pottery|porcelain|armou?r|arms|decorative|architect|miniature|engrav|etching|woodcut|bronze|archaeolog|furniture|lithograph|watercolou?r|portrait/i;

const hasWord = (text, w) => new RegExp(`(^|[^a-z0-9])${norm(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^a-z0-9])`).test(norm(text));
// A book on a surname is on this maker only if their first name is in it too (Henry Moore is not Edward C. Moore): in its title or
// subjects, or as its author ("Monet (1840-1926)", by Claude Monet). A name "called" something has nothing more to check.
function called(name, doc, text, must) {
  const words = norm(name).replace(/^(sir|saint|st\.) /, '').split(/\s+/), first = words[0];
  if (words.length < 2) return hasWord(String(doc.title || ''), must);      // (one name, Titian or Dogon: in the title itself, not only a subject: "Maya" is also Maya Angelou)
  if (/called/.test(name) || first === norm(must) || first.length < 3) return true;
  if (hasWord(text, first) || (doc.author_name || []).some(a => hasWord(a, first) && hasWord(a, must))) return true;
  // Or the title has the surname with no other first name before it ("Piazzetta", "Painters of Holland: Ruisdael, Hobbema"; not "Henry Moore").
  const tw = String(doc.title || '').split(/\s+/), i = tw.findIndex(x => norm(x).replace(/[^a-z0-9-]/g, '') === norm(must).split(' ')[0]);
  if (i < 0 || !/^[A-ZÀ-Ý]/.test(tw[i])) return false;      // (a name, not "the court" for Jean de Court)
  const before = tw[i - 1] || '';
  return !before || /[,:;.)]$/.test(before) || !/^[A-ZÀ-Ý]/.test(before) || words.includes(norm(before));
}
// Books that pass every rule above and still are not on the maker (a namesake, another artist, a designer for the firm).
const NOT_ABOUT = { maya: /maya (lin|angelou)/i, kuba: /küba/i, ginori: /gio ponti/i, francis: /bentley/i, zurbaran: /juan gris/i, eckersberg: /kertész/i };      // (by the surname looked for)
/** Should this Open Library search result be shown? must: the maker's surname; name: their whole name; title: a topic's title rule. */
export function keepBook(doc, { must = null, title = null, name = '' } = {}) {
  const t = String(doc.title || '').trim(), subj = (doc.subject || []).join(' | ');
  const own = new Set(norm(name).split(/\s+/)), bare = name ? norm(t).split(/\s+/).filter(x => !own.has(x)).join(' ') : t;      // (the "der" of "Van der Weyden" is his name, not a German title)
  if (!doc.cover_i || !doc.key || !/^\/works\/OL\d+W$/.test(doc.key)) return false;
  if (t.length < 3 || t.length > 90 || JUNK.test(t) || FOREIGN.test(bare)) return false;
  if (!(doc.language || []).includes('eng')) return false;
  if (FICTION.test(subj) && !/juvenile literature|criticism/i.test(subj)) return false;
  if (!ARTY.test(subj) && !ARTY.test(t)) return false;
  if (must && !hasWord(t + ' | ' + subj, must)) return false;
  if (must && NOT_ABOUT[norm(must)] && NOT_ABOUT[norm(must)].test(t)) return false;      // (the surname as a word: "Yi" is not in "Yiddish")
  if (must && name && !called(name, doc, t + ' | ' + subj, must)) return false;
  if (title && (!title.test(t) || !ABOUT_ART.test(t))) return false;
  return true;
}
/** How good a kept book is: much reprinted, the maker in its title, not for children, not ancient. */
export const bookScore = (doc, must) => Math.log2((doc.edition_count || 1) + 1) * 2 + (must && norm(doc.title).includes(norm(must)) ? 3 : 0)
  - (/juvenile/i.test((doc.subject || []).join(' ')) ? 2.5 : 0) + ((doc.first_publish_year || 0) > 1950 ? 0.5 : 0);
// The year it first came out. Open Library's first_publish_year is sometimes a stray (1649 for a book of 1951), so years before
// 1850 are not believed, nor 1900 (a common stand-in for "not known"); then the earliest edition after that, or no year at all.
const yearOf = d => { const ys = [d.first_publish_year, ...(d.publish_year || [])].filter(y => y >= 1850 && y !== 1900 && y <= new Date().getFullYear()); return ys.length ? Math.min(...ys) : 0; };
export const titleKey = t => norm(t).replace(/^(the|a|an) /, '').replace(/[^a-z0-9]+/g, ' ').trim();
// "Pollock, Griselda." -> "Griselda Pollock"; the maker themselves (catalogues name them as author) only if no one else is named.
function authorOf(doc, maker) {
  const names = (doc.author_name || []).map(n => n.replace(/\.$/, '').trim()).filter(Boolean);
  const flip = n => (/^[^,()]+, [^,()]+$/.test(n) && !/\b(inc|ltd|museum|institute|gallery|society)\b/i.test(n) ? n.split(', ').reverse().join(' ') : n).replace(/ undifferentiated$/, '');
  const own = n => maker && (norm(flip(n)) === norm(maker) || norm(n).includes(norm(surname(maker))));
  const other = names.find(n => !own(n));
  const a = other ? flip(other) : names.length ? (maker ? maker.replace(/\s*\(.*?\)/g, '') : flip(names[0])) : '';
  return (names.length > 2 && other ? a + ' and others' : a).replace(/\s+\.\s+/g, ' ');      // ("Andre . Leclerc")
}
/** A kept search result as data/books.json stores it: [title, author, first published, cover id]. */
export const bookRow = (doc, maker) => [String(doc.title).trim().replace(/\s+/g, ' '), authorOf(doc, maker), yearOf(doc), doc.cover_i];
/** The best n books from one search's results, each { k, t, a, y, c }: on a maker (must: their surname; books with it in the title first), or on a topic (title: its title rule). */
export function bestBooks(docs, n, maker, must, title = null) {
  const named = d => (must ? norm(d.title).includes(norm(must)) : false);
  const good = (docs || []).filter(d => keepBook(d, { must, title, name: maker || '' })).sort((a, b) => (named(b) - named(a)) || (bookScore(b, must) - bookScore(a, must)));
  const out = [], titles = new Set();
  for (const d of good) {
    const tk = titleKey(d.title); if (titles.has(tk)) continue; titles.add(tk);
    const [t, a, y, c] = bookRow(d, maker); out.push({ k: d.key.slice(7), t, a, y, c });
    if (out.length >= n) break;
  }
  return out;
}

// ---------------------------------------------------------------- in the browser
// The desktop builds (app://museum/, the ones that are sold) show no covers from Open Library: the art on a cover is its
// publisher's, and Open Library lets websites show it, which is not a licence (docs/OPEN-LIBRARY.md). Each book keeps its
// cloth binding there. Nor do they ask Open Library for books while playing (src/bookslive.js).
export const APP = typeof location !== 'undefined' && location.protocol === 'app:';
export const coverUrl = (b, size = 'M') => (!APP && b && b.c ? `https://covers.openlibrary.org/b/id/${b.c}-${size}.jpg?default=false` : '');
export const bookUrl = b => `https://openlibrary.org/works/${b.k}`;

let data = null, asked = null;
const found = new Map();      // maker or topic key -> books asked of Open Library while playing (src/bookslive.js), for those data/books.json has none on
/** data/books.json, fetched the first time anything asks for it (and only then). Resolves to null if it cannot be had. */
export function loadBooks() {
  if (!asked) asked = fetch(new URL('../data/books.json', import.meta.url)).then(r => (r.ok ? r.json() : null)).then(d => {
    if (!d || !d.books) return null;
    // (ia, ac, p: a copy on the Internet Archive to read or preview, whether it is 'public' or 'borrowable', its pages: tools/bookmore.mjs)
    const book = k => { const b = d.books[k]; return b ? { k, t: b[0], a: b[1], y: b[2], c: b[3], ia: b[4] || '', ac: b[5] || '', p: b[6] || 0 } : null; };
    const list = ks => (ks || []).map(book).filter(Boolean);
    const artists = new Map(Object.entries(d.artists || {}).map(([n, ks]) => [norm(n), list(ks)]));
    const topics = new Map(Object.entries(d.topics || {}).map(([id, ks]) => [id, list(ks)]));
    data = { artists, topics, all: Object.keys(d.books).map(book) };
    return data;
  }).catch(() => null);
  return asked;
}
/** data/booknotes.json (a few lines on what each book is: tools/bookmore.mjs), fetched the first time a book is opened. Resolves to a Map, empty if it cannot be had. */
let notes = null;
export function loadNotes() {
  if (!notes) notes = fetch(new URL('../data/booknotes.json', import.meta.url)).then(r => (r.ok ? r.json() : null)).then(d => new Map(Object.entries((d && d.notes) || {}))).catch(() => new Map());
  return notes;
}
/** The Internet Archive's reader for a public-domain book's copy, to embed in the free web build, or ''. A lent copy is never
 *  offered (it is an in-copyright scan: Hachette v. Internet Archive, 2024), and the desktop builds link out instead (readUrl). */
export const previewUrl = b => (!APP && b && b.ia && b.ac === 'public' ? `https://archive.org/embed/${encodeURIComponent(b.ia)}` : '');
/** The same public-domain copy on the Internet Archive's own site, opened in the player's browser, or ''. */
export const readUrl = b => (b && b.ia && b.ac === 'public' ? `https://archive.org/details/${encodeURIComponent(b.ia)}` : '');
/** Has data/books.json come? */
export const booksReady = () => !!data;
/** Books found live for a maker ('a:' + nameKey) or a topic ('t:' + id) (src/bookslive.js keeps them). */
export function addFound(key, books) { if (books && books.length) found.set(key, books); }

/** The topic a work belongs to, or null. */
export function topicOf(w) {
  const s = `${w.s || ''}|${w.a || ''}|${w.k || ''}|${w.g || ''}`;
  return TOPICS.find(t => t.match.test(s)) || null;
}
/** The books on a work's maker (saved, or found live), and on its topic. Needs loadBooks() to have finished. */
export function makerBooks(w) { const m = makerOf(w && w.a), key = norm(m); return !m || !data ? [] : data.artists.get(key) || found.get('a:' + key) || []; }
export function topicBooks(id) { return !id || !data ? [] : (data.topics.get(id) || []).length ? data.topics.get(id) : found.get('t:' + id) || []; }
/** Does a work want a book looked for live: a maker with none saved, or else a topic with none? Returns { key, name, topic } or null. */
export function wanting(w) {
  if (!data || !w) return null;
  const m = makerOf(w.a), key = norm(m);
  if (m && !data.artists.has(key)) return found.has('a:' + key) ? null : { key: 'a:' + key, name: m };
  const t = topicOf(w);
  if (!m && t && !(data.topics.get(t.id) || []).length) return found.has('t:' + t.id) ? null : { key: 't:' + t.id, name: t.name, topic: t };
  return null;
}
/** Up to n books about a work: on its maker first, then on its period or place. Needs loadBooks() to have finished. */
export function booksFor(w, n = 2) {
  if (!data || !w) return [];
  const out = [], seen = new Set(), add = b => { if (b && !seen.has(b.k) && out.length < n) { seen.add(b.k); out.push(b); } };
  for (const b of makerBooks(w)) add(b);
  const t = topicOf(w);
  if (out.length < n && t) for (const b of topicBooks(t.id)) add(b);
  return out;
}
