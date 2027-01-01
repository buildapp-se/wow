// Mage 53 till 60: vad som är värt att förtrolla, förbrukning och var du grindar.
// Föremål, droppar och noder ur Wowheads Forever-data 2027-01-02. AH-priser från wow.gg (EU Alliance PvE) samma dag, i koppar.
export const GRINDDAG = "2 januari";

export const GRINDSTEG = [
  "Flyg till Azshara och grinda satyrerna. Lämna in hornen på vägen.",
  "Gör Magecraft-kedjan samtidigt: Archmage Xylem bor i Azshara. Halsbandet kan du ha kvar till raid.",
  "Samla en grupp till Blackrock Depths för svärd, axlar, bälte, mantel och skor.",
  "Sätt enchant på halsbandet direkt. Vänta med resten tills du har delen du behåller.",
  "Från nivå 55: flytta grinden till Winterspring, och ta Lower Blackrock Spire och Dire Maul North för ben, händer och handled.",
];

// Plats, Wowhead-id, namn, nivå, stats, var, enchant ("" = inget som är värt pengarna). Ordningen: det du kan ta på 53 först.
export const BEHALL = [
  ["Hals", 20037, "Arcane Crystal Pendant", 50, "16 spell power, 6 Int", "Magequest: börja med Magecraft hos [plats:maginor]. Sista steget är Morphaz i Sunken Temple", "hals"],
  ["Offhand", 221344, "Personal Spellbook", 42, "16 spell power, 9 Int", "Magequest: A Lesson in Literacy hos [plats:garion]", ""],
  ["Vapen", 11784, "Arbiter's Blade", 48, "60 spell power, 0,7 % hit", "Warder Stilgiss, Blackrock Depths (25 %)", ""],
  ["Axlar", 11782, "Boreal Mantle", 52, "27 Frost-skada, 8 Int", "Warder Stilgiss, Blackrock Depths (23 %)", ""],
  ["Midja", 11662, "Ban'thok Sash", 49, "12 spell power, 1 % hit, 10 Int", "Ok'thor the Breaker i arenan, Blackrock Depths (26 %)", ""],
  ["Mantel", 11623, "Spritecaster Cape", 47, "14 spell power, 6 Int", "Houndmaster Grebmar, Blackrock Depths (26 %)", ""],
  ["Ring", 12543, "Songstone of Ironforge", 50, "18 spell power, 7 Int", "Questkedja: börja hos [plats:archesonus], sluta med The Princess's Surprise i Blackrock Depths", ""],
  ["Trinket", 219345, "Infernal Lasso", 50, "8 spell power, rotar demoner och beasts i 6 sekunder", "Elitquest: Brought to Heel, Blasted Lands", ""],
  ["Trinket", 270276, "Cleansed Vilebranch Icon", 40, "8 spell power, 0,5 % crit. Tredubblas i skog och på gräsmark", "Elitquest: Saving Sharpbeak hos [plats:talonaxe]", ""],
  ["Fötter", 11822, "Omnicast Boots", 54, "20 spell power, 12 Int", "Golem Lord Argelmach, Blackrock Depths (21 %)", "kit"],
  ["Bröst", 11924, "Robes of the Royal Crown", 55, "18 spell power, 12 Int, 19 Sta", "Emperor Dagran Thaurissan, Blackrock Depths (18 %)", "kit"],
  ["Ben", 13170, "Skyshroud Leggings", 55, "30 spell power, 12 Int", "Highlord Omokk, Lower Blackrock Spire (14 %)", "kit"],
  ["Händer", 13253, "Hands of Power", 55, "23 spell power, 9 Int", "Quartermaster Zigris, Lower Blackrock Spire (10 %)", "haste"],
  ["Handled", 18497, "Sublime Wristguards", 55, "12 spell power, 10 Int", "Guard Slip'kik och Guard Mol'dar, Dire Maul North (5 till 6 %)", "handled"],
];

// Plats, id, namn, nivå, stats, pris. Byts ut, så inget enchant på dem.
export const BRYGGA = [
  ["Huvud", 10033, "Red Mageweave Headband", 43, "19 spell power, 20 Int", 10000],
  ["Bröst", 13858, "Runecloth Robe", 47, "11 spell power, 17 Int", 19700],
  ["Händer", 13863, "Runecloth Gloves", 50, "12 spell power", 10000],
  ["Ben", 13865, "Runecloth Pants", 52, "14 spell power, 20 Spi", 16700],
  ["Handled", 254123, "Runecloth Cuffs", 52, "11 spell power, 10 Int", 16000],
];

// kostnad = material på AH. Halsens två färger saknar pris i listan och är inte med.
export const ENCHANTS = {
  haste: { namn: "Minor Haste", id: 13948, typ: "spell", pa: "Händer", ger: "1 % haste", mat: "1 Large Radiant Shard, 1 Wildvine", kostnad: 9700 },
  kit: { namn: "Mystic Rugged Armor Kit", id: 252487, typ: "item", pa: "Bröst, ben och fötter", ger: "6 spell power och 40 armor per del", mat: "1 kit per del", kostnad: 64300 },
  hals: { namn: "Necklace: Spell Power", id: 1249057, typ: "spell", pa: "Hals", ger: "6 spell power", mat: "5 Greater Nether Essence, 2 Large Radiant Shard, 8 Dream Dust och färg", kostnad: 126800 },
  handled: { namn: "Bracer: Greater Spellpower", id: 1220624, typ: "spell", pa: "Handled", ger: "16 spell power", mat: "3 Greater Eternal Essence, 9 Illusion Dust, 12 Essence of Undeath, 2 Purple Lotus", kostnad: 151700 },
};

