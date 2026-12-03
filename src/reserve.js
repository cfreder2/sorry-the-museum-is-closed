// Paintings from the museum's stores: public-domain paintings the Art Institute owns but does not have on view, hung in the
// rooms that would otherwise have no painting at all (with the works still in copyright switched off, most of the Modern
// Wing would hold only a few borrowed pots and prints). Every room in the game should have a painting that could one day be
// given a life (src/life/); a room listed here gets one, or two or three if it is big, whatever else hangs there tonight.
//
// The works are asked for by id from the museum's API (src/collection.js, fetchLive), public domain only, and saved with
// the game like the rest; each is hung on wall nothing else has claimed (plan.js, fromStore), so nothing already hung moves.
// Its label says it is not on view at the museum. One the museum puts on view again hangs in its own gallery instead, as any
// other work does, and the room here goes without it. Chosen to suit the room where the stores have something that does:
//   Modern Wing: the most modern public-domain paintings the museum has (1886-1937): Matisse, Van Gogh, Kandinsky, Marc,
//     Modigliani, Pascin, Gauguin, Sérusier and Cross on the third floor, where the museum shows its European modernists;
//     Hartley, Pippin, Rousseau, Toulouse-Lautrec, Puvis de Chavannes and the Impressionists and Americans on the first and
//     second.
//   The reading room: a philosopher, and a woman with a book.
//   Asian galleries: Chinese hanging scrolls among the Chinese bronzes and tomb figures; Korean Buddhist painting and a
//     Joseon banquet screen; Japanese screens, a Buddhist scroll or two and Ike Taiga; Indian court painting with the Hindu
//     sculpture; Tibetan thangkas with the Himalayan; Persian and Mughal pages with the Islamic ceramics.
//   Ancient Mediterranean: no painting from antiquity in the stores but one Egyptian funerary papyrus (Gallery 57). The
//     Greek and Roman rooms get the antique as later painters saw it: Apollo and Phaeton, the Judgement of Paris, Alexander
//     at the tomb of Cyrus, artists drawing the antique in Rome, Caesar's death, a ruined arch.
//   Textiles: a painted textile from Peru; a court lady's embroidered gown.
//   Prints and drawings (Galleries 124-127): oil studies and sketches (Bonheur's Horse Fair, Sargent, Whistler, Eakins).
//   The Thorne Miniature Rooms: a small American portrait of about 1840, of the time of several of the rooms, small enough
//     to hang between their windows.
//   The Grand Staircase: three Chicagoans who made the museum: Bertha Palmer, Arthur Jerome Eddy, Charles L. Hutchinson.
// The lower-level galleries and Regenstein Hall show what they borrow from their neighbours, so theirs are mismatched.
export const RESERVE = {
  // The Grand Staircase and the main building's first floor
  G200: [81576, 8958, 39690],        // Zorn, Mrs. Potter Palmer; Whistler, Arthur Jerome Eddy; Melchers, Charles Lawrence Hutchinson
  'F1-library': [111428, 61158],     // Heraclitus, the Weeping Philosopher; Erastus Salisbury Field, Woman with a Green Book
  'F1-regenstein': [61665, 28167],   // Zurbarán, Saint Romanus of Antioch and Saint Barulas; Barent Fabritius, Rebecca Welcomed by Abraham
  // Arts of Asia
  G101: [160017],                    // Mahamayuri Vidyaraja (Liao dynasty)
  G101A: [147005, 80720],            // Arhat Vanavasin; Hua Ziyou, Bathing of the Buddha Festival
  G102: [86374],                     // The Bodhisattva Seishi (Kamakura period)
  G103: [12032],                     // Kasuga Deer Mandala
  G104: [117201],                    // Daruma
  G105: [36610, 78290],              // Joyous Banquet of Guo Ziyi (Joseon screen); Ksitigarbha Bodhisattva with Assembly
  G107: [185222],                    // Ike Taiga, Group Pilgrimage to the Jizo Nun
  G108: [158485],                    // Kano Yasunobu, Monkey Trainers and Scenes of Chinese Life
  G109: [127644, 11272],             // Tosa Mitsuoki, Autumn Maples with Poem Slips; Maize and Cockscombs
  G130: [140599],                    // Zhang Yin, Mansion by the River
  G131: [26087],                     // Leng Mei, Woman Fantasizing
  G132: [61483],                     // Wang Meng, Quiet Life in a Wooded Glen
  G133: [13954, 13956],              // Xia Kui, Visiting Dai Kui on a Snowy Night; Watching the Waterfall
  G134e: [50983],                    // Yuan Jiang, Viewing Plum Blossoms with Warm Wine
  G135: [46423, 46472],              // Ren Yi, The Five Virtues; Xugu, Wisteria and Goldfish
  G140: [142526, 144397],            // Milarepa on Mount Kailash; The Medicine Buddha with His Mandala Retinue
  G141: [210513, 191323],            // Holi Festival in a Walled Garden; Maharao Guman Singh Riding an Elephant in Procession
  G142: [210511, 49195],             // A Monumental Portrait of a Monkey; Ghasi, Maharana Bhim Singh in Procession
  G143: [76869, 92975, 210482],      // Royal Horse Inspection; King Anushirwan and the Owls; I'timad-ud-Daula's Tomb at Agra
  // Ancient Mediterranean and Egypt
  G150: [20155, 12876],              // Rottmayr, Apollo Granting Phaeton Permission to Drive the Chariot of the Sun; Diana and Endymion
  G151: [50314],                     // Jan van der Straet, The Judgement of Paris
  G152: [100060],                    // Valenciennes, Alexander at the Tomb of Cyrus the Great
  G154: [30368, 47599],              // Style of Hubert Robert, Colonnade and Gardens of the Medici Palace (drawing the antique in Rome); Workshop of Apollonio di Giovanni, The Assassination and Funeral of Julius Caesar
  G160: [100061, 16376],             // Valenciennes, Mount Athos Carved as a Monument to Alexander; Guardi, Ruined Archway
  G57: [805],                        // Funerary Papyrus of Tayuhenutmut
  G61: [22153],                      // Sargent, Water Carriers on the Nile
  // Textiles
  G58: [75974],                      // Follower of Antonis Mor, Portrait of a Court Lady (her embroidered gown)
  G59: [237551],                     // Chancay, Painted Textile
  // Prints and drawings: studies in oil
  G124A: [93781],                    // Rosa Bonheur, Study for The Horse Fair
  G124B: [145807],                   // Sargent, Thistles
  G125: [220730],                    // Durand, Study of Rocks in Pearson's Ravine
  G126: [3551],                      // Whistler, Study for the portrait of Thomas Carlyle
  G127A: [28860, 16558],             // Eakins, Study for "William Rush Carving"; Watts, A Lamplight Study: Herr Joachim
  G127B: [145808],                   // Sargent, Study of Two Bedouins
  // European painting and decorative arts, second floor
  G203: [25781, 16156],              // Botticini, Virgin and Child with Two Angels; Giovanni di Paolo, Saint John the Baptist Entering the Wilderness
  G204: [111872, 80533],             // Workshop of Titian, Doge Andrea Gritti; Genoese, Nobleman
  G214: [87763],                     // English, Henry VIII, Elizabeth I, and Edward VI (under the Cassiobury overmantel)
  G230: [64029, 19333],              // Jan Brueghel the Elder, Bouquet of Flowers; Barbieri, Kitchen Still Life
  G234: [111059],                    // Juan de Zurbarán, Flowers and Fruit in a Porcelain Bowl
  G234e: [94126],                    // Oudry, Still Life with Monkey, Fruits, and Flowers (beside the Meissen monkey band)
  G235: [70118],                     // Loth, Old Man Lighting a Pipe (under the chandelier)
  // Arts of Africa
  G227: [185651],                    // Central Ethiopia, Triptych
  // American art
  G262: [81564, 100829],             // Eastman Johnson, Husking Bee, Island of Nantucket; Heade, Magnolias on Light Blue Velvet Cloth
  G263: [111377, 55706],             // Harnett, For Sunday's Dinner; Ammi Phillips, Cornelius Allerton
  G264: [72801],                     // Twachtman, Icebound
  // The lower level
  G1: [16545],                       // Ranger, Brooklyn Bridge
  G2: [46435],                       // Ren Yi, Mandarin Ducks and Lotus
  G3: [46487],                       // Xugu, Plum, Pine, and Bamboo
  G4: [103302],                      // Li Shizhuo, Landscape: Beautiful Scenery Frozen in Mist
  G10: [260764, 90906],              // Bingham, Mississippi Fisherman; Guy, The Squirrel
  G11: [61108],                      // School of William Matthew Prior, Woman in a Blue Dress (small, to hang between the windows)
  G24: [105474],                     // Houses on the Fox River, Illinois
  // The Modern Wing, first floor
  'MW1-aisle': [80475, 117700, 118979],     // Lawson, Ice-Bound Falls; Frieseke, On the Bank; Hassam, El Zocodover, Toledo
  G183a: [159770],                   // Forain, In the Wings
  G183: [65908],                     // Hartley, The Dark Mountain
  G183b: [121377],                   // Arthur Wesley Dow, Boats at Rest
  G186: [111632],                    // Maufra, Douarnenez in Sunshine
  G188: [65930],                     // Hartley, Still Life No. 15
  G191: [71573],                     // Potthast, A Holiday
  G199: [86998],                     // Monet, Sandvika, Norway
  // second floor
  G283: [16542, 81551],              // Monet, The Customs House at Varengeville; Pissarro, The Place du Havre, Paris
  G284: [66144, 64489],              // Sorolla, Rocks at the Lighthouse, Biarritz; Henri, Young Woman in Black
  G285: [222003, 25872],             // Philipsen, Les Oies; Twachtman, The White Bridge
  G286: [60294],                     // Hassam, New York Street
  G289: [64724],                     // Inness, The Home of the Heron
  G291: [90207],                     // Hartley, Movement No. 10
  G292: [65937],                     // Hartley, Landscape No. 3, Cash Entry Mines, New Mexico
  G293: [65925],                     // Hartley, The Last of New England—The Beginning of New Mexico
  G294: [65940],                     // Hartley, Still Life No. 3
  G295: [111617],                    // Pippin, Cabin in the Cotton
  G296: [68433],                     // Rousseau, Sawmill, Outskirts of Paris
  G297: [29395],                     // Puvis de Chavannes, In the Heather
  G299: [65920],                     // Hartley, Provincetown
  'MW2-midA': [42949],               // Toulouse-Lautrec, Portrait of Jeanne Wenz
  'MW2-midB': [234960],              // Sargent, Under the Cypress Trees at Corfu
  // third floor: European modernism
  G394: [80586, 22194],              // Modigliani, Portrait of a Woman; Pascin, Hermine David
  G395: [9021],                      // Franz Marc, The Bewitched Mill
  G396: [129849],                    // Kandinsky, Houses at Murnau
  G397: [27984, 27980],              // Matisse, Woman before an Aquarium; Woman on Rose Divan
  G398: [14586],                     // Van Gogh, The Poet's Garden
  G399: [16648],                     // Gauguin, Woman in Front of a Still Life by Cezanne
  'MW3-midA': [212300, 100476],      // Sérusier, The Beach of Les Grands Sables at Le Pouldu; Cross, Beach at Cabasson
};

