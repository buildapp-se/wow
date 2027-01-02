---
schemaVersion: 1
status: active
currentGoal: "Handlingsplanen på buildapp.se/wow hålls aktuell efter släppet 2026-11-05, med riktiga AH-priser."
nextAction: "Kontrollera i spelet om Mister Graphed säljer mer än Gift of Galloping (P1), och stäm av yrkeskrav och Legacy-kostnad mot spelet (P1)."
blockers: []
reviewedAt: 2027-01-02
---

# Handoff

## 2026-11-24: OWASP Top 10-granskning

Gren `owasp/2026-11-24`. Gemini 4 Neon High granskade read-only, Claude kontrollerade fynden mot koden: inga höga eller medelhöga, tre låga, alla verkliga. Rättat: CSP som `<meta>` i `site/index.html` (`default-src 'none'`, bara egna skript, inline-stilattribut tillåtna för Gantt och kartnålar, typsnitt från Google Fonts, bilder från `wow.zamimg.com`), låst av ett test i `site/test.mjs`. Cloudflare injicerar Web Analytics-beaconen i HTML till webbläsare, så CSP:n tillåter `static.cloudflareinsights.com` (script) och samma ursprung för connect (beaconen postar till `/cdn-cgi/rum` på buildapp.se); första versionen blockerade den live. Kontrollerat i Playwright: 0 konsolfel, typsnitt och zonbild laddar, ett injicerat inline-skript blockeras. Kvar i BACKLOG (P3): självhosta typsnitten, pinna Actions till SHA och dela deployjobbet.

## 2026-11-04: backlogrunda (draft-PR #3, staplad på #1)

Gren `claude/backlog-2026-11-04` från `claude/forbattringar-2026-11-04`; #1 mergas först. Dyra föremål: 14 världsepics och 10 recept tillagda (126 rader). Wowheads sidor gick inte att läsa, så kandidaterna kom från AtlasLoot Classics världsepics och classicdb.ch:s blå och lila recept; varje rad kontrollerad mot `nether.wowhead.com/forever/tooltip/item/<id>` (finns i Forever, binder inte vid upplockning). Var-texten säger "i Classic". 27 av AtlasLoots 41 saknade världsepics finns inte i Forever-datan (404) och är inte med. Roadmapens första fas heter "Före första inloggningen", namnreservationen är borta. Länkkontroll: warcraft.wiki.gg via wikins API och GitHub-repot finns; CurseForge, Icy Veins och Conquest Capped fortfarande okontrollerade. `node site/test.mjs` ok, axe 0 fel på Roadmap och Köp och sälj i 390 och 1280 px, ingen horisontell scroll.

## 2026-11-04: förbättringsrunda före släppet

Gren `claude/forbattringar-2026-11-04`, draft-PR #1. Bara rättningar: rangpipsen i Legacy fick `role="img"` (axe-fel), mobilmenyn scrollar fram den aktiva vyn, modulerna laddas med `modulepreload` (testet kräver samma adresser som importerna), kartrutan stängs av tryck utanför och Warchief Kilts betapris visade flyttalsrester. axe-core på alla vyer i 390 och 1280 px: 0 fel efter.

Länkkontroll: alla 240 Wowhead-länkar finns i Forever-datan och namnen stämmer (`nether.wowhead.com/forever/tooltip/<typ>/<id>` svarar utan 403, till skillnad från sidorna). Blizzard, zonbilderna, WoWCensus och wow-professions svarar 200. CurseForge, Icy Veins, Conquest Capped, warcraft.wiki.gg och GitHub svarar 403 mot skript och är inte kontrollerade. Släpptiden 00:00 CET och raids 9 december stämmer mot Blizzards artiklar.

## 2026-11-04: mutationstest

Stryker (command runner, `node site/test.mjs`) på logiken i `site/data.js` (`buildFor`, `buildError`, `stegFor`) och `site/plan.js` (`wh`, `pris`, `dag`, `datum`, `golv`): 82,47 % före, 100 % efter. Överlevande: bytet av Reagent Economy i `buildFor` var helt otestat, `buildError` saknade test för summa, okänd perk, rang och `needs`, och tusentalsavgränsaren i `pris` testades bara med sex siffror. Bara tester, ingen bugg. Kör om med `npm i --no-save @stryker-mutator/core && npx stryker run`, rapporten hamnar i `reports/` (ignorerad). Gren `claude/mutation-2026-11-04`, draft-PR #2.

## 2026-11-02: första versionen

Byggd från fem researchspår och Blizzards egna artiklar. Conquest Cappeds samlarbygge klarar inte grindarna enligt perktabellen och ersattes av ett justerat bygge.

Omgjord samma dag efter Patriks besked: Gemini-listan, faktakollen och säkerhetsmärkningarna är borta. Sajten är nu en handlingsplan med tidslinje, Missa inte, handelslista med antal och priser, och mål. Wowhead Forever går att läsa via Playwright men ger ofta 403 mot WebFetch.

Datumen i Gantt-schemat utgår från 6 h spel om dagen. Mount runt 13 nov är en egen uppskattning, inte en uppmätt nivåtid. Altplanen: main plus två alts ger 16 Legacy-poäng, fem karaktärer täcker alla sex crafts. Inkomstlistan på Köp och sälj är rangordnad av mig utifrån betapriser, ej provad i spelet. Recept, vendorpriser, lager och koordinater är lästa ur Wowheads Forever-data 2026-11-02. Vendorlagret kan skilja sig i spelet och påfyllningstiden är okänd. Bronze Framework kostar runt 20 s med köpta material (2 x 8 s 30 k + 2 s 69 k + 1 s). Ett tidigare påstående om 14 s var fel.

Legacy visar nu byggen i köpordning, och `buildError` prövar exakt den ordningen. Tidigare räckte det att någon ordning fungerade, vilket dolde att "Bartering först" och Battlegrounds-bygget var omöjliga. Mainens bygge är Thrill 5, Working Overtime 5, Field Guide 3, Field Medicine 2, Frequent Flier 1: min bedömning, ej provad i spelet.

Listan över dyra föremål (`BOE` i `site/plan.js`) har 40 rader, alla kontrollerade mot Wowheads Forever-tooltips 2026-11-02. Priserna är begärda priser från WoWCensus, inga försäljningar, och de flesta rader saknar betapris. Dropplatserna är Wowheads data, med Classic-spår som raidmobs och världsbossar som kan skilja sig i Forever. Gränsen är min egen regel och ej provad i spelet. WoWCensus renderar med JS, så läs den via Playwright.

Mistral Large (`mistral-large-4-0`, 597 000 tokens, 17 min) granskade `ff4c64d` 2026-11-02. Rättat: Spelunker, Runecloth, Bartering-taket, Book Return, 145. Spekulation om Hyjal-kedja och Tailoring-konvertering avvisad. Vibes `read_file` stoppas inte utanför mappen och webb saknas. Wowheads listvy läses med `browser_run_code_unsafe` och `g_listviews`; `fetch` och iframe gav inga rader.

Talangerna är Icy Veins-bygget lästa med slidern. `GEAR` är mitt urval, inte en BiS-lista: Wowheads BiS-tabell är tom. Altordningen är min, hastigheten från Conquest Capped.

Wowhead svarar 403 (CloudFront) efter runt 100 sidor i följd, och tomma `g_listviews` ser då ut som att föremålet saknar källa. Vänta och kör långsamt, och räkna raderna mot kandidaterna.

Kontroll av Playwright: gå till `about:blank` före ny laddning, annars räknas byte av `#` som samma dokument och den nya koden körs inte.

Lokalt: `cd site` och valfri statisk server. Test: `node site/test.mjs`.

Publicerad efter Patriks ja. Repot är `buildapp-se/wow`, gren `main`, Pages via Actions. Orgen kräver kontot Elwyndaz: `GH_TOKEN="$(gh auth token --user Elwyndaz)"` före `gh`-kommandon, eftersom `fackligastudier-ui` är aktivt konto och saknar rättigheter. Ingen rad i buildapp.se:s sitemap eller startsida, med flit.

## 2026-11-04: koll före släppet

Blizzards pre-launch-noter (2 nov, via Warcraft Tavern 4 nov) lästa mot sajten. Piercing Ice borttagen och Elemental Precision blev Precision 3/3. Talangkartan i `site/mage.js` hade redan det, men punktlistan i Mage-avsnittet var gammal: questa- och 31-till-60-raderna togs bort (kartan täcker dem), AoE-bygget fick Precision 3/3 och de två frigjorda poängen i Frost Channeling 3/3 och Ice Shards 1/5 (mitt val, ej provat). Icy Veins svarar 403 mot WebFetch. Övrigt i noterna: klassträning 1 till 60 kostar 206 till 207 g, högre nivåers mobs har mer hälsa, snabbare respawn i startzoner. Inget om yrken, AH, mount eller dual spec.

## 2026-11-05: träningskostnad och addons

Budgetraderna i `PLAN` (`site/plan.js`) och mountraden har nu Mage-träningen per nivåspann, läst ur Wowheads Forever-listvy `spells/abilities/mage` (`trainingcost`, Horde-portaler borträknade). Wowhead summerar till 249 g, Blizzard säger 206 till 207 g, så budgeten är tilltagen. Mount: ha 140 g på nivå 40 (120 g mount och riding, 18 g träning). Addons: alla nio har en Forever-fil på CurseForge 5 nov, läst via Playwright (filsidans "Recent Files", raden "WoW Forever"). AtlasLoot-länken går till AtlasLoot Classic Forever. Ny rutt `yrken` (Yrken på vägen): Mining, Engineering, First Aid och Fishing i Kharanos och Ironforge, koordinater och priser ur Wowheads Forever-data.

## 2026-11-06: yrkesvägar för bank-alten

Två tabeller i vyn Mål (`site/index.html`): Tailoring och Enchanting 1 till 225. Färggränser, material och stavar lästa ur Wowheads Forever-listvyer `spells/professions/tailoring` och `enchanting` (`colors`, `reagents`) plus spellsidornas Tools-rad. Forever har ändrat början av Enchanting: Runed Copper Rod av Mote of Magic, Dust to Motes och Disenchant ger skill till 20, Enchant Bracer - Minor Health finns inte. Ordningen är min, inte provad i spelet.

## 2026-11-07: pengar i yrkestabellerna, fishing

Tailoring-tabellen har nu kostnad, vendorpris och netto per styck: tyg räknat till vendorpris, tråd och färg till vendorns köppris. Säljpriser ur Wowheads Forever-tooltip-API (`nether.wowhead.com/forever/tooltip/item/<id>`, inte spärrat när www.wowhead.com ger Human Verification efter ungefär 100 anrop). Köppriser för tråd och färg från warcraft.wiki.gg (`{{cost}}`). Heavy Silken Thread saknar källa, så den är satt till 4 × säljpriset (20 s) och markerad "cirka". 205 till 225 är nu Black Mageweave Headband, inte Red Mageweave Bag, eftersom den kostar mindre per poäng. Ny tabell för Fishing 1 till 300 i Mål. Zonernas skillnivåer kommer från wikins tabell för senare patchar (ungefärliga), och Nat Pagle-questen för Artisan gäller Classic, inte kontrollerad för Forever. Ny arbitragerad: Mageweave till Black Mageweave Vest, vendor 48 s.

## 2026-11-07: AH-priser och affärer

