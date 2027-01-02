// Mage 53 till 60: vad som är värt att förtrolla, förbrukning och var du grindar.
// Föremål, droppar och noder ur Wowheads Forever-data 2027-01-02. AH-priser från wow.gg (EU Alliance PvE) samma dag, i koppar.
export const GRINDDAG = "2 januari";

export const GRINDSTEG = [
  "Ta Magecraft hos [plats:maginor] i Stormwind. Köp tröja, byxor, handleder och wand på AH innan du flyger.",
  "Flyg till Azshara. Lämna Magecraft till [plats:sanath], fortsätt kedjan hos [plats:xylem] och grinda satyrerna.",
  "Samla en grupp till Sunken Temple för kedjans sista steg, Destroy Morphaz. Välj Glacial Spike om du saknar ett vapen med 60 spell power, annars Arcane Crystal Pendant.",
  "Samla en grupp till Blackrock Depths för vapen, axlar, bälte, ring, mantel och skor.",
  "Gå till Winterspring när Timbermaw Hold är Unfriendly och hämta handskarna hos [plats:salfa].",
  "Från nivå 55: kör Blackmaw Hold för huvudet och flytta grinden till Winterspring.",
];

// Dungeons att nöta: nivå att börja på, namn (nyckel i DUNGEONQUESTS), körningar, [id, namn, boss och chans], när du slutar.
// Körningarna är räknade på att få delarna, inte provade. Nivåerna: dungeonens lägsta nivå, eller en nivå senare när bossarna är 59 till 60.
export const DUNGEONPLAN = [
  [53, "Sunken Temple", "1 körning", [[20035, "Glacial Spike", "eller halsbandet, för Destroy Morphaz"]], "Kör den en gång med alla quests. Inget mer här är värt att nöta."],
  [53, "Blackrock Depths", "5 till 8 körningar", [[11922, "Blood-Etched Blade", "Chest of The Seven, 24 %"], [11782, "Boreal Mantle", "Warder Stilgiss, 23 %"], [11623, "Spritecaster Cape", "Houndmaster Grebmar, 26 %"], [11822, "Omnicast Boots", "Golem Lord Argelmach, 21 %, kräver nivå 54"], [12543, "Songstone of Ironforge", "sista questen i kungakedjan"]], "Nöt här till 55. Det är din viktigaste dungeon på vägen. Sluta tidigare om du har vapen, axlar och skor."],
  [55, "Blackmaw Hold", "3 körningar", [[280072, "Cowl of Dark Ambition", "Unbound Spirit, 31 %, kräver nivå 56"]], "Sluta när du har huvudet. Gör Timbermaw Hold till Neutral innan, annars missar du två quests."],
  [56, "Lower Blackrock Spire", "7 till 12 körningar", [[13170, "Skyshroud Leggings", "Highlord Omokk, 14 %"], [13253, "Hands of Power", "Quartermaster Zigris, 10 till 14 %"], [13213, "Smolderweb's Eye", "Mother Smolderweb, 12 till 26 %"], [22231, "Kayser's Boots of Precision", "War Master Voone, 16 %"]], "Nöt här till 58. Sluta när du har byxor och handskar."],
  [57, "Dire Maul West och North", "1 körning, 4 i West utan staven", [[18353, "Stoneflower Staff", "Tendris Warpwood i West, 23 %"], [18497, "Sublime Wristguards", "vakterna i North, 6 % var"]], "Har du köpt Elemental Mage Staff räcker en körning för questerna."],
  [58, "Scholomance", "8 körningar", [[13938, "Bonecreeper Stylus", "Darkmaster Gandling, 12 %"], [272406, "Channeler's Ring", "75 Reals, ungefär 6 dagar"]], "Kör den helst en gång om dagen: bossarna ger Reals en gång per dygn, och här får du flest."],
  [58, "Stratholme", "6 körningar", [[22403, "Nacreous Shell Necklace", "Cannon Master Willey, 17 %"]], "Sluta när du har halsbandet. Lägg då enchant på det."],
  [60, "Upper Blackrock Spire", "5 körningar", [[22267, "Spellweaver's Turban", "General Drakkisath, 22 %"]], "Vänta till 60, hjälmen kräver det."],
];

