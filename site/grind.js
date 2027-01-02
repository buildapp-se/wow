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

// Plats, Wowhead-id, namn, nivå, stats, var, enchant ("" = inget, "vanta" = vänta på delen du byter till), grupp, byts mot.
// Grupp efter MythicSims Frost-simulering 2026-12-30 (nivå 60, före raids): bast = högst 0,5 % under platsens bästa, hall = 0,7 till 1,8 % under, snart = inte med bland de bästa.
export const BEHALL = [
  ["Tvåhand", 944, "Elemental Mage Staff", 56, "100 Frost-skada, 26 Int", "Ersätter både vapen och offhand. Köp på AH för ungefär 390 g", "stav", "bast", ""],
  ["Bröst", 14136, "Robe of Winter Night", 52, "40 Frost-skada, 12 Int", "Köp på AH för ungefär 44 g", "kit", "hall", "<a href=\"https://www.wowhead.com/forever/item=13314\" rel=\"noopener\">Alanna's Embrace</a>, Scholomance. Skillnaden är liten"],
  ["Ben", 14144, "Ghostweave Pants", 53, "26 spell power, 20 Spi", "Köp på AH för ungefär 4 g 60 s", "vanta", "hall", "<a href=\"https://www.wowhead.com/forever/item=13170\" rel=\"noopener\">Skyshroud Leggings</a>, Lower Blackrock Spire"],
  ["Handled", 254123, "Runecloth Cuffs", 52, "11 spell power, 10 Int", "Köp på AH för ungefär 1 g 60 s", "handled", "hall", "<a href=\"https://www.wowhead.com/forever/item=18497\" rel=\"noopener\">Sublime Wristguards</a>, Dire Maul North"],
  ["Wand", 249232, "Lesser Eternal Wand", 49, "8 spell power", "Köp på AH för ungefär 2 g", "", "snart", "<a href=\"https://www.wowhead.com/forever/item=13938\" rel=\"noopener\">Bonecreeper Stylus</a>, Scholomance"],
  ["Händer", 21318, "Earth Warder's Gloves", 45, "22 spell power", "Quest: Winterfall Activity hos [plats:salfa]", "haste", "hall", "<a href=\"https://www.wowhead.com/forever/item=13253\" rel=\"noopener\">Hands of Power</a>, Lower Blackrock Spire"],
  ["Vapen", 20035, "Glacial Spike", 50, "60 spell power, 4 Int. Frostbolt kan ge 50 mana", "Magequest: Destroy Morphaz, Sunken Temple. Du får välja den här eller halsbandet", "", "snart", "<a href=\"https://www.wowhead.com/forever/item=11922\" rel=\"noopener\">Blood-Etched Blade</a>, Blackrock Depths"],
  ["Hals", 20037, "Arcane Crystal Pendant", 50, "16 spell power, 6 Int", "Magequest: Destroy Morphaz, Sunken Temple. Välj det om du redan har ett vapen med 60 spell power", "vanta", "hall", "<a href=\"https://www.wowhead.com/forever/item=22403\" rel=\"noopener\">Nacreous Shell Necklace</a>, Stratholme"],
  ["Vapen", 11922, "Blood-Etched Blade", 52, "66 spell power, 12 Sta", "Chest of The Seven, Blackrock Depths (24 %)", "", "snart", "<a href=\"https://www.wowhead.com/forever/item=944\" rel=\"noopener\">Elemental Mage Staff</a>, AH eller <a href=\"https://www.wowhead.com/forever/item=13937\" rel=\"noopener\">Headmaster's Charge</a>, Scholomance"],
  ["Offhand", 221344, "Personal Spellbook", 42, "16 spell power, 9 Int", "Magequest: A Lesson in Literacy hos [plats:garion]", "", "snart", "Försvinner när du byter till stav"],
  ["Axlar", 11782, "Boreal Mantle", 52, "27 Frost-skada, 8 Int", "Warder Stilgiss, Blackrock Depths (23 %)", "", "bast", ""],
  ["Midja", 11662, "Ban'thok Sash", 49, "12 spell power, 1 % hit, 10 Int", "Ok'thor the Breaker i arenan, Blackrock Depths (26 %)", "", "bast", ""],
  ["Ring", 11824, "Cyclopean Band", 49, "9 spell power, 7 Int", "Ok'thor the Breaker i arenan, Blackrock Depths (26 %)", "", "snart", "<a href=\"https://www.wowhead.com/forever/item=272406\" rel=\"noopener\">Channeler's Ring</a>, nivå 60, köps för 75 Tarnished Undermine Reals"],
  ["Ring", 12543, "Songstone of Ironforge", 50, "18 spell power, 7 Int", "Questkedja: börja hos [plats:archesonus], sluta med The Princess's Surprise i Blackrock Depths", "", "bast", ""],
  ["Mantel", 11623, "Spritecaster Cape", 47, "14 spell power, 6 Int", "Houndmaster Grebmar, Blackrock Depths (26 %)", "", "hall", "<a href=\"https://www.wowhead.com/forever/item=272411\" rel=\"noopener\">Arcanoweave Cloak</a>, nivå 60, köps för 75 Tarnished Undermine Reals"],
  ["Trinket", 219345, "Infernal Lasso", 50, "8 spell power, rotar demoner och beasts i 6 sekunder", "Elitquest: Brought to Heel, Blasted Lands", "", "snart", "<a href=\"https://www.wowhead.com/forever/item=12930\" rel=\"noopener\">Briarwood Reed</a>, Upper Blackrock Spire"],
  ["Trinket", 270276, "Cleansed Vilebranch Icon", 40, "8 spell power, 0,5 % crit. Spell power tredubblas i skog och på gräsmark", "Elitquest: Saving Sharpbeak hos [plats:talonaxe]", "", "bast", ""],
  ["Fötter", 11822, "Omnicast Boots", 54, "20 spell power, 12 Int", "Golem Lord Argelmach, Blackrock Depths (21 %)", "kit", "bast", ""],
  ["Huvud", 280072, "Cowl of Dark Ambition", 56, "21 spell power, 16 Int, 18 Sta", "Unbound Spirit, Blackmaw Hold (31 %)", "", "hall", "<a href=\"https://www.wowhead.com/forever/item=22267\" rel=\"noopener\">Spellweaver's Turban</a>, nivå 60, Upper Blackrock Spire"],
];