// Grupp, id, namn, nivå, ger, pris, minuter en köpt räcker (0 = när det behövs), använd så. Wizard Oil: 5 laddningar à 30 min.
export const FORBRUKNING = [
  ["Alltid på", 13454, "Greater Arcane Elixir", 47, "35 spell power", 8200, 60, "Ersätter Arcane Elixir, de läggs inte ihop"],
  ["Alltid på", 17708, "Elixir of Frost Power", 28, "15 Frost-skada", 3500, 60, "Läggs ihop med Greater Arcane Elixir"],
  ["Alltid på", 20750, "Wizard Oil", 40, "24 spell power", 7100, 150, "På vapnet, fem gånger"],
  ["Alltid på", 13935, "Baked Salmon", 45, "28 spell power och 5 % mer XP från kills", 800, 15, "Sitt och ät i minst 10 sekunder"],
  ["När det behövs", 8007, "Mana Citrine", 48, "775 till 925 mana", 0, 0, "Trolla fram den. Använd den före en potion"],
  ["När det behövs", 13443, "Superior Mana Potion", 41, "900 till 1 500 mana", 3200, 0, "När Citrine är på cooldown"],
  ["När det behövs", 13446, "Major Healing Potion", 45, "1 313 till 2 188 hälsa", 2000, 0, "Alltid fem i väskan"],
  ["När det behövs", 14530, "Heavy Runecloth Bandage", 0, "2 504 hälsa på 8 sekunder", 0, 0, "Kräver First Aid 225. Gör av Runecloth du plockar"],
  ["När det behövs", 15993, "Thorium Grenade", 0, "300 till 500 skada och stun i 3 sekunder", 5400, 0, "Kräver Engineering 260. När en extra fiende kommer"],
  ["Bara i dungeon", 13444, "Major Mana Potion", 49, "1 350 till 2 250 mana", 8400, 0, "Mot bossar"],
  ["Bara i dungeon", 250341, "Greater Mageblood Elixir", 55, "20 mana var femte sekund", 8000, 60, "Från 55"],
  ["Bara i dungeon", 250337, "Elixir of the Owl", 55, "2 % crit, 25 Int", 11900, 60, "Från 55"],
];
export const perTimme = ([, , , , , pris, min]) => min ? Math.round(pris * 60 / min) : 0;

// ruta: [x, y, förstoring], övre vänstra hörnet av kartbiten i procent. nalar: plats i PLATSER. noder: spawnplatser för malm vid lägren, i gångordning.
export const GRIND = [
  {
    id: "azshara", rubrik: "Nivå 53 till 55: satyrerna i norra Azshara", zon: 16, zonNamn: "Azshara", way: "52 18",
    fakta: [["Fiender", "Legashi, nivå 51 till 53"], ["Guld", "35 till 60 g i timmen"], ["Rykte", "Timbermaw Hold, 100 per 5 horn"], ["Malm", "Mithril, Truesilver och några Rich Thorium"]],
    gor: [
      "Flyg till Talrendis Point. Ta The Legashi Threat hos [plats:ekkal]. Efter den kan du lämna in horn hur många gånger du vill.",
      "Gå från 52, 18 österut till 68, 18 och tillbaka. Ta tre eller fyra åt gången.",
      "Lämna in 5 <a href=\"https://www.wowhead.com/forever/item=235256\" rel=\"noopener\"><strong>Severed Legashi Horn</strong></a> åt gången hos [plats:ekkal]. Hornet droppar från ungefär var tredje fiende.",
      "Skicka <a href=\"https://www.wowhead.com/forever/item=14256\" rel=\"noopener\"><strong>Felcloth</strong></a> till Warlocken för Mooncloth, eller sälj för ungefär 1 g 60 s styck. Sälj Runecloth du inte gör bandage av.",
    ],
    ruta: [34, 2, 2], nalar: ["ekkal"], noder: "52 20,53 19,60 14,64 14,64 19,68 19,70 19,70 22,68 28,63 26,60 29,56 28",
  },
  {
    id: "winterspring", rubrik: "Nivå 55 till 58: Winterfall Village i Winterspring", zon: 618, zonNamn: "Winterspring", way: "67 37",
    fakta: [["Fiender", "Winterfall-furbolger, nivå 55 till 58"], ["Guld", "Ungefär 25 g i timmen"], ["Rykte", "Timbermaw Hold, 5 per kill och 50 per 5 beads"], ["Malm", "Rich Thorium, Small Thorium och Truesilver"]],
    gor: [
      "Ta Winterfall Activity hos [plats:salfa]. Winterfall Spirit Beads droppar först efter den.",
      "Flyg till [plats:everlook] och gå österut till byn. Undvik High Chief Winterfall: han är elit.",
      "Lämna in 5 Winterfall Spirit Beads åt gången hos [plats:salfa].",
      "Sälj <a href=\"https://www.wowhead.com/forever/item=12820\" rel=\"noopener\"><strong>Winterfall Firewater</strong></a> på AH för ungefär 1 g styck. Den droppar från var tionde fiende.",
    ],
    ruta: [52, 20, 3], nalar: ["everlook"], noder: "67 38,68 39,68 41,69 42,70 42,71 41,71 40,71 38,71 37,70 38,70 39,69 39,69 37,68 36,67 28,65 30,65 35",
  },
];