// Plats, Wowhead-id, namn, nivå, stats, var, enchant ("" = inget, "vanta" = vänta på delen du byter till), grupp, byts mot [id, namn, nivå, var, svårighet, varför] eller text.
// Körningar = 1 / dropprocent. Procent från Wowhead och foreverchanges.pro 2027-01-02, båda talen när de skiljer sig mycket. Grad: se GRADER.
// Grupp efter MythicSims Frost-simulering 2026-12-30 (nivå 60, före raids): bast = högst 0,5 % under platsens bästa, hall = 0,7 till 1,8 % under, snart = inte med bland de bästa.
export const BEHALL = [
  ["Tvåhand", 944, "Elemental Mage Staff", 56, "100 Frost-skada, 26 Int", "Ersätter både vapen och offhand. Köp på AH, men bara om du har råd med enchantet också", "stav", "bast", [228166, "Key to the Kingdom", 60, "Onyxia, raid", "Mycket svår", "10 %, och bara i raid"]],
  ["Bröst", 14136, "Robe of Winter Night", 52, "40 Frost-skada, 12 Int", "Köp på AH", "kit", "hall", [13314, "Alanna's Embrace", 57, "Ras Frostwhisper, Scholomance", "Mycket svår", "Under 2 %. Räkna med att behålla tröjan till raids"]],
  ["Ben", 14144, "Ghostweave Pants", 53, "26 spell power, 20 Spi", "Köp på AH", "vanta", "hall", [13170, "Skyshroud Leggings", 55, "Highlord Omokk, Lower Blackrock Spire", "Svår", "14 %, ungefär 7 körningar"]],
  ["Handled", 254123, "Runecloth Cuffs", 52, "11 spell power, 10 Int", "Köp på AH", "handled", "hall", [18497, "Sublime Wristguards", 55, "Guard Mol'dar och Guard Slip'kik, Dire Maul North", "Svår", "6 % från var och en, ungefär 9 körningar"]],
  ["Wand", 249232, "Lesser Eternal Wand", 49, "8 spell power", "Köp på AH", "", "snart", [13938, "Bonecreeper Stylus", 57, "Darkmaster Gandling, Scholomance", "Svår", "12 %, ungefär 8 körningar"]],
  ["Händer", 21318, "Earth Warder's Gloves", 45, "22 spell power", "Quest: Winterfall Activity hos [plats:salfa]", "haste", "hall", [13253, "Hands of Power", 55, "Quartermaster Zigris, Lower Blackrock Spire", "Svår", "10 till 14 %, 7 till 10 körningar"]],
  ["Vapen", 20035, "Glacial Spike", 50, "60 spell power, 4 Int. Frostbolt kan ge 50 mana", "Magequest: Destroy Morphaz, Sunken Temple. Du får välja den här eller halsbandet", "", "snart", [11922, "Blood-Etched Blade", 52, "Chest of The Seven, Blackrock Depths", "Medel", "24 %, ungefär 4 körningar"]],
  ["Hals", 20037, "Arcane Crystal Pendant", 50, "16 spell power, 6 Int", "Magequest: Destroy Morphaz, Sunken Temple. Välj det om du redan har ett vapen med 60 spell power", "vanta", "hall", [22403, "Nacreous Shell Necklace", 56, "Cannon Master Willey, Stratholme", "Svår", "17 %, ungefär 6 körningar"]],
  ["Vapen", 11922, "Blood-Etched Blade", 52, "66 spell power, 12 Sta", "Chest of The Seven, Blackrock Depths (24 %)", "revelation", "snart", [18353, "Stoneflower Staff", 56, "Tendris Warpwood, Dire Maul West. Tar båda händerna", "Medel", "23 %, ungefär 4 körningar"]],
  ["Offhand", 221344, "Personal Spellbook", 42, "16 spell power, 9 Int", "Magequest: A Lesson in Literacy hos [plats:garion]", "", "snart", [18353, "Stoneflower Staff", 56, "Tendris Warpwood, Dire Maul West. Tar båda händerna, så vapnet byts också", "Medel", "23 %, ungefär 4 körningar"]],
  ["Axlar", 11782, "Boreal Mantle", 52, "27 Frost-skada, 8 Int", "Warder Stilgiss, Blackrock Depths (23 %)", "", "bast", [19050, "Mantle of the Timbermaw", 56, "AH", "Lätt men dyr", "Ungefär 300 g för 0,4 % mer skada. Inte värt det"]],
  ["Midja", 11662, "Ban'thok Sash", 49, "12 spell power, 1 % hit, 10 Int", "Ok'thor the Breaker i arenan, Blackrock Depths (26 %). I Classic slumpas arenans boss bland sex. Är det likadant här tar det ungefär 23 körningar", "", "bast", [272393, "Magician's Cord", 60, "[plats:pix], 100 Tarnished Undermine Reals", "Medel", "Säker reserv om Sash inte droppar, bara 0,3 % sämre"]],
  ["Ring", 11824, "Cyclopean Band", 49, "9 spell power, 7 Int", "Samma boss som Ban'thok Sash, lika ovanlig (26 %)", "", "snart", [272406, "Channeler's Ring", 60, "[plats:pix], 75 Tarnished Undermine Reals", "Medel", "Säker, tar några dagar"]],
  ["Ring", 12543, "Songstone of Ironforge", 50, "18 spell power, 7 Int", "Questkedja: börja hos [plats:archesonus], sluta med The Princess's Surprise i Blackrock Depths", "", "bast", "Inget du behöver jaga, det finns bara 0,3 % att vinna"],
  ["Mantel", 11623, "Spritecaster Cape", 47, "14 spell power, 6 Int", "Houndmaster Grebmar, Blackrock Depths (26 %)", "", "hall", [272411, "Arcanoweave Cloak", 60, "[plats:pix], 75 Tarnished Undermine Reals", "Medel", "Säker, tar några dagar"]],
  ["Trinket", 219345, "Infernal Lasso", 50, "8 spell power, rotar demoner och beasts i 6 sekunder", "Elitquest: Brought to Heel hos [plats:lynnore]", "", "snart", [13213, "Smolderweb's Eye", 55, "Mother Smolderweb, Lower Blackrock Spire", "Svår", "12 till 26 %, 4 till 8 körningar"]],
  ["Trinket", 270276, "Cleansed Vilebranch Icon", 40, "8 spell power, 0,5 % crit. Spell power tredubblas i skog och på gräsmark", "Elitquest: Saving Sharpbeak hos [plats:talonaxe]", "", "bast", [13213, "Smolderweb's Eye", 55, "Mother Smolderweb, Lower Blackrock Spire", "Svår", "12 till 26 %, 4 till 8 körningar"]],
  ["Fötter", 11822, "Omnicast Boots", 54, "20 spell power, 12 Int", "Golem Lord Argelmach, Blackrock Depths (21 %)", "kit", "bast", [22231, "Kayser's Boots of Precision", 56, "War Master Voone, Lower Blackrock Spire", "Svår", "16 %, ungefär 6 körningar för 0,2 % mer skada"]],
  ["Huvud", 280072, "Cowl of Dark Ambition", 56, "21 spell power, 16 Int, 18 Sta", "Unbound Spirit, Blackmaw Hold (31 %)", "", "hall", [22267, "Spellweaver's Turban", 60, "General Drakkisath, Upper Blackrock Spire", "Medel", "22 %, ungefär 5 körningar"]],
  ["Huvud", 10033, "Red Mageweave Headband", 43, "19 spell power, 20 Int", "Köp på AH", "", "hall", [22267, "Spellweaver's Turban", 60, "General Drakkisath, Upper Blackrock Spire", "Medel", "22 %, ungefär 5 körningar"]],
  ["Bröst", 13869, "Frostweave Tunic", 46, "24 Frost-skada, 11 Int", "Köp på AH", "", "snart", [14136, "Robe of Winter Night", 52, "AH", "Lätt men dyr", "Ungefär 43 g"]],
  ["Händer", 13863, "Runecloth Gloves", 50, "12 spell power, 9 Int, 9 Spi", "Köp på AH", "", "snart", [21318, "Earth Warder's Gloves", 45, "Quest hos [plats:salfa]", "Lätt", "Döda 24 furbolger i Winterspring"]],
  ["Tvåhand", 18353, "Stoneflower Staff", 56, "70 spell power, 24 Int, 1 % crit", "Tendris Warpwood, första bossen i Dire Maul West (23 %)", "revelation", "hall", [944, "Elemental Mage Staff", 56, "AH", "Lätt men dyr", "375 g, och Spellblasting för minst 140 g till"]],
];