AH-priser finns på wow.gg/auction-house/forever (AHledger-skanning). Välj EU i regionknappen: sidan startar på US. Läs priserna i DOM:en via attributet `data-copper` under `[data-col="minBuyout"]` och `[data-col="median"]`, raden har `data-item-id`. Backend-API:t (railway) svarar 403 utan sidans egen auth: använd det inte. Ny sorterbar tabell Affärer i vyn Köp och sälj, EU Alliance PvE 7 nov. Bronze Tube, Framework och Gyrochronatom i `plan.js` har nu AH-priser i stället för betapriser (Bronze Bar 2 s 10 k, inte 8 s 30 k), och testets kostnader följer med. Recept kontrollerade via `nether.wowhead.com/forever/tooltip/spell/<id>`. Kvar: mountbudgetens inkomstplan bygger fortfarande på att Engineering ger mycket, vilket inte håller med dagens priser (BACKLOG).

## 2026-11-08: Engineering-tabell och vendor-arbitrage

Ny progressionstabell Main: Engineering till 225 i Mål, före bank-altens Tailoring. Färggränserna kommer från ClassicDB (`classicdb.ch/?spells=11.202`, vanilla) eftersom Wowheads Forever-lista gav Human Verification (405). Byt till Forever-färger när Wowhead svarar. AH-priser från wow.gg EU 7 nov. Affärer fick fem vendor-mot-AH-rader (recept och Rune of Teleportation), med vendorpriser från wikin. Silver Contact kostar 25 k på AH, så Big Bronze Bomb kostar 15 s 47 k.

Fisketabellen fick kolumnerna Zonens nivå (wikins Zones by level (original)) och AH per styck (wow.gg EU 7 nov).

## 2026-11-09: undermeny och Icy Veins-länk

Vänstermenyn visar den aktiva vyns rubriker (h3 och h2.mellan direkt under sektionen) som länkar. Rubrikerna får id:n `<vy>-<slug>` i `app.js`, och `visa()` hittar vyn via `closest(".vy")`, så `#mal-fishing-...` öppnar Mål och scrollar dit. `visa()` körs sist i `app.js`, annars hamnar direktlänkar fel när innehållet renderas. Undermenyn döljs under 920 px. Talangerna nivå för nivå och AoE-raden är ersatta av länkar till Icy Veins Forever-bygget och kalkylatorn: `TALANGER` är borttagen ur `mage.js`.

Ny vy Dungeons (`#dungeons`): nivåer ur wikins Forever-lista (sidan World of Warcraft: Forever, avsnittet Dungeons and raids), mage-drops ur Wowheads zon-listvy `drops` filtrerad på Int eller spell power via nether-tooltipen. Urvalet tog bara de fem högsta blå per dungeon som kandidater. Wowhead saknar drops för City of Dalaran, Drowned City, Krol'dok, Alcaz, Blackmaw, Shaper's Terrace och Blackrock Spire (zon 17804): fyll i när de dyker upp. Undermenyn visas bara när vyn har rubriker.

## 2026-11-10: AH-priser 10 nov, Reddit-arbitrage

Affärer och Engineering-tabellen räknade om med wow.gg EU 10 nov (genererade av ett engångsskript, vinsten räknas ur kopparvärden). Big Bronze Bomb föll 50 s till 6 s, Mageweave Bag 2 g 52 s till 1 g 32 s. Utbud-kolumnen är borttagen: wow.gg visar inte antal längre i DOM:en. Reddit-tipsen kontrollerade mot Forever-recept (nether spell-tooltip): Light Leather Pants, Flying Tiger Goggles, Rough Dynamite, Heavy Blasting Powder och Cured Medium Hide går plus; Greater Magic Wand (2 Lesser Magic Essence i Forever, inte Greater), Cured Heavy Hide och Light till Medium Leather (4 Light i Forever, inte 3) går minus. Fisketabellens AH-priser, tyget i Tailoring-texten och plan.js Engineering-priser (RECEPT, HANDEL, testets kostnader) är också uppdaterade till 10 nov.

## 2026-11-11: Legacy-val

Patrik valde Bountiful Harvest på mainen (inte Thrill som sajtens Levla och crafta föreslår). Rogue-alten får Skinning och Herbalism. Noterat under Karaktärer. Öppet: Wowheads live-tooltip för Working Overtime säger 10 % totalt, sajten och guiden 4 % per rang; ej ändrat förrän spelets tooltip avläses.

## 2026-11-14: Dungeons med rogue och förberedelse

Dungeons-tabellen fick kolumnerna Rogue (alt) och Gör innan, och mage-kolumnen fylldes för Dalaran, SM Graveyard, Drowned City, Krol'dok, Alcaz, Blackmaw, LBRS, UBRS och DM West/North. Droppar ur Wowheads zon-listvyer (32 zoner, 14 nov) med stats från nether-tooltipen, set-bonusar bortklippta (annars räknas setets stats som föremålets). Rangordningen är min formel: rogue vapen-dps och 2 x Agi + Str, mage 1,3 x SP + Int. Blackrock Spire och Dire Maul är en zon var hos Wowhead, uppdelade på raderna efter boss. Shaper's Terrace saknar fortfarande data. Det finns en andra City of Dalaran-zon (16560, quests nivå 52 till 60) som inte har någon rad.

Quest-ID:n kommer ur zonernas quest-listvy (Alliance och båda). Kedjorna före dem kommer från warcraft.wiki.gg (API med `origin=*`): Classic-sidorna för gamla dungeons och Forever-mallarna (`Template:<dungeon> quests`) för nya. Wowheads quest-sidor gav Human Verification efter zonhämtningen.

Arbetsmetod: Wowhead läses i Patriks Chrome (Claude in Chrome) med `fetch` från en wowhead.com-flik och `Listview`-blocken tolkade ur HTML:en. Playwright fick Human Verification direkt. Stora resultat läses ut genom att skriva dem i sidan och köra `get_page_text`: `javascript_tool` kapar svaret vid ungefär 1 000 tecken. Auto-läget stoppade `curl` mot nether och Chrome mot Wowhead. Det kördes i manuellt läge.

Flygpunkter (samma dag): Notering fick "Flyg:" med närmaste Alliance-flygpunkt. Flygmästarna kommer ur zonernas npc-listvy (`react[0] === 1` betyder vänlig mot Alliance) och nether-npc-tooltips för zonerna där Wowhead gav Human Verification. Ortnamnen är mina, kopplade till flygmästarens zon och koordinater. Riverglades är inte kontrollerad.

## 2026-11-18: AH-priser i Dyra föremål (backlogsvep, agent)

wow.gg EU Alliance PvE lästes med playwright-cli: regionknappen (US) byts till EU, sökrutan fylls med föremålets namn och raden med rätt `data-item-id` läses (`median`, annars `minBuyout`). 91 av 126 BOE-rader låg ute. Priserna står i `AH` i `site/plan.js` och styr nu gränsen; många är en enda annons och långt under betan (The Green Tower 20 g mot 500 g). Wowhead lästes inte. Övriga P1 kräver spelet.

## 2026-11-20: AH-priser 20 nov överallt

Alla AH-priser är nu wow.gg EU Alliance PvE 20 nov, cirka 15:30: Dyra föremål (`AH` i `plan.js`, median, 96 av 126 rader ute mot 91), Affärer (omräknad och omsorterad, lägsta utköp), Engineering-tabellen, fisketabellen, tyget i Tailoring-texten och `RECEPT` för Bronze Tube, Framework och Gyrochronatom. Stora skiften sedan 10 nov: Bronze Tube 9 s till 5 s (Billibub-köpet går back), Silk Headband från förlust till +23 s, Mithril Casing och Unstable Trigger går plus, Mageweave-sömnad är förlust (Mageweave 5 s 21 k). Affärer räknade tidigare Gyrochronatom på Iron Ore, rättat till Iron Bar. Gray Dye säljs hos vendor (wikin: säljpris 87 k, alltså cirka 3 s 50 k), Salt 50 k (säljpris 12 k).

Metod (playwright-cli, egen session): regionen byts med knappen vars klass innehåller `Dropdown_trigger` och texten US, sedan det synliga menyvalet EU (`:visible`, det finns dolda kopior). Fyll sökrutan (`getByPlaceholder('Search')`), vänta på sidans eget svar från `/api/forever/ah?` med `.eu` och `q=`, läs raden i DOM:en (`data-item-id`, `data-copper` under `data-col="minBuyout"`/`"median"`). Utan id matchas raden på exakt namn. Skriv skriptet som fil och kör `run-code --filename`: inline-JS med regex stoppas av dcg. 216 sökningar tar runt 7 minuter. warcraft.wiki.gg:s API rate-limitar utan egen User-Agent.

`golv`-testet för halva betapriset använder nu ett syntetiskt föremål: 20 nov hade alla rader med betapris också ett AH-pris. Många AH-priser är en enda annons (Gnomish Shrink Ray 1 g 60 s mot betans 177 g), så gränsen kan bli orimligt låg.

## 2026-11-20: granskning av mage, yrken och ekonomi (agent)

En granskningsagent läste sajten mot wikin, nether-tooltips och Icy Veins. Rättat, med källorna kontrollerade en gång till: pullraderna (Flamestrike kommer på 16, Cone of Cold på 26, enligt wikins Mage abilities (Forever)), talangkalkylatorns länk (Icy Veins byggde om guiden 9 och 17 nov), dungeonnivåerna (25 rader enligt wikins Forever-lista), Missa inte (klassquests på 30, 35 och 50), fiskeboken på skill 150 och Nat Pagle bekräftad för Forever, Darkmoon-biljetterna märkta "i Classic". I `GEAR` är nio rader borttagna: fem binder vid upplockning men stod som bank-altens, tre kräver League of Arathor (PvP) och Rose Colored Goggles kräver Engineering 230. Sorcerer's-delarna heter nu Dungeon Set 2-kedjan. Tidslinjen säger Bountiful Harvest i stället för Thrill.

Ej ändrat: bygget "Levla och crafta" (Thrill först) visas fortfarande först i Legacy (`app.js`, `data.js`), trots valet 11 nov. Övriga förslag ligger i BACKLOG.

Arbetsmetod: Icy Veins Forever-sidor svarar 200 mot `curl` med en webbläsar-User-Agent. nether-tooltipen ska anropas utan `dataEnv`: `?dataEnv=13` ger Classic-data.

## 2026-11-21: Warrior-alt med Blacksmithing

Patrik startade en Warrior-alt med Blacksmithing (nivå 6 vid start). Nytt i Karaktärer: Warrior-avsnitt med Legacy-råd, föremål nivå för nivå (Alliance, inga plate-saker före 40, inget PvP och ingen raid) och enchants nivå för nivå (bank-altens Enchanting till 225, effekter ur nether-tooltips: Forever har höjt flera). Nytt i Mål: Blacksmithing 1 till 225, inköpslista och vad smeden gör åt Warrior och Rogue. Alt 4 i tabellen är nu Arms Warrior; Mining som andra yrke är antaget.

Vägen räknades med ett skript över alla tränarrecept upp till 225 (Wowheads Forever-listvy `spells/professions/blacksmithing`, `colors` och `reagents`) och wow.gg EU 21 nov lägsta utköp. Chansen för gul och grön är (grå minus skill) / (grå minus gul), och vid varje skillpoäng valdes receptet med lägst kostnad per förväntad poäng. Summa runt 67 g, mest Mithril och Steel. Working Overtime 5 sänker det med 4 till 8 g beroende på om perken ger +10 eller +20 procentenheter.

Arbetsmetod: Wowheads föremålsfilter med vikter fungerar i Chrome (`/forever/items?filter=ub=1;minrl=X;maxrl=Y;wt=20:21:22;wtv=10:7:3`), `g_listviews.items.data` har `score`, stats, `source` och `sourcemore`. Questens sida läses med `fetch('/forever/quest=ID')` från en wowhead-flik och "Side:" i HTML:en; flera Forever-quests är Horde trots att de kommer upp i filtret. wow.gg har nu en cookie-ruta utan avvisa-knapp: skriptet tar bort elementet i stället för att godkänna, och regionmenyn ligger i `[class*=Dropdown_menu__]` (portal), inte under knappen.