// More paintings from the stores, so that a room's walls are not bare: one picture to every eight metres or so of the wall
// the hang leaves free (plan.js, fromStore: after the room's own from RESERVE, each in the middle of the longest clear stretch
// left). Chosen as RESERVE is, to suit the room; the Modern Wing takes the most modern public-domain paintings in the stores,
// about 1880-1930. A room whose walls are full, or whose subject the stores have no painting for, has none (the Egyptian and
// African galleries: the stores hold no painting from either but those already hung).
export const FILL = {
  // Eakins, Portrait of Mary Adeline Williams; Monet, Arrival of the Normandy Train…; Whistler, Nocturne: Blue and…; Remington,
  // The Advance-Guard, or The…; Bierstadt, Mountain Brook; Degas, Portrait of Mme Lisle and Mme…
  G200: [31285, 16571, 56905, 97910, 146701, 79586],
  G161: [30709, 120163, 57163, 97873], // Mount, Bar-room Scene; Birch, Capture of the Tripoli by the…; Cole, New England Scenery; Quidor, Rip Van Winkle
  // Hitchcock, Flower Girl in Holland; Chase, Alice; Monet, Étretat: The Beach and the…; Hicks, A Friendly Warning; Renoir,
  // Madame Léon Clapisson; Pissarro, Woman and Child at the Well; Vedder, The Fates Gathering in the Stars; Remington, The
  // Mexican Major
  'MW1-aisle': [138, 663, 20535, 27138, 16622, 81552, 74967, 97912],
  G188: [7503],                      // Hitchcock, The Annunciation
  // Pissarro, Haymaking at Éragny; Sisley, Street in Moret; Harnett, Just Dessert; Hassam, Bailey's Beach, Newport, R.I.; Peto,
  // Lights of Other Days
  G283: [87000, 81561, 44065, 107862, 2156],
  G284: [73054, 8971],               // Sisley, The Loire; Homer, Coast of Maine
  G285: [97909, 53058],              // Remington, Historians of the Tribe; Morisot, Forêt de Compiègne
  // Sargent, Mrs. Charles Gifford Dyer; Bates, Autumn River Scene, The Brook; Chase, Wind-Swept Sands; Eakins, Riter Fitzgerald
  G286: [110879, 65845, 120296, 72864],
  G289: [159722, 69844],             // Sargent, Mrs. Charles Deering; Inness, The Lonely Farm, Nantucket
  G295: [64740],                     // Inness, Landscape, Sunset
  G291: [111746],                    // Lhermitte, The Harvesters
  G292: [59823],                     // Boudin, La Touques near Deauville
  G293: [47153],                     // Israëls, Mother and Child on a Seashore
  G294: [64476],                     // Symons, The Winter Sun
  G395: [104106],                    // Rafaëlli, Two Washerwomen Crossing a Small…
  G393: [39652, 56464, 16502],       // Zorn, Maria Sheldon Scammon; Bonnat, Portrait of Henry Field; Guillaumin, Mill of Pont Maupuit
  // Whistler, Grey and Silver: Old Battersea…; Inness, The Old Mill; Doughty, Coming Squall; Bradford, The Coast of Labrador;
  // Roesen, An Abundance of Fruit; Mayer, Love's Melancholy; Fisher, The Prairie on Fire
  G10: [81574, 30701, 185185, 100489, 182381, 131884, 196282],
  G24: [65709, 131407],              // Whistler, The Artist in His Studio; Francis, Wine, Cheese, and Fruit
  // Lu Zhi, Pulling Oars under Clearing…; Ni Zan, Poetic Thoughts in a Forest…; Guo Xi, Water Pavilion by Twin Pines; Flight of
  // Geese
  G1: [79310, 145677, 105786, 79716],
  G2: [185001, 187050],              // Korea, A Pair of Carp; Kim Eung-won, Orchids
  G3: [76267],                       // Xiang Shengmo, Landscape
  G58: [15698, 49068],               // Follower of Rubens, Portrait of Isabella of Bourbon; van der Neer, Lady Playing with a Dog
  // Bazille, Landscape at Chailly; Guigou, The Banks of the River Durance at…; Courbet, Wooded Landscape; Renoir, Near the Lake;
  // Sisley, Landscape along the Seine with…; Lévy, The Death of Orpheus; Blythe, Old Virginia Home
  'F1-fullerton': [44017, 109693, 29401, 95654, 58984, 93782, 55380],
  G127B: [86298],                    // de Lummen, Study of a Cow
  G101: [144918, 103305, 32640],     // Tibet, Bodhisattva Maitreya Surrounded…; Tibet, Vajrapani Chitta Mandala; Puxian, the Bodhisattva of…
  G101A: [282030],                   // Tibet or China, Birth Stories of the Hare…
  // Copley, Mrs. Daniel Hubbard; Smibert, Richard Bill; van der Pluym, An Old Man in a Fur Cap; Preti, Portrait of a Grand
  // Master of the…; British, Double Portrait: Two Women
  'F1-library': [59787, 49702, 72190, 30365, 111657],
  G134: [28430],                     // The Four Accomplishments: Painting
  G130: [41426, 212492],             // Gao Yang, Strange Rocks; Shen Kai, Geese on a Riverbank
  G131: [60503],                     // Flowers of the Four Seasons
  G132: [154057],                    // Zhenwu with the Eight Trigrams…
  G134e: [47089],                    // Xugu, Plum Blossoms, Crane, and Spring
  // Imitator of Titian, Allegory of Venus and Cupid; Tintoretto, Venus and Mars with Cupid and the…; Workshop of Veronese, Saint
  // Jerome in the Wilderness; North Netherlandish, Christ Presented to the People; Italian, Sinan Reis and Hayreddin…;
  // Netherlandish, Liberation of Saint Peter from…; da Santacroce, Virgin and Child Enthroned; Workshop of van Oostsanen, Saint
  // Matthias and a Donor; Saint…; Alejo, Saints Apollonia, Barbara, and…; Rubens, The Capture of Samson
  'F1-regenstein': [46314, 4089, 59974, 16293, 90060, 36495, 16147, 22862, 80570, 8953],
  G141: [76816],                     // Basawan, The Young Emperor Akbar Arrests…
  G142: [142517],                    // Nepal, Double-Sided Painted Banner with…
  // Rottmayr, Venus and Cupid at the Forge of…; Rottmayr, Jove Casts His Thunderbolts at…; Follower of Rubens, The Apotheosis of
  // the Hero; Both, Italian Landscape with Travelers
  G150: [12879, 12883, 100356, 69041],
  G151: [227532, 227534, 57148, 110782], // Tischbein, Paris; Tischbein, Helen; West, The Death of Procris; Bassano, Diana and Actaeon
  // Regnault, Cupid and Psyche; de la Peña, Education of Cupid; Rottmayr, Mercury Rescues the Disguised Io…; Boucher, Bathing
  // Nymph
  G152: [39070, 35155, 12875, 10287],
  G153: [22871],                     // Follower of Veronica, Christ on the Living Cross
  G154: [81510],                     // Corot, Souvenir of Italy
  // British School, The Birth of Bacchus; Corot, Nymphs Leaving the Bath; Gargiuli, Landscape with Rock and Fortress; Dughet,
  // Landscape with a Herdsman and…
  G160: [87637, 35149, 8097, 45829],
  G230: [20598, 111041],             // Guardi, Interior: A Sultana taking Coffee…; French School, Still Life with Eggs and a Leg of…
  G231_233: [80539, 60627, 15714],   // Moreelse, Portrait of a Young Lady; Longhi, Lady at Her Toilette; van Soest, Portrait of Thomas Bulwer
  G235: [22475, 88372, 110873],      // Labruzzi, Portrait of the Architect…; Mengs, Portrait of the Artist's Father…; Santerre, Portrait of a Sculptor
  G239: [48776],                     // Puga, Man in Armour
  G244: [60867],                     // Regnault, General Juan Prim
  G262: [183293],                    // Shaw, Solitude
  G264: [55692, 111295],             // New England Country Seat; Jones, Conflagration of the Masonic…
  G272: [57209, 5349],               // Richards, The August Moon; Hassam, New England Headlands
};