export const GRADER = ["Lätt", "Lätt men dyr", "Medel", "Svår", "Mycket svår"];

// kostnad = material på AH. krav = Enchanting hos den som förtrollar.
export const ENCHANTS = {
  haste: { namn: "Minor Haste", id: 13948, typ: "spell", pa: "Händer", ger: "1 % haste", mat: "1 Large Radiant Shard, 1 Wildvine", kostnad: 9700, krav: 250 },
  kit: { namn: "Mystic Rugged Armor Kit", id: 252487, typ: "item", pa: "Bröst och fötter", ger: "6 spell power och 40 armor", mat: "Ett kit per del. Du sätter på det själv", kostnad: 63087 },
  handled: { namn: "Greater Spellpower", id: 1220624, typ: "spell", pa: "Handled", ger: "16 spell power", mat: "3 Greater Eternal Essence, 9 Illusion Dust, 12 Essence of Undeath, 2 Purple Lotus", kostnad: 166700, krav: 300 },
  revelation: { namn: "Revelation", id: 1248805, typ: "spell", pa: "Vapen eller stav", ger: "Chans att nästa spell blir en säker crit, räknat som ungefär 30 spell power", mat: "8 Soul Dust, 6 Large Glimmering Shard, 2 Greater Astral Essence, 2 Cerulean Dye, 4 Sulfuric Acid", kostnad: 59200, krav: 140 },
  stav: { namn: "Spellblasting", id: 1219580, typ: "spell", pa: "Tvåhand", ger: "65 spell power", mat: "3 Nexus Crystal, 24 Illusion Dust, 1 Blood of Heroes, 6 Purple Lotus. Priset är utan Blood of Heroes, som ingen sålde den 2 januari", kostnad: 1405000 },
  hals: { namn: "Necklace: Spell Power", id: 1249057, typ: "spell", pa: "Hals, när du har Nacreous Shell Necklace", ger: "6 spell power", mat: "5 Greater Nether Essence, 2 Large Radiant Shard, 8 Dream Dust, 2 Cerulean Dye, 2 Magenta Dye", kostnad: 158000, krav: 210 },
};