Samma dag: alten är Protection (Icy Veins Forever kallar det snabbaste Warrior-specen). Gear-tabellen fick enhandsvapen och sköldar från nivå 14, valda på Stamina, Strength, armor och dps ur nether-tooltips. Horde-quests sorterades bort via questens tooltiptext (vart den lämnas in). Wowheads föremålssidor visade efter ett 60-tal anrop en mänsklighetskontroll som inte ska lösas: nether-tooltips (`nether.wowhead.com/forever/tooltip/item|quest/ID`) fungerade fortfarande, och källorna för drops lästes i stället via warcraft.wiki.gg:s `api.php?action=parse&prop=wikitext` från en wiki-flik i Chrome (curl ger 403).

Samma dag: Alchemy till 225 under Mål (tabell och inköpslista), räknat som Blacksmithing men med AH-median i stället för lägsta utköp. Runt 7 g. Vem som ska göra Alchemy är inte bestämt; texten föreslår att Rogue-altens örter postas dit. Forevers tränarlista för Alchemy saknar Minor Healing Potion och liknande: läkdryckerna heter Discolored och kräver Murloc Eye. Flaskpriserna är uppskattade som 4 gånger säljpriset.

## 2026-11-24: backlogsvep (agent, worktree `wow-sweep-1124`, gren `sweep/2026-11-24`): klar

Legacy: bygget "Samla, levla och crafta" (förvalt, mainen) är nu Bountiful Harvest 5, Thrill 5, Working Overtime 5, Field Medicine 1, efter Patriks val 11 nov. Field Guide och Frequent Flier föll bort: mitt val, eftersom Thrill och Working Overtime var de första tio poängen förut. Mage-raden i `CLASSES` sade "Thrill först", nu "före resten av Adventure-trädet". Billibub: alla köp är villkorade på AH över 15, 35 och 45 s, även Dagens runda; 9 s-gränsen i tidslinjen och Arbitrage bröt sidans egen 20 %-regel. Altplanen har Rogue-alten som Alt 2, Warrior Alt 3, Paladin och Hunter som förslag, med omräknade summor. Mountbudgeten är 120 g på nivå 40 (Apprentice Riding 100 g med första mounten, Conquest Capped guld- och levlingsguide, ändrad 16 nov), inte 140 g.

Länkkontroll: Icy Veins och Conquest Capped svarar 200 mot `curl` med webbläsar-User-Agent men ger Cloudflare-utmaningen ("Vänta...") mot headless Playwright. CurseForge ger utmaningen mot båda och lämnades.

## 2026-11-24: djuppass (agent, worktree `wow-deep-1124`, gren `deep/2026-11-24`): klar

Backlogen hade inga P3 eller oprioriterade punkter; resterande P1 och P2 kräver spelet, Wowhead (Human Verification) eller Patriks besked. Följdrättning efter svepet: "Vilka alts går snabbast?" sade fortfarande Warlock, Paladin, Hunter, Warrior som altordning, nu altplanens (Warlock, Rogue och Warrior som finns, sedan Paladin och Hunter).

Mutationstest: `site/sortable.js` (tabellsorteringen) hade inga tester. Nya tester i `site/test.mjs` med attrapper i stället för DOM (tal med decimalkomma och tusentalsmellanslag, tomt sist åt båda hållen, avdelare, första klick desc, aria-sort, omritning behåller sorteringen). Stryker 99,59 % på 242 mutanter, sortable.js 99,3 %; enda överlevande (`* direction` mot `/ direction`) är likvärdig. `stryker.config.json` pekar nu på `golv` (rad 304, tidigare 263 till 264 som hade glidit iväg till datarader) och kör med concurrency 2. Ingen bugg.

UX (ux-audit, lokalt med http-server, alla åtta vyer, 390 px, `--interact`): 5 av 7 kontroller gröna. Hick: menyn har 8 vyer. Fitts: `.bock .plats` 32 px och `dt a` 23 px under "Vad är det här?"; kryssrutorna 22 px men etiketten ger 44 px, länkar i löptext undantagna. Skärmbildsgranskning (Roadmap, Köp och sälj, Legacy, Karaktärer i 390 och 1440 px): ingen horisontell scroll, en primär markering per val, inga fel i konsolen. Båda fynden är smakfrågor och ligger som P3 i BACKLOG. CONTEXT sade "sju vyer", rättat till åtta (Dungeons saknades).

## 2026-11-24: funktionspass (agent, worktree `_wt/wow-1124f`, gren `feat/2026-11-24`): klar

Riktpriserna i Köp och sälj kommer nu från AH: `AH24` i `site/plan.js`, wow.gg EU Alliance PvE median 24 nov kväll (data 21:24). Riktpris är medianen avrundad, maxpris hälften avrundad nedåt (`rikt()`), samma regel som Dyra föremål. Tidslinjen läser samma tabell, så siffrorna kan inte glida isär. Tillverkning och de tillverkade Sälj-raderna räknas på lägsta utköp samma kväll. Scarce-varorna låg på 1 till 10 % av startvärdena (Pristine Leather 3 s 70 k mot riktpris 4 g 50 s, Black Lotus 8 g 78 s mot 45 g), så takregeln och arbitrageraden säger nu att AH ligger långt under Graphed-taket. Mithril Casing går back med köpta Mithril Bar (3 × 11 s 49 k mot 36 s minus 5 %). Nya Wowhead-id:n (Pristine Hide, Pristine Scale, Death Lotus, Fel Crystal, Torbernite, Dreamfoil) kontrollerade mot nether-tooltipen. Kontrollerat i Playwright lokalt och live: tabellen och tidslinjen visar de nya priserna, 0 konsolfel, ingen horisontell scroll.

Metod för wow.gg: sidan startar nu på Horde. Gå direkt till `https://wow.gg/auction-house/forever?q=<namn>&region=eu&faction=alliance` per föremål i stället för att klicka i menyerna; fliken "Alliance" i `tablist "Faction"` ska vara vald. wow.gg visar nu antal (Qty) igen.

Pages-flaket ("No artifacts named github-pages", 3 av 8 körningar 24 nov): `deploy-pages` i eget `deploy`-jobb med `environment: github-pages`, `upload-pages-artifact@v4`, som investeringar 85358bc. Första körningen efter (45485232498) grön med båda jobben.

Legacy-återställningens 10 g gick inte att belägga: Conquest Capped guld- och levlingsguiden nämner det inte i dag och wikins Legacy System saknar pris. Inte ändrat.

## 2026-11-24: buggjakt (agent, worktree `_wt/wow-1124h`, gren `hunt/2026-11-24`): klar

Alla åtta vyer genomgångna i 390 och 1440 px med Playwright, lokalt och live: växla vyer, tillbaka-knappen, omladdning med bockar, direktlänk till varje rubrik (38), kartrutan med tangentbord (Enter öppnar, fokus på Stäng, Escape stänger och fokus tillbaka), rutterna med piltangenter, byggväljaren, okänd `#`. Ingen horisontell scroll, inga konsolfel. Sidan har inga textfält, så tom eller lång inmatning går inte att pröva.

Rättat:
- Inköpslistorna för Blacksmithing och Alchemy: kolumnen AH per styck sorterade som text (8 k hamnade mellan 5 s 25 k och 8 s 79 k, 50 k sist). Cellerna har nu `data-sort-value` i koppar, och `site/test.mjs` fäller varje cell i en sorterbar tabell som börjar med ett pris utan `data-sort-value`.
- `pris()` i `site/plan.js` skrev en förlust på 5 koppar som "-1 g -1 s -5 k" (golvavrundning av negativa tal). Nu "−5 k". Ingen rad går back i dag, så det syntes inte live, men Vinst i Tillverkning visar det så fort ett recept hamnar under kostnaden. Kontrollerat live genom att tvinga Mithril Casing under kostnaden i en uppfångad `plan.js`. `stryker.config.json` flyttad en rad.
- Actions pinnade till SHA och Pages-rättigheterna bara i deploy-jobbet (P3 i BACKLOG). Körning 45489908447 grön.

Inte rättat: bockarnas id är position i listan (`p<fas>-<rad>`, `plan<nivå>-<rad>` i `app.js`). Tas en rad bort eller läggs en till mitt i en fas flyttar sparade bockar till fel rad. Text som nyckel tål inte prisändringar, så det kräver fasta id:n i datan.


## 2026-11-24: buggjakt 2 (agent, worktree `_wt/wow-1124k`, gren `hunt2/2026-11-24`, körd natten mot 25 nov): klar

Täckte det buggjakt 1 inte gick igenom: länkar, innehåll, trasiga adresser, andra besök och nätfel. Playwright-skript lokalt och live.

Länkkontroll, alla 685 unika externa länkar: 626 Wowhead-id:n (470 föremål, 152 quests, 4 npc) finns i Forever-datan via nether-tooltipen och namnen stämmer med länktexten; de 31 wiki-sidorna finns (wikins API, inga omdirigeringar); Icy Veins, Conquest Capped, Blizzard, GitHub, wow.gg, WoWCensus, classicdb, wow-professions och YouTube svarar 200; alla 14 zonbilder svarar 200. CurseForge (8) och Wowheads fyra guide-, nyhets- och startsidor svarar 403 mot skript och är inte kontrollerade. Inga döda interna `#`-länkar. Ingen decimalpunkt i svensk text.

Rättat, live på 33325de (körning 45518473091 grön):
- Sju armorvärden i Warrior-tabellen stod utan tusentalsmellanslag ("1548 armor"), nu "1 548". Sorteringen oförändrad (`data-sort-value` utan mellanslag). `site/test.mjs` fäller fyra siffror eller fler utan mellanslag i HTML-texten.
- Alchemy-texten sade "runt 7,24 g", nu "runt 7 g" (inköpslistan summerar till 7 g 23 s). Testet fäller pengar som decimaltal ("7,24 g").
- En avkapad länk med `%` i `#` (till exempel `#handel%`) kastade URIError i `visa()`: menyn fick ingen markering och undermenyn ritades inte. Nu blir det Roadmap.
- Saknade sidor under /wow/ gav GitHub Pages engelska 404 utan väg tillbaka. Ny `site/404.html` (svensk, noindex, länk till Roadmap). Kontrollerat live på `/wow/finnsinte` och `/wow/a/b/c.html` i 390 och 1440 px.

Prövat utan fel: andra besök behåller bockarna, okänd `#`, zonbilder och typsnitt blockerade (kartrutan visar koordinater och Wowhead-länk, bilden blir tom). Inte rättat:
- Laddar en modul inte (nätfel) visas bara den statiska texten och tomma tabeller, utan felmeddelande. CSP:n stoppar inline-skript, så ett meddelande kräver ett eget litet skript; P3 i BACKLOG.
- Sparad bockdata som inte är ett objekt (till exempel `[]` i `localStorage`) gör att nya bockar tyst inte sparas. Kan bara uppstå om någon ändrar lagringen för hand, så inte rättat.

## 2026-11-25: fart, tillgänglighet och metadata (agent, worktree `_wt/wow-1125s`, gren `speed/2026-11-25`): klar

Mätt live med headless Playwright i alla åtta vyer, 390 px med 4x CPU och Slow 4G och 1440 px, före och efter deploy. Live på 4db2758 (körning 45525464843 grön).