// Sculpture, pots, metalwork and the rest from the stores, on plinths in glass cases on the floor of the big rooms that have few:
// about one case or other freestanding work to every 60 square metres (plan.js, storeCases, says where one may stand and where
// not). Suited to the room as the paintings are; a cut-out of the museum's photograph stands in each, as for any case.
export const CASES = {
  hall: [11143, 10022],              // Lemoyne, The Fear of Love; Maragliano, Virgin of the Immaculate…
  G200: [13600],                     // Rodin, Sorrow
  G161: [149776, 104094, 153, 566],  // Ward, The Freedman; Rush, General Andrew Jackson; Rogers, The Lost Pleiade; Volk, Life Cast of the Hands and…
  G184: [102622, 107051],            // MacMonnies, Bacchante with Infant Faun; MacMonnies, Diana
  G283: [94544, 70377],              // Meunier, The Reaper; von Stuck, The Amazon
  G391: [102106],                    // Barye, Python and a Gnu
  G392: [149709, 157021],            // Ashbee, Decanter; Thomas Webb & Sons, "Rock Crystal" Vase
  G393: [158983, 145216],            // Dresser, Grotesque Vase; Benson, Fire Screen
  G10: [100827, 107303],             // Bull Terrier; Dominick and Haff, Centerpiece
  G1: [70003],                       // China, Funerary Urn
  // Degas, Horse with Jockey; Horse…; Watts, Clytie; Meissonier, Cuirassier with Drawn Sword; Barye, Equestrienne in
  // Renaissance…; Carpeaux, Ugolino and his Children
  'F1-fullerton': [191567, 186048, 70991, 74048, 35688],
  // Lemoyne, Bust of a Man; Fioriti, Bust of Giovanni Battista de…; Hewetson, Bust of Martha Baker Swinburne; Worcester
  // Porcelain Factory, Covered Vase
  'F1-library': [13947, 27182, 17165, 6533],
  // Italian, Heraldic Lion; French, Archangel Michael Overcoming…; Follower of Algardi, Posthumous Bust of Pope Pius V; da
  // Bologna, Woman Bathing; Rossellino, Madonna and Child; Ammanati, Allegorical Figure
  'F1-regenstein': [60743, 147876, 21189, 25329, 14675, 28491],
  // Roman, Portrait Head of a Woman; de Angelis, Bust of Seleucus Nicator of…; Greek, Figure of a Youth from a…; Greek, Pelike;
  // Greek, Column-Krater
  G150: [286, 671, 11625, 158, 164],
  G160: [84553, 50203],              // Greek, Amphora; Greek, Pyxis
  G227: [180750],                    // Edo, Head
  G235: [10637],                     // Creil Pottery, Tureen
  G246: [89145, 127343],             // Marin, Shepherd and Shepherdess; Jaquet, Mascarade
  G273: [191184],                    // Saint-Gaudens, Bust from the Adams Memorial
  G272: [158980, 195530],            // Mount Washington Glass Works, Royal Flemish Vase; Kendrick, Vase
};

export const RESERVE_IDS = [...new Set([RESERVE, FILL, CASES].flatMap(t => Object.values(t).flat()))];

// Rooms where something made after the hang needs a wall, or the space in front of one, that a painting from the stores would
// otherwise take (src/plan.js, fromStore): `bare`, the walls (n, s, w or e) to leave alone; `low`, how low the bottom of a frame
// may come, in metres above the floor.
export const KEEP = {
  G143: { bare: ['e'] },             // the blue wall (src/setpieces.js)
  G234e: { bare: ['e'] },            // the clock cabinet the key from Galleries 231-233 opens (src/feature-upstairs.js)
  G103: { low: 2.0 },                // well above the mask stands in its corners, as the toy sees it (src/galleries1.js)
};