// Köplistan i ordning. Steg: rubrik, text, rader. Föremål (ur BEHALL): [id, poäng, pris i koppar, 0 = gratis, notis]. Enchant (ur ENCHANTS): [nyckel, poäng, [id, namn] det sätts på, notis].
// Poäng = spell power eller Frost-skada + 0,43 per Int + 0,18 per Spi + 9,4 per % crit + 9,5 per % haste + 1,8 per % hit (MythicSims vikter för Frost, raidboss på 60). Spell penetration räknas inte: den gör lite mot vanliga fiender.
// Revelation = ungefär 30: uträknat ur skillnaden mellan två uppställningar hos classicwowforever.com, ingen har uppgett hur ofta den slår till. AH 2027-01-02, lägsta pris.
export const LISTA = [
  ["1. Köp på AH nu", "Mest skada per guld. Allt kostar ungefär 12 g.", [
    [10033, 27.6, 9900],
    [13869, 28.7, 12000],
    [13863, 17.5, 10297, "Hoppa över om du tar handskarna i steg 2 direkt"],
    [254123, 15.3, 16068],
    [14144, 29.6, 49699],
    [249232, 8, 18900],
  ]],
  ["2. Gör questerna", "Gratis. Flest poäng först.", [
    [21318, 22, 0],
    [12543, 21, 0],
    [221344, 19.9, 0],
    [20037, 18.6, 0],
    [270276, 12.7, 0],
    [219345, 8, 0],
    [20035, 61.7, 0, "Ta den i stället för halsbandet bara om du saknar ett vapen med 60 spell power"],
  ]],
  ["3. Nöt Blackrock Depths", "Gratis, från nivå 53. Flest poäng först.", [
    [11922, 66, 0],
    [11782, 30.4, 0],
    [11822, 25.2, 0],
    [11662, 18.1, 0],
    [11623, 16.6, 0],
    [11824, 12, 0],
  ]],
  ["4. Billiga enchants", "Sätt på dem så fort du har delen.", [
    ["haste", 9.5, [21318, "Earth Warder's Gloves"]],
    ["revelation", 30, [11922, "Blood-Etched Blade"], "Har du redan ett vapen du ska använda till 56 sätter du den där i stället"],
  ]],
  ["5. Från nivå 56", "Staven ersätter både vapen och offhand.", [
    [18353, 89.7, 0, "Ungefär 4 poäng mer än Blood-Etched Blade och Personal Spellbook ihop"],
    ["revelation", 30, [18353, "Stoneflower Staff"], "Hoppa över om du har råd med Spellblasting direkt"],
    [280072, 27.9, 0, "Lika bra som Red Mageweave Headband, plus 18 Sta. Inget du behöver nöta för"],
  ]],
  ["6. När du har guld över", "Under 1 poäng per guld. De här delarna har du länge, så det är inte bortkastat.", [
    ["handled", 16, [254123, "Runecloth Cuffs"]],
    ["kit", 6, [11822, "Omnicast Boots"]],
    [14136, 16.4, 428788, "Poängen är det den ger utöver Frostweave Tunic"],
    ["kit", 6, [14136, "Robe of Winter Night"]],
    ["hals", 6, [22403, "Nacreous Shell Necklace"], "När du har fått halsbandet i Stratholme"],
  ]],
  ["7. Sist, efter epic mount", "Minst skada per guld.", [
    ["stav", 35, [18353, "Stoneflower Staff"], "Poängen är det den ger utöver Revelation. Ska du köpa Elemental Mage Staff sätter du den där i stället, så betalar du en gång"],
    [944, 21.5, 3750000, "Poängen är det den ger utöver Stoneflower Staff. Bara om du ska raida"],
  ]],
];
export const perGuld = (poang, kostnad) => poang * 10000 / kostnad;