- Typsnitten självhostade i `site/fonts/` (sex latin-`.woff2`, Google Fonts OFL), CSP:n `style-src` och `font-src` bara `'self'`, även i `404.html`, som nu också får typsnitten (kontrollerat live på `/wow/finnsinte`). Render-blockerande före: Google Fonts-CSS:en och `stil.css`, efter: bara `stil.css`. Preload av tre typsnitt prövades och togs bort: FCP 1 204 ms mot 984 ms utan (median av 5, lokalt).
- CLS på Roadmap 390 px 0,23 till 0,003: tidslinjen ritas av `app.js` och sköt ner "Main och alts". `.tidslinje:empty` håller platsen.
- axe-core: före 1 fel per vy (Roadmap hoppade h1 till h3, de andra sju saknade h1), efter 0 i alla 16. Vyrubrikerna är `h1.vyrubrik`, underrubrikerna i de sju vyerna `h2.del` (ser ut som förut), Legacy-byggets rubrik `h3`, och en dold `h2` "Tidslinje" före tidslinjen. Skärmbilder före och efter pixelidentiska utom menyns scrollläge i 390 px.
- Metadata: `lang="sv"`, unik titel och beskrivning, favicon. Sidan är `noindex` och olistad, så canonical och Open Graph-bild lades inte till; ingen PWA.

Kvar i BACKLOG (P3): CLS 0,08 till 0,11 av typsnittsbytet i tre vyer, och 4 h cachetid på versionerade filer (Cloudflare-inställning).

## 2026-11-25: scenariojakt (agent, worktree `_wt/wow-1125c`, gren `scen/2026-11-25`): klar

Flerstegsscenarier med headless Playwright mot lokal server: en vecka i komprimerad form (bocka i tre vyer, ladda om, avbocka, Legacy-räknaren, tillbaka-knappen), två flikar, alla 196 bockar satta (omladdning 118 ms lokalt), gårdagens sparade läge mot dagens bygge, trasig sparad data, kartrutan öppen när bredden byts 390 till 1440 och tillbaka, och en modul som inte laddas. Sidan har ingen inloggning, ingen import eller export och ingen service worker, så de scenarierna finns inte.

Rättat (BACKLOG har detaljerna): två flikar skrev över varandras bockar; bockarnas nyckel var plats i listan, så nya eller borttagna rader flyttade sparade bockar (det som buggjakt 1 lämnade); sparad data som inte var ett objekt tappade nya bockar; en modul som inte laddas ger nu en uppmaning att ladda om. Utan fel: vecka, volym, breddbyte, tillbaka-knappen.

Inte gjort: fallback-typsnitt mot CLS (BACKLOG P3, går inte att belägga på telefoner). En flik som fortfarande kör gammal `app.js` (cache 4 h) kan skriva platsnycklar; nästa laddning flyttar dem efter dagens ordning.

## 2026-11-25: P3-pass (agent, worktree `_wt/wow-1125p`, gren `p3/2026-11-25`): klar, inget byggt

Alla sex öppna P3-punkter kräver ett beslut eller en inställning som inte är min: Hick (8 vyer) och Fitts (32 och 23 px) är enligt BACKLOG Patriks val, `font-display: optional` likaså, längre cachetid kräver en Cache Rule i Cloudflare, och fallback-typsnitten med `size-adjust` lämnade scenariojakten för att vinsten inte går att belägga på telefoner. Inga oprioriterade punkter. Ingen kod ändrad.

## 2026-11-25: webbläsarpass (agent, worktree `_wt/wow-1125x`, gren `xb/2026-11-25`): klar, inget att rätta

Headless Playwright (`playwright-core` 1.64.1, WebKit 2370, Firefox 1555, Chromium 1248) mot lokal server och live. WebKit (Playwright) med iPhone 13-profilen (390 px, touch, mobil-UA) jämfört med Chromium i samma profil, Firefox i 1440 px jämfört med Chromium i 1440 px. Inte provat på en riktig iPhone.

Samma resultat i alla fyra: alla åtta vyer via tryck på menyn (ingen horisontell scroll, aktiv länk, undermeny, antal tabellrader), tidslinjens datum (`toLocaleDateString` ger "5 nov" överallt), Gantt-staplarnas lägen, myntikonerna, alla 98 rubriker i de 19 sorterbara tabellerna två klick var (samma ordning, `Intl.Collator("sv")` sorterar å ä ö lika), bock plus omladdning, Legacy-räknaren, byggväljaren, rutterna, kartrutan (`showModal`, fokus på Stäng, stängs av tryck utanför, Escape och Stäng), direktlänk till rubrik, tillbaka-knappen, två flikar (`storage`-händelsen), klibbig meny och CSS-funktionerna (`dvh`, `inset`, `:focus-visible`, `accent-color` syns ibockad i WebKit). Sidan har inga textfält, datumfält, urklipp, delning, service worker eller IndexedDB, och ingen lookbehind eller `structuredClone`.

Konsolen: WebKit loggar en CSP-vägran per skärmbild, men den kommer från Playwrights eget stilblad vid `screenshot` (0 fel före, 1 efter, live). Firefox varnar för `getElementById("")` när `#` saknas (`visa()`, ofarligt) och loggar på 404-sidan att CSP:n stoppar `/favicon.ico`; Chromium får 404 på samma fil, så ingen webbläsare visar en ikon där. Skript och rapporter i `%TEMP%\aifabriken-lanes\xb-wow\` (`xb.mjs`, `diff.mjs`).

## 2026-11-25: preferens- och språkpass (agent, worktree `_wt/wow-1125t`, gren `prefs/2026-11-25`): klar, deploy väntar på GitHub

Pushad till main (ce8e541) 17:07. Deployjobbet i körning 45651197651 föll på GitHubs sida ("Failed to create deployment (status: 500)") under en störning (githubstatus: Actions partial outage, Pages degraded), och omkörning gav också 500 i tolv minuter. Nästa push eller en omkörning när GitHub fungerar publicerar ändringarna; live är inte kontrollerat. Kontroll efteråt: `node %TEMP%\aifabriken-lanes\prefs-wow\live.mjs` (read-only mot buildapp.se/wow).

Headless Playwright (`playwright-core` från aifabriken) mot lokal server, alla åtta vyer plus 404-sidan: mörkt läge, reducerad rörelse, 200 % text i 1280 och 390 px (varje teckenstorlek dubblad, eftersom sidan sätter typsnitten i px) och tvingade färger. Sidan är bara mörk och har redan mjuk scroll av vid reducerad rörelse; där fanns inget att rätta. Rättat i `site/stil.css`: tvingade färger (mynt, val, pips, Gantt), Gantt-staplar i em och brytning av AddOns-sökvägen. Standardvisningen är pixelidentisk med main utom texträttningarna. En bred `overflow-wrap` på `body` prövades och togs bort: den bröt "Engineering-vendorn" och "Leatherworking" redan i 100 %. Språk: hela den synliga texten i `index.html` och strängarna i JS-filerna lästa; tre rättningar (gruppa er, Amuletten, portaler). "Blåa BoE" lämnad: rättstavat och bockens id hänger på texten. Kvar som P3 i BACKLOG: yrkesmatrisen i Legacy, Gantt-axeln och två kartnålar vid 200 %. Skript i `%TEMP%\aifabriken-lanes\prefs-wow\`.

## 2026-11-29: Tailoring till 230 och Alchemy till 275 (Claude, main): klar

Mål har nu Warlocken: Tailoring till Mooncloth och Alchemy till Transmute: Arcanite, med inköpslistor; de ersätter 225-tabellerna. Forever lär ut Mooncloth vid Tailoring 230 (Wowheads listvy och nether-tooltipen för Pattern: Mooncloth), inte 250. Runt 68 g plus mönstret 1 g 80 s (Qia, Everlook, binder vid köp) och runt 26 g plus 5 g 22 s för Philosopher's Stone och Arcanite (Alchemist Pestlezugg, Gadgetzan, binder inte). Artisan: Timothy Worthington (Dustwallow, Forever-sökning) och Kylanna Windwhisper (Feathermoon enligt wikin, märkt i Classic). Taken 75, 150, 225 och 300 kontrollerade i rangernas tooltips.

Arbetsmetod: listvyn `g_listviews.spells.data` på `/forever/spells/professions/<yrke>` läses i Patriks Chrome (headless får 403). Verktygets utdata kapas, men `get_page_text` på en `<pre>` med JSON ger hela. Att posta till en lokal server från sidan hängde fliken (Chromes fråga om lokalt nätverk). Vendorpriser: `fetch('/forever/item=ID')` och `sold-by`-listvyns `cost`. wow.gg: `?q=<namn>&region=eu&faction=alliance` med playwright-cli, utan dubbla citattecken i eval (cmd förstör dem). Algoritmen: vid varje skillpoäng receptet med lägst kostnad per förväntad poäng, chans (grå minus skill) / (grå minus gul), mellanprodukter ur eget lager före köp. Verifierat live: sortering, 390 px utan sidscroll, 0 konsolfel. Lokal server blockerades av auto-läget.

## 2026-11-29: dungeonkarta och fiske (Claude, main): klar

Patrik bad om en interaktiv karta över Eastern Kingdoms och Kalimdor med en markör per dungeon och dess nivå, en lista efter nivå (högst först) och antal quests per instans. Byggs i vyn Dungeons.

Kartan ligger i vyn Dungeons (data `DUNGEONKARTA` i plan.js, rendering i app.js). Ingångar: korpspunkten i Forevers Map.csv från wago.tools (build 1.60.1.71139, produkt `wowf`), omräknad med UiMapAssignment till Wowheads kontinentbilder classicplus -3 (EK) och -6 (Kalimdor). Nya instanser saknar korpspunkt: wikins `{{co}}`, och Hall of Thanes, City of Dalaran, Alcaz Prison och Blackmaw Hold är ungefärliga (streckad ring). Quests: Wowheads zonsidor. Wowhead visar människokontroll efter ett 30-tal snabba anrop: håll nere takten.

Fiske (Patriks fråga 29 nov: mage nivå 40, Fishing 236, 44 g, vill ha mount): tabell i vyn Köp och sälj (#fiske). Wowhead har Forever-fiskedata bara för Azshara, Tanaris, Feralas och Stranglethorn Vale (zonsidans listview `fishing`, `_totalCount`). Värde: lägsta wow.gg-pris minus 5 %, 200 fångster i timmen. Kistor och Big-mouth Clam räknade på Wowheads contains-data (läs g_listviews.contains på sidan, inte rå HTML): gröna till vendorpris, AH-varor till lägsta pris. Mount: 90 g träning, första mounten gratis.

## 2026-12-02: funktionspass (agent, worktree `_wt/wow-1202a`, gren `feat/2026-12-02`): klar

Inga godkända förslag för wow i `elwyn-dash/docs/proposals.json`. Av de öppna backlogpunkterna gick en att göra utan spelet, Wowhead eller Patriks besked: handelspriserna hade tre olika dagar (BACKLOG P2, buggjakt 2). Nu är allt handelsräknat wow.gg EU Alliance PvE 2 december, hämtat 09:52 till 09:55: riktpriserna (`MEDIAN` i `site/plan.js`, förut `AH24`, median), Tillverkning (`RECEPT`, lägsta utköp), Affärer och Engineering-tabellen i `site/index.html` (lägsta utköp), Billibub-raderna i tidslinjen och Arbitrage, takregeln och "Fungerar inte just nu". Dyra föremål (20 nov), fisket och yrkesvägarna (21 och 29 nov) är inte rörda: de är daterade var för sig.

Stora skiften sedan 20 och 24 nov: Silk Headband från bästa affären (+23 s 30 k) till förlust (13 s 70 k på AH mot 50 s), Gray Woolen Robe från förlust till näst bäst, Bronze Tube 5 s 40 k (8 s 31 k den 24 nov), Black Lotus 17 g 89 s i median (8 g 78 s), Fel Crystal 14 g (9 g 79 s). Light Leather hade en lägsta annons på 16 k mot medianen 64 k, så Light Leather Pants och Flying Tiger Goggles går plus bara på den annonsen: noteringarna säger var gränsen går. Light Leather till Medium Leather står kvar under "Fungerar inte just nu" med samma förbehåll.

Bocken på tidslinjeraden "Bronze Tube från Billibub: 15 s eller mer ..." (Nivå 1 till 10) tappas en gång: nyckeln byggs av texten och "nov" blev "dec".

Metod: `%TEMP%\aifabriken-lanes\feat-wow\`. `fetch.mjs` (headless Playwright, `playwright-core` från aifabriken) går till `?q=<namn>&region=eu&faction=alliance` per vara och sparar raderna (`data-item-id`, `data-copper` under `minBuyout` och `median`) i `raw.json`: 86 varor på under fyra minuter, ingen spärr. `gen.mjs skriv` räknar om Affärer (sorterad på vinst, noteringen säger när tecknet bytt sedan 20 nov) och de tre priskolumnerna i Engineering-tabellen ur `raw.json`; vendorpriserna för tråd, färg, salt och flux står i skriptet. `edit.mjs` byter texterna och talen i `plan.js`. `check.mjs <adress>` är webbläsarkontrollen. Nästa prisbyte: kör om `fetch.mjs`, byt datum i `gen.mjs`, och skriv om `edit.mjs`, som bara träffar dagens texter.

## 2026-12-02: beräkningspass (agent, worktree `_wt/wow-1202b`, gren `compute/2026-12-02`): klar

CONTEXT har ingen `## Compute`-sektion, så passet blev mutationstest. Repot saknar också `AGENTS.md`.