// kostnad = material på AH. krav = Enchanting hos den som förtrollar.
export const ENCHANTS = {
  haste: { namn: "Minor Haste", id: 13948, typ: "spell", pa: "Händer", ger: "1 % haste", mat: "1 Large Radiant Shard, 1 Wildvine", kostnad: 9700, krav: 250 },
  kit: { namn: "Mystic Rugged Armor Kit", id: 252487, typ: "item", pa: "Bröst och fötter", ger: "6 spell power och 40 armor", mat: "Ett kit per del. Du sätter på det själv", kostnad: 64300 },
  handled: { namn: "Greater Spellpower", id: 1220624, typ: "spell", pa: "Handled", ger: "16 spell power", mat: "3 Greater Eternal Essence, 9 Illusion Dust, 12 Essence of Undeath, 2 Purple Lotus", kostnad: 151700, krav: 300 },
  stav: { namn: "Spellblasting", id: 1219580, typ: "spell", pa: "Tvåhand", ger: "65 spell power", mat: "3 Nexus Crystal, 24 Illusion Dust, 1 Blood of Heroes, 6 Purple Lotus. Priset är det lägsta, räkna med mer", kostnad: 1300000 },
  hals: { namn: "Necklace: Spell Power", id: 1249057, typ: "spell", pa: "Hals, när du har Nacreous Shell Necklace", ger: "6 spell power", mat: "5 Greater Nether Essence, 2 Large Radiant Shard, 8 Dream Dust, 2 Cerulean Dye, 2 Magenta Dye", kostnad: 158000, krav: 210 },
};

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