// Grupp, id, namn, nivå, ger, pris, minuter en köpt räcker (0 = när det behövs), använd så. Wizard Oil: 5 laddningar à 30 min.
export const FORBRUKNING = [
  ["Alltid på", 13454, "Greater Arcane Elixir", 47, "35 spell power", 8200, 60, "Ersätter Arcane Elixir, de läggs inte ihop"],
  ["Alltid på", 17708, "Elixir of Frost Power", 28, "15 Frost-skada", 3500, 60, "Läggs ihop med Greater Arcane Elixir"],
  ["Alltid på", 20750, "Wizard Oil", 40, "24 spell power", 7100, 150, "På vapnet, fem gånger"],
  ["Alltid på", 13935, "Baked Salmon", 45, "28 spell power och 5 % mer XP från kills", 800, 15, "Sitt och ät i minst 10 sekunder"],
  ["När det behövs", 8007, "Mana Citrine", 48, "775 till 925 mana", 0, 0, "Trolla fram den. Använd den före en potion. Byt till Mana Ruby på 58"],
  ["När det behövs", 13443, "Superior Mana Potion", 41, "900 till 1 500 mana", 3200, 0, "När Citrine är på cooldown"],
  ["När det behövs", 13446, "Major Healing Potion", 45, "1 313 till 2 188 hälsa", 2000, 0, "Alltid fem i väskan"],
  ["När det behövs", 14530, "Heavy Runecloth Bandage", 0, "2 504 hälsa på 8 sekunder", 0, 0, "Kräver First Aid 225. Gör av Runecloth du plockar"],
  ["När det behövs", 15993, "Thorium Grenade", 0, "300 till 500 skada och stun i 3 sekunder", 5400, 0, "Kräver Engineering 260. När en extra fiende kommer"],
  ["Bara i dungeon", 13444, "Major Mana Potion", 49, "1 350 till 2 250 mana", 8400, 0, "Mot bossar"],
  ["Bara i dungeon", 250341, "Greater Mageblood Elixir", 55, "20 mana var femte sekund", 6200, 60, "En per timme"],
  ["Bara i dungeon", 250337, "Elixir of the Owl", 55, "2 % crit", 11900, 60, "Intellect-delen läggs inte ihop med Arcane Intellect"],
];
export const perTimme = ([, , , , , pris, min]) => min ? Math.round(pris * 60 / min) : 0;