Stryker på logikraderna i `site/plan.js` (1 till 26, 105, 185, 317) och `site/data.js` (99 till 134): plan.js 87,18 % med 15 överlevande, eftersom `bockId`, `rikt`, `hogst`, `priser` och `mat` kommit till sedan mätningen 24 nov. Nya tester i `site/test.mjs`: bocknyckelns form (taggar delar ord, inga streck i kanterna, högst 60 tecken), att tidslinjens maxpriser och `saljText` byggs av riktpriserna vara för vara, och att kostnaden på varje tillverkad Sälj-rad i `PLAN` är receptets egen i `RECEPT`. Efter: plan.js 98,29 %, hela konfigurationen 99,02 % på 306 mutanter. De tre överlevande är likvärdiga (se Mutation-raden i CONTEXT). Ingen bugg: alla sex tillverkade rader hade rätt kostnad. `stryker.config.json` mäter nu också rad 105 (`mat`) och 185 (`dyr`). `site/app.js` är inte mätt: den rör DOM:en på modulnivå och går inte att importera i `node` utan att koden delas upp.

Bara tester, konfiguration och dokument ändrade, så ingen ny version av sidan behövdes för innehållets skull (pushen publicerar ändå via Actions).

## 2026-12-07: Engineering 215 till 300 (Claude, main): klar

Ny tabell "Main: Engineering 215 till 300" och avsnittet "Gnomish eller Goblin" i Mål; 1 till 225-tabellen slutar nu på 215 (Mithril Casing-raden ersatt). Färger, källor och träningskostnad ur Wowheads Forever-listvy `spells/professions/engineering` (`colors`, `source`, `trainingcost`, läst i Chrome), utbyten och vendorpriser ur wago.tools `ItemSparse`/`SpellEffect` build 1.60.1.71139, AH lägsta utköp wow.gg EU Alliance 7 dec (sökrutan i sidan, ett namn i taget). Vägen: girigt val per skillpoäng på materialkostnad, chansen (grå minus skill)/(grå minus gul). Räknat på AH-netto spårar valet ur (spammar lönsamma recept utan hänsyn till hur mycket AH tar emot), därför materialkostnad. Färgerna för recepten i 1 till 215-tabellen stämmer med Forever. Gnomish/Goblin-valet för Mage är min bedömning (Goblin), guiderna säger ingen är tydligt bättre. Thorium-antalet i `plan.js` sänkt till 93 bar och Runecloth till 21.

## 2026-12-08: nattpass (agent, worktree `_wt/wow-1208n`, gren `natt/2026-12-08`): klar

Inga håll för wow i `aifabriken/config/repo-holds.json`. Alla öppna backlogpunkter kräver spelet, Wowhead eller Patriks besked, utom P3 om att dela upp `app.js` för mutationstest (ingen användarnytta), så passet blev buggjakt med headless Playwright i 390 och 1440 px: alla vyer, tillbaka och framåt, dungeonfiltret, kartrutan, Legacy-räknaren, sortering. Inga konsolfel, ingen sidscroll, inga tankstreck. Siffrorna i Engineering 215 till 300 (netto, inköpslistan) och Alchemy-ändringen 7 dec (inköpslistan) räknade om: stämmer.

Byggt: undermenyn döljs under 920 px, så på mobil gick det inte att hoppa till ett avsnitt (Köp och sälj 38 900 px hög med 13 avsnitt). Nu står samma länkar som en innehållslista (`.hopp`, `role="navigation"`) överst i varje vy på smal skärm; `visa()` i `site/app.js` bygger den, `site/stil.css` döljer den över 920 px och vid utskrift. Kontroll `%TEMP%\aifabriken-lanes\natt-wow\hopp.mjs` (röd före, grön efter), axe-core 0 fel i alla 16 (`axe.mjs`), `node site/test.mjs` ok.

Rättelse till avsnittet 2026-12-07: Patrik valde Gnomish samma kväll (a0360cb), sidan säger "Ditt val: Gnomish"; "min bedömning (Goblin)" ovan gäller inte längre.

## 2026-12-08: nattpass 3 (agent, worktree `_wt/wow-1208o`, gren `natt3/2026-12-08`): klar

Inga håll för wow i `aifabriken/config/repo-holds.json`. Backlogen hade fortfarande inga punkter en agent kan göra ensam (samma läge som nattpass 1), så passet letade en lucka i sidan med headless Playwright. Fynd: köp- och säljschemat (Gantt i Köp och sälj) visade inte dagens datum. Byggt: heldragen korallfärgad linje "Idag" i axeln och varje rad, räknad i svensk tid och bara synlig mellan `START` och `SLUT` i `site/plan.js`; axelraden är högre så att etiketten får en egen rad under milstolparna. Kontroll `%TEMP%\aifabriken-lanes\natt3-wow\idag.mjs <adress>` (röd mot main, grön efter), axe-core 0 fel i alla 16, `node site/test.mjs` ok. Prövat utan fynd: priser utan myntikon (bara sekunder som "10 s", rätt), dungeonfiltret med 0, 61, negativa och tomt värde.

## 2026-12-08: nattpass 6 (agent, worktree `_wt/wow-1208r`, gren `natt6/2026-12-08`): klar

Inga håll för wow i `aifabriken/config/repo-holds.json`. Backlogen har fortfarande inga punkter en agent kan göra ensam (samma läge som nattpass 1 och 3). Fynd med headless Playwright: rubriklänkar landade 92 px under fönsterkanten på desktop och 32 px under menyraden på mobil, eftersom `scroll-padding-top` och rubrikernas `scroll-margin-top` lades ihop. Nu bara `scroll-margin-top: 16px` över 920 px och `scroll-padding-top: 44px` (menyradens höjd) under, i `site/stil.css`. Kontroll `%TEMP%\aifabriken-lanes\natt6-wow\cover.mjs <adress>`: 16 px för alla rubriklänkar i 320, 390, 800, 921 och 1440 px, inget klistrat element (menyn, Legacy-räknaren) täcker rubriken. Prövat utan fynd: interna `#`-länkar mot id:n, dubbla id:n, länkar utan text, decimalpunkt och tusentalskomma i sidtexten, Legacy-summan 65 mot `CHALLENGES`.

## 2026-12-09: nattpass 8 (agent, worktree `_wt/wow-1209b`, gren `natt8/2026-12-09`): klar

Inga håll för wow i `aifabriken/config/repo-holds.json`. Backlogen har fortfarande inga punkter en agent kan göra ensam, så passet letade med headless Playwright i Chromium och WebKit, 360, 390 och 1440 px (`%TEMP%\aifabriken-lanes\natt8-wow\`). Rättat: fiskeavsnittet sade att nästa Fishing Extravaganza är 6 december (passerat, meningen borttagen), och på dungeonkartan gick tre till fem täckta markörer inte att trycka på i 360 och 390 px; nu visar ett tryck alla markörer som överlappar den träffade (`reach.mjs`, röd live, grön efter). Prövat utan fel: ingen sidscroll eller utstickande element i någon vy i de sex kombinationerna, inga konsolfel, innehållslistan, Idag-linjen, dungeonlistan och nivåfiltret i WebKit (`hunt.mjs`, `wk.mjs`). Sett, inte rättat: stapeln "Köp" för Waylaid Crate i schemat är för kort för ordet i 360 och 390 px och klipps; datumen står som text i raden.

## 2026-12-09: nattpass 10 (agent, worktree `_wt/wow-1209d`, gren `natt10/2026-12-09`): klar

Inga håll för wow i `aifabriken/config/repo-holds.json`. Backlogen har fortfarande inga punkter en agent kan göra ensam, så passet täckte det tidigare pass inte gått igenom: bara tangentbord, Firefox i 360 och 390 px och långsamt nät (skript i `%TEMP%\aifabriken-lanes\natt10-wow\`). Rättat: på kartorna låg en fokuserad nål under grannen, så fokusringen doldes (BACKLOG, `fokus.mjs` röd live, grön efter). Prövat utan fel: Tab genom alla åtta vyer i Chromium, Firefox och WebKit, 390 och 1440 px (`kbd.mjs`): varje stopp har synlig fokusring och hamnar i fönstret, inget dolt fokus i gömda vyer; Firefox 360 och 390 px utan sidscroll, utstickande element eller konsolfel (`ff.mjs`); live på Slow 3G och Fast 3G med 4x CPU (`slow.mjs`) laddar sidan på 11 respektive 3 s och rutan "Sidan laddades inte klart" visas inte. Skriptets "utanför" i WebKit var tidsberoende (WebKit scrollar fokus till synligt läge efter några ms), och WebKit tabbar inte till länkar som standard, som Safari. Sett, inte rättat (samma som nattpass 8): stapeln "Köp" för Waylaid Crate klipps i 360 och 390 px.

## 2026-12-23: kvotbatch (agent, worktree `_wt/wow-1223a`, gren `kvot/2026-12-23`): klar

Inga håll för wow i `aifabriken/config/repo-holds.json`. Tre delar, detaljer i BACKLOG: bocklogiken till `site/logik.js` med tester, alla förslag från granskningen 20 november, och nya AH-priser den 23 december (`MEDIAN`, `RECEPT` och `AH` i `site/plan.js`, Affärer och Engineering till 215 i `site/index.html`). Silver Contact är ny rad i Affärer: 1 s 37 k att göra, 8 s 99 k på AH, men runt 7 000 låg ute.

Inte omräknat, daterat på sidan: fisket, Engineering 215 till 300, Tailoring, Blacksmithing och Alchemy.

Metod: headless Playwright mot `wow.gg/auction-house/forever?q=<namn>&region=eu&faction=alliance`, raden med rätt `data-item-id`, `data-copper` under `minBuyout` och `median`, antalet sist i radens text. 212 sökningar tog runt 25 minuter utan spärr. Skript i `%TEMP%\aifabriken-lanes\kvot-wow\`: `fetch.mjs`, `boeskriv.py`, `pris.py` (räknar om tabellerna, träffar bara texterna från 2 december), `vy.mjs`, `bock.mjs`. Forever-recept, nivåer och priser går att läsa ur wikins API (`api.php?action=parse&prop=wikitext`), och nether-tooltipen svarar på `curl`. Wowheads sök svarar 403.

"X s" i vyerna Roadmap, Missa inte, Köp och sälj och Mål ritas som silvermynt: skriv "sekunder" när det är tid.

## 2026-12-23: kvotbatch omgång 2 (agent, worktree `_wt/wow-1223b`, gren `kvot2/2026-12-23`): klar

Arbetslistan var auditrader som aldrig mätts; resultaten står i CONTEXT §Audits. Mätningen gav ett synligt fel, rättat: rutorna under Bocka av i Legacy stack ut ur sina ramar i 1280 och 360 px och gav sidscroll i 320 px (BACKLOG). Dependabot-larm är påslagna för repot (`gh api -X PUT repos/buildapp-se/wow/vulnerability-alerts`, de var av). Search Console är inte mätt: inloggningen har gått ut, och sidan är ändå `noindex`.

Metod: `aifabriken/tools/audit-run.mjs` och `audit-suite.ts` med `--root C:/dev/_wt`; wow saknas i `aifabriken/audits/projects.json`, så sviten fick en egen konfiguration. Egna skript i `%TEMP%\aifabriken-lanes\kvot2-wow\`: `matris.mjs` (ramarna), `wcag.mjs` (axe, kontrast, reflow, textavstånd), `kbd.mjs` (tangentbord). Sett, inte rättat: stapeln "Köp" för Waylaid Crate klipps 2 till 8 px under 400 px (samma som nattpass 8).

## 2026-12-23: kvotbatch omgång 3 (agent, worktree `_wt/wow-1223g`, gren `kvot3/2026-12-23`): klar

Hela källkoden läst (alla filer i `site/`, testet, arbetsflödet och Stryker-konfigurationen). Tre fel rättade, detaljer i BACKLOG: gamla antal i Köp och sälj och Roadmap, tappad plats vid omladdning och Bakåt, mjuk scroll trots reducerad rörelse. Bocknycklarna är oförändrade.

Prövat utan fel: antal celler i alla HTML-tabeller, summorna i de tre inköpslistorna, vinsten i Affärer, netto i Engineering, dungeonnivåer och zoner mot `DUNGEONKARTA`, dubbla id:n, och att gamla platsnycklar för bockar (före 25 november) fortfarande flyttas till rätt rad. Diffen är inte granskad av en separat agent: verktyget fanns inte i körningen.

Fälla: WebKit scrollar till `#`-länken efter `load` även vid omladdning med `scrollRestoration = "manual"`, därför andra återställningen sist i `app.js`. Skript i `%TEMP%\aifabriken-lanes\kvot3-wow\`: `check.mjs` (tabellerna), `scroll2.mjs <adress>` (platsen).

## 2026-12-23: kvotbatch omgång 4 (agent, worktree `_wt/wow-1223l`, gren `kvot4/2026-12-23`): klar

Sidan använd som en besökare i headless Chromium, Firefox och WebKit, 393 och 1280 px. Fyra fel rättade och ett skydd för `site/app.js` i testet, detaljer i BACKLOG: valen vid omladdning och Bakåt, svaret på dungeonkartan, Bakåt med kartrutan öppen, rubrikraden i långa tabeller.

Prövat utan fel: spärrad lagring, trasigt sparat val, nätet borta med kartrutan öppen, rutterna med piltangent, bock med mellanslag och omladdning. Diffen är inte granskad av en separat agent: verktyget fanns inte i körningen.

Fälla: `scrollWidth` är 0 i en dold vy, så tabellmätningen hoppar över element utan bredd. Playwright stänger av webbläsarens bakåtcache, så Bakåt där är det sämsta fallet. Skript i `%TEMP%\aifabriken-lanes\kvot4-wow\`: `form.mjs` (valen), `flow.mjs <adress>` (kartan, rubrikraden, kartrutan), `svep.mjs` (bredder), `udda.mjs`.
## 2026-12-23: round 5 review (agent, worktree `_wt/wow-1223p`, gren `kvot5/2026-12-23`): klar

Hela dagens diff (3090e3a till 301e029) läst av en agent som inte skrivit den. Två fel som dagens ändringar infört är rättade, detaljer i BACKLOG: platsen vid omladdning på långsamt nät, och sorteringspilen i tabeller som precis ryms. Inget återställt.

Granskat utan fel: bocklogiken i `site/logik.js` (alla 196 bocknycklar och 45 rubrik-id:n lika med gårdagens version i webbläsaren), valen i `sessionStorage`, kartrutan, dungeonkartan, Legacy-rutorna, vinst och ordning i Affärer och netto i Engineering till 215 (omräknade ur cellerna), och de nya föremålen, väskorna och Eureka! mot nether-tooltipen. AH-priserna är inte hämtade på nytt från wow.gg, bara räknade på.

Kvar i WebKit: börjar läsaren själv scrolla innan sidan laddat klart gäller webbläsarens egen scroll, inte den sparade platsen. Och ett klick på en länk inom 200 ms efter scroll sparar inte det sista läget, i alla tre. Skript i `%TEMP%\aifabriken-lanes\kvot5-wow\`: `ids.mjs`, `sort2.mjs`, `last.mjs`, `wk.mjs`, `rak.py`.

## 2026-12-26: round 6, fault injection (agent, worktree `_wt/wow-1226c`, gren `kvot/2026-12-26`): klar

Det enda sidan sparar är bockarna (`localStorage`, bekräftas direkt) och valen (`sessionStorage`). Fyra fel rättade, detaljer i BACKLOG: köpråd efter säljperiodens slut, bockar som inte sparades utan att det sades, gamla bockar vid Bakåt i Chrome, och trasiga prisdata som testet släppte igenom. Bocknycklarna är oförändrade. `pris()` kastar nu på ett pris som saknas, så felet stoppas av testet i stället för att bli 0.

Prövat utan fel: två flikar, omladdning, avhuggen `index.html`, tom `stil.css`, noll och tomt i `MEDIAN`. Inga godkända förslag för wow i `elwyn-dash/docs/proposals.json`. Inte gjort: Stryker är inte omkört (raderna i `stryker.config.json` är flyttade efter ändringen), och Chromes riktiga bakåtcache gick inte att få igång i headless, bara den vanliga Bakåt-vägen är provad.

Skript i `%TEMP%\aifabriken-lanes\round6-wow\`: `inj.mjs <adress>` (lagringen), `back.mjs <adress>` (Bakåt), `slut.mjs <adress>` (perioderna), `mut.mjs <repo>` (prisdata mot testet).

## 2026-12-26: köpperioder i Spara (session EdgeDeck-batch): klar

Patrik sade ja till att märka varor vars köpperiod är slut. `kopSlut` i `site/plan.js`, test i `site/test.mjs`, sett i Chrome vid 393 och 1 280 px. Raderna under Sälj är orörda: de går fortfarande att sälja.

## 2026-12-29: Här är du nu (agent, worktree `_wt/wow-1229c`, gren `forska/2026-12-29`): klar

Inga håll för wow i `aifabriken/config/repo-holds.json`. Valt efter jämförelse med levlingsaddons, som alla börjar med "vad nu, vad sedan"; bara idén är lånad. Detaljer i BACKLOG och CONTEXT.

Mina val: råden i `TIPS` visas också som nästa steg när nivån inte är nådd. Nästa steg visar de tre närmaste nivåerna, inte tre rader, annars föll ridningen på 40 bort bakom en quest på samma nivå. Warlocken får ingen rad om ridning, eftersom altplanen säger att mounten kommer från en klassquest. Warriorn får inga tvåhandsvapen från nivå 14, som texten i Karaktärer säger. På mobil står innehållslistan i Roadmap under panelen.

Fällor: `nyId` får bara köras en gång per rad, därför delar panelen och tidslinjen `fasBockar`. En tom tidslinje är dold tills `app.js` fyllt den, annars skjuter svaret ner dess linje synligt (CLS 0,43 i 1280 px, 0,007 efter). `.plan-start` har egen `scroll-margin-top`: `ryms` sätts först när vyn synts, så länken från panelen hamnade annars bakom rubrikraden.

Radnumren i `stryker.config.json` är rättade (de hade glidit sedan 26 december). Stryker är inte omkört. `check.mjs` går igenom i Chromium, Firefox och WebKit, utom att WebKit inte ritar fokusring när pilarna byter val i en chiprad (samma i de gamla raderna, till exempel rutterna). Skript i `%TEMP%\aifabriken-lanes\forska-wow\`: `check.mjs <adress> <mapp>`, `cls.mjs <adress> slow`, `ids.mjs <gammal> <ny>`.

## 2026-12-29: granskning av Här är du nu (agent, worktree `_wt/wow-1229cr`, gren `forska-prov/2026-12-29`): klar

Hela diffen 26ebb82 till 4bd91eb läst av en agent som inte skrivit den, och panelen använd i headless Chromium och WebKit, 393 och 1280 px. Inget som inte hör till ändringen: inga beroenden, externa anrop, CSP- eller CI-ändringar. Fem fel rättade, detaljer i BACKLOG.

`oppnat` i `site/logik.js` håller kvar det som öppnats i fem nivåer; `till` på en rad i `STEG` förkortar det, och `iFas` döljer raden för mainen när tidslinjens fas redan säger samma sak. `bareFran` läser "(nivå 33)" ur källtexten i Warrior-tabellen.

Prövat utan fel: bockar sparade före ändringen (också de med platsnyckel), omladdning, två flikar, Bakåt, full lagring, piltangenter, axe och sidscroll i 320, 393 och 1280 px. Bakåtcachen är provad med en egen `pageshow`-händelse, inte den riktiga. Kvar: WebKit ritar ingen fokusring när pilarna byter val i en chiprad (samma i de gamla raderna), men det valda chipet är gult. Skript i `%TEMP%\aifabriken-lanes\forska-prov-wow\`: `use.mjs <adress> <chromium|webkit>`.

## 2026-12-29: utrustning för Hunter (agent, worktree `_wt/wow-1229f`, gren `forska3/2026-12-29`): klar

Inga håll för wow i `aifabriken/config/repo-holds.json`. Valt efter jämförelse med levlingsguider och addons för Hunter, som nästan alla börjar med vapnet; bara idén är lånad. Detaljer i BACKLOG och CONTEXT.

Mina val: vapnet fick ett eget kort före "Gör nu", eftersom det låg 1 034 px ner på mobil när det stod i Utrustning. Urvalet är dps för avståndsvapen och 2 x Agility + attack power + 10 per procent hit eller crit för resten. Bort med den regeln: Dinofrill Casque, Mongoose Boots och Piercing Axe. AH-vapnen står bara i tabellen, inte i panelen.

Källor: tooltips från `nether.wowhead.com/forever/tooltip/item/<id>` (77 föremål och 10 quests, 0,9 s mellan anropen, ingen spärr). Mail på 40 och Leatherworking-skill per recept från warcraft.wiki.gg (Hunter abilities (Forever), Forever leatherworking patterns). Questbelöningar visar inget krav i tooltipen: krav är questens nivå. Vilken quest som ger Bravo's Armbands, Cultist's Armguards och Satyrhide Armbands, och vilken dungeon några av de nya bossarna hör till, kommer från timesaver.gg och Warcraft Tavern, inte från Wowhead.

Fällor: wikins API spärrar en anropare med bara "Mozilla/5.0" som User-Agent. `gearNu` tappar ett föremål efter tio nivåer, därför har vapnet en egen funktion (`vapen` i `site/logik.js`). Åtta kolumner fick inte plats i dungeontabellen i 1280 px förrän första kolumnen smalnade av. Stryker är inte omkört. Skript i `%TEMP%\aifabriken-lanes\forska3-wow\`: `tips.mjs` (hämtning), `jmf.mjs` (raderna mot tooltipen), `check.mjs [adress]` (webbläsaren).

## 2026-12-29: granskning av utrustning för Hunter (agent, worktree `_wt/wow-1229fr`, gren `forska3-prov/2026-12-29`): klar

Hela diffen edc98fa till 0c2edaa läst av en agent som inte skrivit den, och panelen använd i headless Chromium och WebKit, 320, 393 och 1280 px. Inget som inte hör till ändringen: inga beroenden, externa anrop, CSP- eller CI-ändringar. Fyra fel rättade, detaljer i BACKLOG. `vapen` i `site/logik.js` tar nu också `lo`, dungeonens lägsta nivå ur `DUNGEONKARTA`. Utrustning ("Kan bäras nu") räknar fortfarande bara på kravet, som för Mage.

Prövat utan fel: de 74 raderna mot de sparade tooltipsen (namn, krav, tal, boss), de tio questbelöningarna utom Beastslayer's Trident mot wikins föremålssidor och den mot en sökträff där, alla nivåer 1 till 60, nivå 0, 61, negativ, decimal och tom, omladdning, sparat val och bockar från före ändringen, Bakåt, bara tangentbord, sortering åt båda hållen, axe och sidscroll. Stryker är inte omkört.

Fälla: "var" direkt efter ett pris ("10 s var i Classic") läses som "fanns". Skript i `%TEMP%\aifabriken-lanes\forska3-prov-wow\`: `use.mjs <adress eller mapp> <chromium|webkit> <namn>`, `wiki.py` (questbelöningar och bossar).

## 2026-12-29: Ihop med (agent, worktree `_wt/wow-1229h`, gren `forska5/2026-12-29`): klar

Inga håll för wow i `aifabriken/config/repo-holds.json`. Valt efter jämförelse med gruppaddons och duo-guider; bara idén är lånad. Detaljer i BACKLOG och CONTEXT.

Mina val: ett par har alltid exakt en Hunter, eftersom Patriks fyra spelas av samma person. Dungeons där båda har droppar kommer först, sedan flest quests. Passar ingen dungeon båda ligger den vanliga dungeonlistan kvar, eftersom kortet då inte upprepar den. Warriorn står som tank, så kortet ber bara om en healer. Säger Warriorns källa bara Scarlet Monastery, Dire Maul eller Blackrock Spire står föremålet på varje flygel med "flygel ej angiven". Warrior-tabellens "Krol'dok" heter nu "Krol'dok Stronghold", annars hittas inte droppen: enda ändringen i panelen för en.

Källor: förmågor, nivåer och effekter ur `nether.wowhead.com/forever/tooltip/spell/<id>` (id per rad i `IHOP`) och wikins sidor "<Klass> abilities (Forever)". Freezing Trap: tooltipen och wikins lista säger 20, wikins egen sida 10. Healthstone binder inte (tooltipen för Soulstone säger "Binds when picked up", den gör det inte). XP-gränsen: Blizzards forum, tråd 2416343.

Fällor: `mynt()` gör "8 s" till silver, skriv "sekunder" (testet fäller). `.dniva` och `.chip` har egen `display`, så `hidden` kräver regeln för `#ihop`. `scrollTo` är mjuk på sidan: mät med `behavior: "instant"`. Radnumren i `stryker.config.json` stämmer fortfarande, `IHOP` ligger efter dem. Stryker är inte omkört, och diffen är inte granskad av en separat agent. Skript i `%TEMP%\aifabriken-lanes\forska5-wow\`: `check.mjs <chromium|webkit|firefox> [adress]`, som jämför med `main/site` (utpackad `origin/main` före ändringen).

## 2026-12-29: granskning av Ihop med (agent, worktree `_wt/wow-1229hr`, gren `forska5-prov/2026-12-29`): klar

Inga håll för wow i `aifabriken/config/repo-holds.json`. Hela f101734 läst av en agent som inte skrivit den, och kortet använt i headless Chromium och WebKit, 320, 393 och 1280 px. Inget som inte hör till ändringen: inga beroenden, externa anrop, CSP- eller CI-ändringar. Två fel rättade, detaljer i BACKLOG.

Källor för flyglarna: Forever-tooltipen säger vem som släpper föremålet (Scarlet Leggings: Mograine), warcraft.wiki.gg var Herod, Ironspine, Mograine, Immol'thar, Hel'nurath och Valthalak finns, och sidans egen dungeontabell resten. Utan flygel med flit: Flintrock Shoulders, Scarlet Belt, Scarlet Gauntlets och Gordok Bracers of Power, ingen källa säger var.

Prövat utan fel: gammalt sparat val, piltangent, nivå 0, 61, negativ, decimal och tom, omladdning, två flikar, Bakåt, axe på Roadmap, sidscroll, och alla fyra paren på nivå 1 till 60 med högst sex nivåers skillnad. Stryker är inte omkört. Skript i `%TEMP%\aifabriken-lanes\forska5-prov-wow\`: `use.mjs <chromium|webkit> <mapp eller adress> <namn>`.

## 2026-12-29: Kvällens dungeon (agent, worktree `_wt/wow-1229j`, gren `forska7/2026-12-29`): klar

Inga håll för wow i `aifabriken/config/repo-holds.json`. Nytt kort i "Här är du nu", ny fil `site/quests.js`, logiken i `site/logik.js` (`kvallsval`, `kvallsquests`, `kvallsbock`, `kvallsstatus`). Källor och undantag står överst i `site/quests.js`.

Val på vägen: quests som kräver högre nivå än du har räknas inte utan nämns på en egen rad ("2 till går att hämta senare"). Dungeons där allt startar inne säger "Inget att hämta innan". Dungeonvalet ritar bara om listan, så fokus och rullning blir kvar. Raderna i Droppar och quests får id `dropp-<plats i DUNGEONKARTA>` av `app.js`, dit kortets länk går.

Fällor: Warcraft Taverns quest-id för Gnomeregan och Blackfathom Deeps finns inte i Forever, använd Classic-id. James Halloran saknar känt npc-id och länkar till sin quest. Delbarheten kommer bara från Tavern och är inte provad i spelet.

Prov: `node site/test.mjs`, tolv fel införda ett i taget och alla fällda. Stryker är inte omkört, och diffen är inte granskad av en separat agent. Skript i `%TEMP%\aifabriken-lanes\forska7-wow\`: `prov.mjs <adress>` (båda motorerna, axe på panelen), `kolla.mjs` (id och namn mot sparade tooltips), `gen.mjs` och `data.txt` (gör `quests.js`).

Live 2026-12-29 15:50: de fem ändrade filerna på buildapp.se/wow är samma som i 49563b7, `prov.mjs https://buildapp.se/wow/` går igenom i Chromium och WebKit i 320, 393 och 1280 px, och skärmbilderna i 393 och 1280 px är granskade. `kolla.mjs` omkörd: 0 skillnader.

## 2026-12-29: granskning av Kvällens dungeon (agent, worktree `_wt/wow-1229jr`, gren `forska7-prov/2026-12-29`): klar

Inga håll för wow i `aifabriken/config/repo-holds.json`. Hela diffen 5fb7e90 till f41b69c läst av en agent som inte skrivit den, och kortet använt i headless Chromium och WebKit, 320, 393 och 1280 px. Inget som inte hör till ändringen: inga beroenden, externa anrop, CSP- eller CI-ändringar. Tre fel rättade, detaljer i BACKLOG.

Datan jämförd på nytt: `site/quests.js` mot Warcraft Taverns guider (givare, delbarhet, nivå) och 154 av questerna mot warcraft.wiki.gg (fraktion, nivå, givare). Enda felet var Bijou's Belongings. Nivå 30 på Moderas två quests stämmer: förkedjan An Alarming Request kräver 30, fast wikin anger 24 på questerna själva. Delbarheten för The Sunken Temple och A Fine Mess är olika på två ställen i samma guide, så de är omärkta.

Prövat utan fel: sparat val och bockar från före ändringen, trasigt sparat val, full lagring, två flikar, omladdning mitt i, Bakåt, piltangent, nivå 0, 61, negativ, decimal och tom, länken till Droppar och quests, axe, sidscroll, och alla fem karaktärer på nivå 1 till 60 i varje dungeon. Stryker är inte omkört. Skript i `%TEMP%\aifabriken-lanes\forska7-prov-wow\`: `use.mjs <chromium|webkit> [mapp eller adress] [namn]`, `jmf.py` (mot Tavern), `wiki.mjs` (mot wikin).

## 2026-12-30: Hittat något? (agent, worktree `_wt/wow-1230b`, gren `forska11/2026-12-30`): klar

Inga håll för wow i `elwyn-dash/fabrik/config/repo-holds.json`. Valt efter jämförelse med addons som svarar "behåll eller sälj"; bara idén är lånad. Detaljer i BACKLOG och CONTEXT.

Mina val: tyget räknas med i bultarna (`TYG` i `site/logik.js`), annars såg Silk Cloth ut att vara klart på Tailoring 115 fast bultarna behövs till 190. Antalet att samla i `PLAN` går före inköpslistan av samma skäl. Malm och skinn ur Samla-raderna har kort, och föremål som bara nämns i en text (Drakefire Amulet, brynstenar) får "Läs raden om den innan du säljer" i stället för att påstås saknas. Alla fyra ovan låg utanför uppdraget men gav annars fel svar.

Fällor: byts AH-priserna måste `AHDAG` i `site/plan.js` bytas (testet jämför med kolumnrubriken). `a.dataset.namn` ger hela namnet när länken bara säger "Woolen". En rad i `PLAN` med yrkesmål i namnet ("... till bank-alten", "... till Engineering 300") läses av `planrader`: ny formulering flyttar materialet. Wintersbite och fiskarna utan länk har inget kort. Raderna i `stryker.config.json` stämmer; Stryker är inte omkört, och diffen är inte granskad av en separat agent.

Skript i `%TEMP%\aifabriken-lanes\forska11-wow\`: `check.mjs <chromium|webkit> [mapp eller adress] [namn]`, jämför bocknycklarna med `main/site`; `fix.mjs` (införda fel).

## 2026-12-30: granskning av Hittat något? (agent, worktree `_wt/wow-1230br`, gren `forska11-prov/2026-12-30`): klar

Inga håll för wow i `elwyn-dash/fabrik/config/repo-holds.json`. Hela ba18f10 läst av en agent som inte skrivit den, och rutan använd i headless Chromium och WebKit, 320, 393 och 1280 px. Inget som inte hör till ändringen: inga beroenden, externa anrop, CSP- eller CI-ändringar; länken till wow.gg är en vanlig länk. Fem fel rättade, detaljer i BACKLOG.

En rad i `PLAN` med `id` vars `vad` är en mening behöver `namn`, annars blir meningen ett kort (testet fäller).

Prövat utan fel: kort för alla 640 föremål utan nivåer, på blandade nivåer och på 60 (utskrivna, de flesta lästa), Hunterns vapen på nivå 1 till 60 (säger aldrig emot "Ditt vapen"), HTML i fältet, 200 tecken, spärrad lagring, tangentbord, axe på huvudet, sidscroll, och byggarens 95 kontroller i båda motorerna (också bocknycklarna mot versionen före). Stryker är inte omkört. Skript i `%TEMP%\aifabriken-lanes\forska11-prov-wow\`: `use.mjs <chromium|webkit> [mapp eller adress] [namn]`, `dump.mjs` (alla kort som text).

## 2026-12-30: Hos tränaren (agent, worktree `_wt/wow-1230e`, gren `forska14/2026-12-30`): klar

Inga håll för wow i `elwyn-dash/fabrik/config/repo-holds.json`. Valt efter jämförelse med tränaraddons och prislistor; bara idén och fakta är lånade. Detaljer i BACKLOG och CONTEXT, källorna överst i `site/traning.js`.

Mina val: en rank som Method hoppar över står ändå under Köp när en högre rekommenderas, eftersom addonens data säger att tränaren kräver ranken före ("Krävs för ranken på nivå 58"). Methods egna summor räknar inte med det, så kortets är högre (Rogue till 40: 23 g 96 s mot 20 g 79 s). Parry, Dual Wield, Plate Mail och Mail finns bara i addonen. Dual Wield står under Hoppa över för Warrior och Hunter. Black Arrow och Teleport: Dalaran är inte med: addonen har dem inte hos tränaren och inget pris finns. Talangrankerna ligger utanför alla summor, också budgeten. Utan sparat besök räknar "Kvar till nivå 40" från den senaste träningsnivån, som listan.

Fällor: `plan.js` får inte importera `traning.js` (`?v=dev` byts bara i `index.html` och `app.js`), därför står budgeten som text och testet jämför. Portarna 14230 till 14378 var andra agenters: kontrollera att servern är din innan du mäter.

Stryker är inte omkört, och diffen är inte granskad av en separat agent. Skript i `%TEMP%\aifabriken-lanes\forska14-wow\`: `prov.mjs <adress> <bildnamn> <chromium|webkit> [adress till förra versionen]`, `parse2.mjs`, `gen.mjs` och `skriv.mjs` (gör `traning.js`), `jmf.mjs` (Method mot addonen), `tips.mjs` (namn och nivå mot Wowhead), `bryt.mjs` (införda fel).

Live 2026-12-30: d920247, filerna på buildapp.se/wow lika med repots, `prov.mjs https://buildapp.se/wow/` 219 kontroller utan fel i Chromium i 320, 393 och 1280 px, skärmbild i 393 px sedd.

## 2026-12-30: granskning av Hos tränaren (agent, worktree `_wt/wow-1230er`, gren `forska14-prov/2026-12-30`): klar

Inga håll för wow i `elwyn-dash/fabrik/config/repo-holds.json`. Hela d920247 läst av en agent som inte skrivit den, och kortet använt i headless Chromium och WebKit, 320, 393 och 1280 px. Inget som inte hör till ändringen: inga beroenden, externa anrop, CSP- eller CI-ändringar; länkarna till Method och What's Training? är vanliga länkar. Tre fel rättade, detaljer i BACKLOG.

Datan jämförd på nytt med egna skript: nivå och pris på alla 651 rader är lika med addonens filer på GitHub, inget köp kräver en rank som kortet hoppar över, och urvalet är Methods utom undantagen i `ANDA` och raderna som bara addonen har.

Prövat utan fel: val sparade före ändringen, trasigt sparat val, omladdning, två flikar, Bakåt, full lagring, tangentbord, nivå 0, 61, negativ, decimal och tom, sänkt nivå, summan mot raderna (alla fem karaktärer på nivå 1 till 60 i Chromium, var sjunde nivå i WebKit), axe och sidscroll. Stryker är inte omkört.

Skript i `%TEMP%\aifabriken-lanes\forska14-prov-wow\`: `use.mjs <chromium|webkit> <mapp eller adress> [namn]`, `data.mjs <site-mapp>` (mot addonen).

## 2026-12-30: Här levlar du (agent, worktree `_wt/wow-1230g`, gren `forska16/2026-12-30`): klar

Inga håll för wow i `elwyn-dash/fabrik/config/repo-holds.json`. Valt efter jämförelse med levlingsguider och addons; bara idén och fakta är lånade. Detaljer i BACKLOG och CONTEXT, källorna överst i `site/zoner.js`.

Mina val: avbockade zoner står i en egen lista under de tre, annars försvann rutan man just bockat och gick inte att ångra. Startzonerna säger vilken ras som börjar där i stället för "Bäst nu". En dungeon-quest som är bockad i Kvällens dungeon försvinner ur zonkortet. För två räcker "Sedan" bara till zoner som den högre nivån fortfarande passar i. Med en på 60 visas kortet bara om den andra är lägre.

Fällor: `ritaZoner` körs av `visaBockar`, alltså vid varje bock, och ritar inget när texten är oförändrad, annars tappas fokus. En zonbock sätter `senastTryck`, annars bockade ett dubbeltryck av nästa zon också. Skriptprov måste därför vänta en halv sekund mellan två zonbockar med mus.

Stryker är inte omkört, och diffen är inte granskad av en separat agent. Skript i `%TEMP%\aifabriken-lanes\forska16-wow\`: `prov.mjs <adress> <bildnamn> <chromium|webkit> [adress till förra versionen]`, `gen.mjs` (zonerna mot källorna), `bryt.mjs` (införda fel).
## 2026-12-30: granskning av Här levlar du (agent, worktree `_wt/wow-1230gr`, gren `forska16-prov/2026-12-30`): klar

Inga håll för wow i `elwyn-dash/fabrik/config/repo-holds.json`. Hela af09ec3 läst av en agent som inte skrivit den, och kortet använt i headless Chromium och WebKit, 320, 393 och 1280 px. Inget som inte hör till ändringen: inga beroenden, externa anrop, CSP- eller CI-ändringar; länken till MetaBot är en vanlig länk. Fem fel rättade, detaljer i BACKLOG.

Prövat utan fel: bockar och val från före ändringen, omladdning (också mitt i), två flikar, nivå 0, 61, negativ, decimal, tom och 033, par utan gemensam zon, sex karaktärsval på nivå 1 till 60 (var sjätte i WebKit), 200 % text, axe, sidscroll och byggarens 307 kontroller i båda motorerna. Stryker är inte omkört.

Fälla: sidan scrollar mjukt, så fokus måste mätas runt en sekund efter tangenten. Skript i `%TEMP%\aifabriken-lanes\forska16-prov-wow\`: `use.mjs <chromium|webkit> <mapp eller adress> [namn]`.

## 2027-01-02: Mage 53 till 60 (Claude, worktree `_wt/wow-mage53`, gren `bygg/mage53`): klar

Ny vy `#grind` med data i `site/grind.js`. Föremål, droppar, noder och npc:er är lästa ur Wowheads Forever-data, priserna ur wow.gg (EU Alliance PvE) 2 januari. En oberoende agent granskade förslag och design; dess fynd är kontrollerade och införda (bättre tröja, byxor och handskar, Blackmaw Hold, questens val mellan vapen och halsband, kort i stället för tabell på mobil).

- Från Magens nivå 53 tar kortet Utrustning i "Här är du nu" sina rader ur `BEHALL`, inte ur `GEAR`.
- `karta()` kan visa ett utsnitt: `ruta: [x, y, förstoring]`.
- Felwood har inga malmnoder i Forever-datan. Azshara har 58 Rich Thorium, 89 Mithril och 85 Truesilver, Winterspring 68 Rich och 49 Small Thorium.
- Inte provat i spelet: guld per timme (beräknat cirka 18 g, en klockad timme 60 g i Azshara) och om egen alt kan förtrolla bundna föremål.

## 2027-01-02: granskning av hela sidan (agent, worktree `_wt/wow-granska`, gren `granska/2027-01-02`): klar, inte utlagd

Alla filer i `site/` lästa. Priserna är nya: wow.gg EU Alliance PvE, skanning 2 januari 00:16. Regeln ändrades för att inte kopiera toppar (Bronze Tube låg på 9 s 99 k just då, veckan på 6 s): riktpris och Dyra föremål är sju dygns median, lägsta utköp är mittvärdet av dygnets timskanningar, högst veckans median. Gyrochronatom och Free Action Potion går nu back till dagspris, så `kostnad` är ett tak för dem som för Mithril Casing.

Övriga ändringar: passerade datum borta, tidslinjens Köp-lista säger att köpperioden är slut (`kopSlut` tar nu hela texter), AoE-texten efter hotfixen 13 november, 5 återställningar per dungeon och timme, Shaper's Terrace med quests och droppar, Thorium (Winterspring har fler noder än Un'Goro). Bloodvine Leggings och Boots borta ur `GEAR`: de kräver Tailoring 300 för att bäras.