// ruta: [x, y, förstoring], övre vänstra hörnet av kartbiten i procent. nalar: plats i PLATSER. noder: spawnplatser för malm vid lägren, i gångordning.
export const GRIND = [
  {
    id: "azshara", rubrik: "Nivå 53 till 55: satyrerna i norra Azshara", zon: 16, zonNamn: "Azshara", 
    fakta: [["Fiender", "Legashi, nivå 51 till 54"], ["Guld", "20 till 60 g i timmen, mest när lägret är tomt"], ["Rykte", "Timbermaw Hold, 100 per 5 horn"], ["Malm", "Mithril, Truesilver och några Rich Thorium"]],
    gor: [
      "Flyg till Talrendis Point. Ta The Legashi Threat hos [plats:ekkal]. Efter den kan du lämna in horn hur många gånger du vill.",
      "Börja vid [plats:satyrer] och gå österut till 68, 18 och tillbaka. Är det fullt med folk: byt layer.",
      "Börja med två fiender åt gången. Döda Legashi Satyr först, den bränner din mana. Använd Counterspell på Legashi Hellcaller.",
      "Lämna in 5 <a href=\"https://www.wowhead.com/forever/item=235256\" rel=\"noopener\"><strong>Severed Legashi Horn</strong></a> åt gången hos [plats:ekkal]. Hornet droppar från ungefär var tredje fiende.",
      "Skicka <a href=\"https://www.wowhead.com/forever/item=14256\" rel=\"noopener\"><strong>Felcloth</strong></a> till Warlocken för Mooncloth, eller sälj för ungefär 1 g 60 s styck. Sälj Runecloth du inte gör bandage av.",
    ],
    ruta: [34, 2, 2], nalar: ["ekkal", "satyrer"], bildtext: "1 är Ekkal, 2 är mittenlägret.", noder: "52 20,53 19,60 14,64 14,64 19,68 19,70 19,70 22,68 28,63 26,60 29,56 28",
  },
  {
    id: "winterspring", rubrik: "Nivå 55 till 58: Winterfall Village i Winterspring", zon: 618, zonNamn: "Winterspring", 
    fakta: [["Fiender", "Winterfall-furbolger, nivå 55 till 58"], ["Guld", "Ungefär 25 g i timmen"], ["Rykte", "Timbermaw Hold, 5 per fiende och 50 per 5 beads"], ["Malm", "Rich Thorium, Small Thorium och Truesilver"]],
    gor: [
      "Gå genom Timbermaw-tunneln från Felwood första gången. Den är säker från Unfriendly. Ta Winterfall Activity hos [plats:salfa] vid utgången och välj Earth Warder's Gloves som belöning.",
      "Gå till [plats:everlook], ta flygpunkten och fortsätt österut till byn. Undvik High Chief Winterfall: han är elit.",
      "Winterfall Spirit Beads droppar när questen är klar. Lämna in 5 åt gången hos [plats:salfa].",
      "Sälj <a href=\"https://www.wowhead.com/forever/item=12820\" rel=\"noopener\"><strong>Winterfall Firewater</strong></a> på AH för ungefär 1 g styck. Den droppar från var tionde fiende.",
    ],
    ruta: [52, 20, 3], nalar: ["everlook"], bildtext: "1 är Everlook. Byn ligger där punkterna är tätast.", noder: "67 38,68 39,68 41,69 42,70 42,71 41,71 40,71 38,71 37,70 38,70 39,69 39,69 37,68 36,67 28,65 30,65 35",
  },
];