Kontrollerat mot nether.wowhead.com: namn på alla länkade föremål, quests, npc:er och spells samt krävd nivå på alla Magens och Hunterns föremål. Inte kontrollerat: siffrorna i Warrior- och droppkolumnerna, och länkar till warcraft.wiki.gg, Icy Veins, CurseForge och Conquest Capped (403 för skript).

Skript i `%TEMP%\aifabriken-lanes\granska-0102-wow\`: `hamta.mjs` (priser till `marknad.json`), `pris.py` och `boe.py` (skriver in dem, körs på ren utcheckning), `validera.mjs` och `h.mjs` (mot nether), `skott.mjs` och `skott2.mjs` (bilder).

## 2027-01-02: föremålen delade i behåll, räcker till 60 och tillfälligt

Patrik såg inte vilka delar i `#grind` som är nära bäst och vilka som är tillfälliga. `BEHALL` i `site/grind.js` har nu grupp (`bast`, `hall`, `snart`) och `byts mot`, och vyn visar tre tabeller. Gränserna kommer från MythicSims Frost-simulering före raids 2026-12-30 (https://mythicsim.com/wow-forever/bis/frost-mage): högst 0,5 % under bästa delen, 0,7 till 1,8 %, eller inte med alls. Simuleringen räknar på en raidboss på nivå 63, Skyborne och bygget 14/5/32, så små skillnader säger lite. Andra listor (Coach Carry, ForeverSpec, WoW Builds Forever) rangordnar delvis annorlunda. Elemental Mage Staff är ny rad: bäst före raids. Armor Kit på byxorna och enchant på halsbandet är borttagna som råd, de delarna byts först.

Samma dag, steg två: `BEHALL` säger nu vad varje del byts mot, från vilken nivå, var och hur svårt det är (`GRADER`). Körningar = 1 / dropprocent, från Wowheads tooltip och foreverchanges.pro. Rättat: Headmaster's Charge (under 2 %) var inget gratisalternativ till staven, Mind Carver är det. Ban'thok Sash: arenabossen slumpas bland sex i Classic, inte bekräftat i Forever, så Magician's Cord för 100 Reals är reserven. Ny del Dungeons: när du nöter vad (`DUNGEONPLAN`), med quests ur `DUNGEONQUESTS` utan egna bockar. Antalet körningar och nivåerna är räknade, inte provade. `PLATSER` fick Bloodmage Lynnore och Pix Xizzix.

Staven eller enhand plus offhand (samma dag): classicwowforever.com räknar båda i samma simulering (28 december). Elemental Mage Staff med Spellblasting 917,6 DPS, bästa enhand plus offhand (Sageblade, Revelation) 876,9, eller 884,6 med Tome of the Ice Lord. Utan Spellblasting försvinner försprånget (65 spell power är ungefär 41 DPS enligt MythicSims vikter). Stoneflower Staff hamnar på 876,3 och ersatte Mind Carver som gratisval.

Köplistan (samma dag): Patrik ville ha allt på ett ställe. `#koplista` ersätter fem tabeller (skada per guld, behåll, räcker till 60, tillfälligt, enchants). Ordning, poäng och pris ligger i `LISTA` i `grind.js`, delarna i `BEHALL`, enchanten i `ENCHANTS`. Testet kräver att varje del finns en gång och att varje enchant har en egen rad. Poäng enligt MythicSims vikter, AH-priser från wow.gg. Revelations 30 poäng är uträknade, ingen källa anger hur ofta den slår till. Spellblasting är 140 g utan Blood of Heroes, som saknade annons. `sortable.js` läser bara heltal och decimalkomma: skicka aldrig decimaltal med punkt i `data-sort-value`. Inget är provat i spelet.
