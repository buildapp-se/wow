// Går något av detta fel ska sidan inte ut: byggena måste gå att köpa i spelet och summorna stämma.
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { PERKS, CLASSES, GOALS, CHALLENGES, buildFor, buildError, stegFor } from "./data.js";
import { GEAR } from "./mage.js";
import { HUNTERGEAR } from "./hunter.js";
import { GRINDSTEG, BEHALL, GRADER, DUNGEONPLAN, ENCHANTS, LISTA, perGuld, FORBRUKNING, perTimme, GRIND } from "./grind.js";
import { numberOf, cellValue, compareValues, orderedRows, sortable, initSortable } from "./sortable.js";
import { wh, HANDEL, PLAN, PLATSER, RUTTER, BOE, AH, AHDAG, golv, PHASES, RECEPT, GANTT, MILSTOLPAR, START, SLUT, passerad, kopSlut, dag, pct, datum, pris, rikt, bockId, DUNGEONKARTA, TIPS, STEG, IHOP } from "./plan.js";
import { GIVARE, DUNGEONQUESTS } from "./quests.js";
import { TRANING, ANDA, LAST } from "./traning.js";
import { ZONER, FLYG, LASTZON } from "./zoner.js";
import { KEY, load, save, alltSparat, nyId, flyttaGamla, valt, valj, farg, JAG, VEM, arNiva, lasJag, sparaJag, pa, dungeonsPa, forstaDungeon, gearNu, gearSnart, vapen, nastaSteg, oppnat, bareFran, kanIhop, ihopDungeons, nastaIhop, xpGrans, ihopTips, delade, kvallsval, kvallsquests, kvallsbock, kvallsstatus, zonerPa, nastaZon, zonquests, zonbock, sokNyckel, sokForemal, materialI, materialrader, planrader, foremalsindex, skillspann, dom, namnsI, traning, traningsrad } from "./logik.js";

assert.equal(Object.keys(PERKS).length, 21, "Blizzard anger 21 perkar");
assert.equal(CHALLENGES.reduce((a, c) => a + c.points, 0), 65, "Blizzard anger 65 utmaningar");
for (const c of CHALLENGES) {
  const n = c.grid ? c.grid.rows.length * c.grid.cols.length : c.items.length;
  assert.equal(n, c.points, c.group);
}
for (const goal of Object.keys(GOALS)) {
  for (const cls of CLASSES) {
    const err = buildError(buildFor(goal, cls));
    assert.equal(err, null, `${goal}/${cls.name}: ${err}`);
  }
}
assert.ok(buildError({ "Bountiful Harvest": 5, "Bartering": 2, "Master Chef": 5, "Luremaster": 2, "Dedicated Study": 1, "The Quick and the Dead": 1 }), "grindarna måste kunna fälla ett bygge");
assert.match(buildError({ "Bartering": 2, "Working Overtime": 5, "Well Rested": 5, "Thrill of Adventure": 4 }), /Bartering kräver 5/, "ordningen måste räknas");
// Bytet: klasser utan köpta reagenser får inte Reagent Economy, de andra behåller bygget orört.
const klass = (namn) => CLASSES.find((c) => c.name === namn);
assert.deepEqual(buildFor("raid", klass("Mage")), GOALS.raid.build);
assert.deepEqual(buildFor("raid", klass("Hunter")), { "Reinforce": 5, "Gourmand": 3, "The Quick and the Dead": 2, "Permanence": 2, "Diplomat": 4 });
assert.deepEqual(buildFor("pvp", klass("Warrior")), { "Gourmand": 3, "The Quick and the Dead": 2, "For Great Honor": 5, "Diplomat": 5, "Reinforce": 1 });
assert.notEqual(buildFor("raid", klass("Hunter")), GOALS.raid.build, "bytet får inte skriva om GOALS");
assert.equal(GOALS.raid.build["Reagent Economy"], 1);
// Varje grind ska ge sitt eget fel.
assert.equal(buildError({ "Well Rested": 5 }), "summan är 5, inte 16");
assert.equal(buildError({ "Well Rested": 5, "Okänd": 11 }), "okänd perk Okänd");
assert.equal(buildError({ "Well Rested": 6, "Working Overtime": 5, "Reinforce": 5 }), "Well Rested har bara 5 rang");
assert.equal(buildError({ "Thrill of Adventure": 5, "Talented": 5, "Working Overtime": 5, "Gourmand": 1 }), "Talented kräver full Well Rested");
assert.equal(buildError({ "Well Rested": 4, "Thrill of Adventure": 1, "Talented": 5, "Working Overtime": 5, "Gourmand": 1 }), "Talented kräver full Well Rested");
assert.equal(buildError({ "Well Rested": 5, "Talented": 5, "Working Overtime": 5, "Gourmand": 1 }), null);
assert.deepEqual(stegFor(GOALS.crafta.build).slice(0, 2).map((s) => [s.perk, s.fran, s.till]), [["Bountiful Harvest", 1, 5], ["Thrill of Adventure", 6, 10]]);

// Handeln: säljpriset ska ge vinst och aldrig ligga över Graphed-taket.
for (const h of HANDEL) {
  assert.ok(h.antal > 0 && h.kop > 0 && h.salj > h.kop * 1.3, h.vad);
  if (h.tak) assert.ok(h.salj <= h.tak * 0.95 && h.kop <= h.tak * 0.5, `${h.vad}: bryter takregeln`);
}
for (const f of PLAN) {
  assert.ok(f.fas && f.tid && f.rader.length, f.fas);
  for (const r of f.rader) {
    assert.ok(["Köp", "Samla", "Spara", "Sälj"].includes(r.typ), r.vad);
    assert.ok(!r.plats || PLATSER[r.plats], `${r.vad}: plats ${r.plats}`);
    assert.ok(!r.rutt || RUTTER.some((x) => x.id === r.rutt), `${r.vad}: rutt ${r.rutt}`);
    assert.ok(r.plats || r.rutt || r.var, `${r.vad}: saknar plats`);
    assert.ok(r.salj || r.saljText, `${r.vad}: saknar säljpris`);
  }
  for (const t of f.gor) for (const [, typ, id] of t.matchAll(/\[(plats|rutt):(\w+)\]/g)) assert.ok(typ === "plats" ? PLATSER[id] : RUTTER.some((x) => x.id === id), id);
}
// Kartan: koordinater inom bilden, och varje stopp finns.
for (const p of Object.values(PLATSER)) assert.ok(p.x > 0 && p.x < 100 && p.y > 0 && p.y < 100 && (p.npc || p.url), p.namn);
for (const r of RUTTER) {
  if (r.noder) for (const n of r.noder.split(",")) assert.match(n, /^\d+ \d+$/, r.id);
  else for (const b of r.ben) for (const [id] of b.stopp) assert.ok(PLATSER[id] && PLATSER[id].zon === b.zon, `${r.id}: ${id}`);
}
for (const b of BOE) assert.ok(b.id && golv(b) > 0 && (b.fa || !(b.ah ?? b.beta) || golv(b) < (b.ah ?? b.beta)), b.vad);
for (const b of BOE) assert.ok(!b.ah || Number.isInteger(b.ah), `${b.vad}: AH-priset måste vara hela koppar`);
assert.equal(new Set(BOE.map((b) => b.id)).size, BOE.length, "dubblett i BOE");
// Fel id eller en avbruten hämtning tappade AH-priset tyst, och gränsen blev den gamla från betan.
for (const [id, p] of Object.entries(AH)) assert.ok(p > 0 && BOE.some((b) => b.id === +id), `AH ${id}: inget pris eller inget sådant föremål`);
assert.ok(Object.keys(AH).length > BOE.length / 2, "AH ser halvhämtad ut");
assert.equal(BOE.filter((b) => b.fa && b.ah).length, 4, "FA pekar på ett föremål utan AH-pris");
assert.throws(() => pris(undefined), /pris saknas/, "ett pris som saknas får inte bli 0");
// 129.92 * 10000 blir 1299199,99... i flyttal och visades som "99.99999999976717 k".
for (const b of BOE) assert.ok(!b.beta || Number.isInteger(b.beta), `${b.vad}: betapriset måste vara hela koppar`);
assert.equal(pris(BOE.find((b) => b.vad === "Warchief Kilt").beta), "129 g 92 s");
assert.equal(golv(BOE.find((b) => b.vad === "Staff of Jordan")), 1170000); // AH 234 g går före betans 250 g
assert.equal(golv({ beta: 1771200 }), 885600); // ingen på AH: halva betapriset
assert.equal(golv(BOE.find((b) => b.vad === "Cloak of Flames")), 5000000);
assert.equal(golv(BOE.find((b) => b.vad === "Flurry Axe")), 2195000); // AH går före grans
// Färre än tre annonser styr inte gränsen: betapriset gör det, annars grans.
assert.equal(golv({ ah: 100, beta: 40000, fa: true }), 20000);
assert.equal(golv({ ah: 100, grans: 25, fa: true }), 250000);
assert.equal(golv(BOE.find((b) => b.vad === "Pattern: Belt of the Archmage")), 5000000, "två annonser den 2 jan");
assert.equal(pris(1559980000), "155 998 g");
assert.equal(new Set(GEAR.map((r) => r[2])).size, GEAR.length, "dubblett i GEAR");
for (const [niva, , id, , krav] of GEAR) { const [fran, till] = niva.split(" till ").map(Number); assert.ok(id && krav >= fran && krav <= till, `${id}: nivå`); }
// Mage 53 till 60: kartknappar, enchants och noder måste finnas, annars kastar app.js och sidan blir tom.
for (const t of [...GRINDSTEG, ...BEHALL.flatMap((r) => [r[5], Array.isArray(r[8]) ? r[8][3] : ""]), ...GRIND.flatMap((g) => g.gor)]) for (const [, id] of t.matchAll(/\[plats:(\w+)\]/g)) assert.ok(PLATSER[id], id);
for (const g of GRIND) { for (const id of g.nalar) assert.equal(PLATSER[id].zon, g.zon, id); for (const n of g.noder.split(",")) assert.match(n, /^\d+ \d+$/, g.id); }
for (const r of BEHALL) assert.ok(r.length === 9 && r[3] <= 56 && (["", "vanta"].includes(r[6]) || ENCHANTS[r[6]]) && ["bast", "hall", "snart"].includes(r[7]) && (typeof r[8] === "string" ? r[7] === "bast" : r[8].length === 6 && r[8][2] >= 40 && GRADER.includes(r[8][4])) && !(r[7] === "snart" && r[6] && ENCHANTS[r[6]].kostnad > 100000), r[2]);
assert.equal(new Set([...BEHALL, ...FORBRUKNING].map((r) => r[1])).size, BEHALL.length + FORBRUKNING.length, "dubblett i grind.js");
// Köplistan: varje föremål finns en gång, och varje enchant ligger på en egen rad.
const listrader = LISTA.flatMap(([, , r]) => r), foremal = listrader.filter((r) => typeof r[0] === "number");
assert.deepEqual(foremal.map((r) => r[0]).sort(), BEHALL.map((r) => r[1]).sort());
for (const r of listrader) assert.ok(r[1] > 0 && (typeof r[0] === "number" ? r[2] >= 0 : ENCHANTS[r[0]] && r[2].length === 2), String(r[0]));
for (const b of BEHALL) if (ENCHANTS[b[6]] && b[1] !== 944) assert.ok(listrader.some((r) => r[0] === b[6] && r[2][0] === b[1]), `${b[2]}: enchantet saknar rad`);
assert.equal(perGuld(30, 60000), 5);
for (const [niva, namn, , delar] of DUNGEONPLAN) { const d = DUNGEONKARTA.find((x) => x.namn === namn); assert.ok(d && niva >= d.lo && niva <= d.hi && DUNGEONQUESTS[namn] && delar.length, `${namn}: dungeonplanen`); }
assert.equal(perTimme(FORBRUKNING.find((r) => r[2] === "Wizard Oil")), 2840);
assert.equal(new Set(GRINDSTEG.map((t) => bockId("grind", t))).size, GRINDSTEG.length, "två bockar med samma nyckel");

// Schemat: allt som säljs ska finnas där, och köp måste börja före försäljning.
const varor = GANTT.flatMap((r) => r.varor);
for (const h of HANDEL.filter((x) => x.salj)) assert.ok(varor.includes(h.vad), `${h.vad} saknas i schemat`);
for (const r of GANTT) {
  assert.ok(dag(r.kop[0]) >= 0 && dag(r.kop[1]) > dag(r.kop[0]), r.varor[0]);
  assert.ok(dag(r.salj[0]) > dag(r.kop[0]) && dag(r.salj[1]) > dag(r.salj[0]) && dag(r.salj[1]) <= dag(SLUT), r.varor[0]);
}
assert.equal(dag("2026-12-09"), 34);
assert.equal(datum(START), "5 nov");
assert.deepEqual([pct(START), pct("2026-11-12"), pct(SLUT)], [0, (7 / 49) * 100, 100]);
assert.ok(MILSTOLPAR.every(([d]) => dag(d) > 0 && dag(d) < dag(SLUT)));
// Är säljperioden över ska raden säga det från dagen efter. Varor som säljs till schemats kant har inget slut.
assert.deepEqual(["2026-12-16", "2026-12-17"].map((d) => passerad("Elemental Fire: högst 8 s", d)), ["", "Perioden slutade 16 dec"]);
assert.equal(passerad("Waylaid Crates", "2026-12-17"), "Perioden slutade 26 nov");
assert.deepEqual([passerad("Black Lotus", "2027-01-31"), passerad("Bronze Tube", "2027-01-31")], ["", ""]);
// Sista köpdagen gäller hela dagen, och varje vara i planen att spara på finns i schemat.
assert.deepEqual(["2026-11-26", "2026-11-27"].map((d) => kopSlut("Rosecap", d)), ["", "Köpperioden slutade 26 nov"]);
assert.equal(kopSlut("Black Lotus", "2026-12-04"), "Köpperioden slutade 3 dec");
assert.ok(HANDEL.every((r) => kopSlut(r.vad, "2027-01-31")));
// Tillverkning: kalkylerna ska stämma mot recepten, och försäljning måste ge vinst.
const kostnad = (vad) => RECEPT.find((r) => r.vad === vad).kostnad;
assert.equal(kostnad("Bronze Framework"), 620);
assert.equal(kostnad("Bronze Tube"), 518);
// Riktpris är AH-medianen avrundad, maxpris hälften nedåt: under 1 g till 10 k, annars till hela silver.
assert.deepEqual(rikt("Pristine Leather"), { salj: 280, kop: 140 });
assert.deepEqual(rikt("Black Lotus"), { salj: 83500, kop: 41700 }); // maxpriset avrundas nedåt
// Bockens nyckel: nya priser och antal behåller bocken.
assert.equal(bockId("p", "Köp 20 <a href=\"x\">Linen</a> för högst 4 g 50 s [plats:bank]"), bockId("p", "Köp 5 <a>Linen</a> för högst 1 g 5 k"));
assert.equal(bockId("plan", "Sälj Bronze Tube 15 s eller mer"), "plan-salj-bronze-tube-eller-mer");
for (const t of [...PHASES.flatMap((f) => f.gor), ...PLAN.flatMap((f) => f.gor)]) assert.ok(bockId("p", t).length > 8, `tom bocknyckel: ${t}`);
// Nyckelns form är låst: ändras den tappar alla sparade bockar. Taggar delar ord, inga streck i kanterna, högst 60 tecken.
assert.equal(bockId("p", "20 Linen<br>Wool!"), "p-linen-wool");
assert.equal(bockId("p", "ab ".repeat(40)).length, 62);
// Tidslinjen och saljText läser riktpriserna ur samma tabell som Köp och sälj, vara för vara.
const max = (v) => `${v}: högst ${pris(rikt(v).kop)}`, runt = (v) => `${v} ${pris(rikt(v).salj)}`;
assert.ok(PHASES.some((f) => f.kop?.includes(`${max("Pristine Leather")}, ${max("Frilled Lichen")}, 5 st var`)), "tidslinjens maxpris följer inte riktpriset");
assert.ok(PLAN.some((f) => f.rader.some((r) => r.saljText === `${runt("Rosecap")}, ${runt("Bauxite")}, ${runt("Pristine Hide")}`)), "saljText följer inte riktpriset");
// Det du tillverkar själv: kostnaden i tabellen per nivå är receptets egen, inte en annan varas.
for (const r of RECEPT) assert.equal(PLAN.flatMap((f) => f.rader).find((x) => x.typ === "Sälj" && x.id === r.id).kop, r.kostnad, `${r.vad}: kostnad i PLAN`);
for (const r of RECEPT) assert.ok(r.salj > r.kostnad && r.salj > r.vendor, r.vad);
// 1 Gold Bar plus 3 Iron Bar för högst 18 s ger 3 Gyrochronatom för 22 s 50 k hos vendor.
assert.ok(3 * RECEPT.find((r) => r.vad === "Gyrochronatom").vendor > 1800);
assert.ok(RECEPT.find((r) => r.vad === "Gyrochronatom").salj < 3157, "Under vendorns pris");
assert.equal(pris(45000), "4 g 50 s");
assert.equal(pris(300), "3 s");
assert.equal(pris(830), "8 s 30 k");
assert.equal(pris(1e10), "1 000 000 g", "tusentalsmellanslag i varje grupp");
assert.equal(pris(0), "0");
// Förlust: Vinst-kolumnen i Tillverkning visade -1 g -1 s -5 k för fem koppar back.
assert.equal(pris(-5), "−5 k");
assert.equal(pris(-12345), "−1 g 23 s 45 k");
assert.equal(wh("item", 4371), "https://www.wowhead.com/forever/item=4371");

const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");
// Affärer står som HTML och Tillverkning ritas ur RECEPT: samma vara ska ha samma kostnad och AH-pris på båda ställena (24 nov sade de 5 s 6 k och 8 s 31 k för Bronze Tube).
const affarer = html.match(/<table data-sort-key="affarer">[\s\S]*?<\/table>/)[0];
for (const vad of ["Bronze Tube", "Bronze Framework"]) {
  const r = RECEPT.find((x) => x.vad === vad), tr = affarer.split("<tr>").find((x) => x.startsWith(`<td><strong>${vad}</strong>`));
  assert.ok(tr.includes(`<td data-sort-value="${r.kostnad}">`) && tr.includes(`${pris(r.salj)} på AH`), `${vad}: Affärer och Tillverkning har olika priser`);
}
// Antalen i PLAN och tidslinjen är desamma som i yrkestabellerna i Mål (23 dec: 459 Wool mot listans 21 bultar, 225 Thorium mot 93, Framework 15 st på fel skill).
const alla = PLAN.flatMap((f) => f.rader), gor = PHASES.flatMap((f) => f.gor).join("\n");
const antal = (vad) => Number(String(alla.find((r) => r.vad.startsWith(vad)).antal).replace(" ", ""));
const lista = (vara) => Number(html.match(new RegExp(`<tr><td>${vara}</td><td>(\\d+)</td>`))[1]);
assert.deepEqual([antal("Linen Cloth till"), antal("Wool Cloth till"), antal("Silk Cloth till")], [lista("Bolt of Linen Cloth") * 2, lista("Bolt of Woolen Cloth") * 3, lista("Bolt of Silk Cloth") * 4 + lista("Silk Cloth")]);
const [, bar, rune] = html.match(/Inköpslista 215 till 300:<\/strong>.*?(\d+) Thorium Bar och (\d+) Runecloth/);
assert.deepEqual([antal("Thorium Ore"), antal("Runecloth till")], [+bar, +rune]);
assert.ok(gor.includes(`Bryt ${bar} Thorium `), "tidslinjens Thorium");
for (const [vad, rad] of [["Bronze Tube", "Bronze Tube du gör"], ["Bronze Framework", "Bronze Framework, bara"]]) {
  const [, skill, st] = html.match(new RegExp(`<tr><td>([^<]*)</td><td>${vad}</td>.*?<td>cirka (\\d+)</td>`));
  assert.equal(antal(rad), +st, vad);
  assert.match(gor, new RegExp(`Gör ${st} ${vad}s? på ${skill}`));
}
const allText = html + readFileSync(new URL("./plan.js", import.meta.url), "utf8") + readFileSync(new URL("./data.js", import.meta.url), "utf8") + readFileSync(new URL("./quests.js", import.meta.url), "utf8") + readFileSync(new URL("./zoner.js", import.meta.url), "utf8");
assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
// 404-sidan (GitHub Pages visar annars sin engelska) är också olistad och leder tillbaka.
const fyra = readFileSync(new URL("./404.html", import.meta.url), "utf8");
assert.match(fyra, /<meta name="robots" content="noindex, nofollow">/);
assert.match(fyra, /<a href="\/wow\/">/);
// Varje dungeonkarta har sitt eget svar direkt under sig: ett gemensamt under båda låg 316 px utanför fönstret i 1280x800.
assert.match(readFileSync(new URL("./app.js", import.meta.url), "utf8"), /<\/figure><p class="dvald" aria-live="polite"><\/p>`\)\.join/);
// Bakåt med kartrutan öppen stänger den, annars byts vyn osynligt bakom.
assert.match(readFileSync(new URL("./app.js", import.meta.url), "utf8"), /function visa\(\) \{\n  dialog\.close\(\);/);
// Rubrikraden följer med i långa tabeller bara om ramen inte scrollar.
assert.match(readFileSync(new URL("./app.js", import.meta.url), "utf8"), /classList\.toggle\("ryms", t\.scrollWidth <= t\.clientWidth\)/);
assert.match(readFileSync(new URL("./stil.css", import.meta.url), "utf8"), /\.tabell\.ryms \{ overflow: visible; \}/);
// Sorteringspilen breddar tabellen men inte ramen: utan att tabellen mäts stack den ut 14 px utanför.
assert.match(readFileSync(new URL("./app.js", import.meta.url), "utf8"), /"\.tabell, \.tabell > table"\)\.forEach\(\(t\) => ryms\.observe/);
// Omladdning på långsamt nät: Safaris egen scroll får inte sparas som läsarens plats, och den som redan scrollar får inte dras tillbaka.
assert.match(readFileSync(new URL("./app.js", import.meta.url), "utf8"), /if \(!laddar\) history\.replaceState/);
assert.match(readFileSync(new URL("./app.js", import.meta.url), "utf8"), /if \(laddar\) tillbaka\(\)/);
// CSP: bara egna skript, inga inline-skript (OWASP 2026-11-24).
assert.match(html, /<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'( https:\/\/[a-z.]+)*;/);
// Filerna cachas i 4 h. Utan version i adressen möter ny HTML gammal app.js och sidan blir tom.
assert.match(html, /app\.js\?v=dev/);
assert.match(html, /stil\.css\?v=dev/);
// Felrutan visas av stil.css efter 6 s om app.js inte kommit till sista raden och tagit bort den.
assert.match(html, /<p id="laddfel"/);
assert.match(readFileSync(new URL("./app.js", import.meta.url), "utf8").trimEnd(), /\$\("#laddfel"\)\.remove\(\);$/);
const importer = readFileSync(new URL("./app.js", import.meta.url), "utf8").match(/from "\.\/[a-z]+\.js\?v=dev"/g);
assert.equal(importer.length, 10);
// app.js rör DOM:en och körs aldrig här: ett stavfel gav en tom sida med grön publicering. Syntax, importerade namn och id:n prövas därför.
const app = readFileSync(new URL("./app.js", import.meta.url), "utf8");
execFileSync(process.execPath, ["--check", fileURLToPath(new URL("./app.js", import.meta.url))]);
for (const [, namn, fil] of app.matchAll(/^import \{ (.+?) \} from "(\.\/[a-z]+\.js)\?v=dev";$/gm)) {
  const modul = await import(fil);
  for (const x of namn.split(", ")) assert.ok(x in modul, `app.js importerar ${x} som inte finns i ${fil}`);
}
for (const [, id] of app.matchAll(/\$\("#([a-zåäö]+)[" ]/g)) assert.ok((html + app).includes(`id="${id}"`), `app.js letar efter #${id} som inte finns`);
// Knapparna i texten öppnar kartrutan: ett okänt id kastar när man trycker.
const knappar = [...(html + readFileSync(new URL("./plan.js", import.meta.url), "utf8")).matchAll(/data-(plats|rutt)="(\w+)"/g)];
assert.ok(knappar.length, "inga kartknappar hittades");
for (const [, typ, id] of knappar) assert.ok(typ === "plats" ? PLATSER[id] : RUTTER.some((r) => r.id === id), `okänd ${typ} ${id}`);
for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes(`id="${id}"`), `länk till #${id} som inte finns`);
// modulepreload hämtar modulerna parallellt med app.js. Fel adress ger dubbel hämtning i stället.
assert.deepEqual([...html.matchAll(/rel="modulepreload" href="([a-z]+\.js\?v=dev)"/g)].map((m) => m[1]).sort(), importer.map((s) => s.slice(8, -1)).sort());
// Typsnitten är självhostade (2026-11-25): varje @font-face (och preload) måste peka på en fil som finns. Preload av typsnitten gjorde FCP 200 ms sämre i 390 px på Slow 4G, så de laddas via stil.css.
const css = readFileSync(new URL("./stil.css", import.meta.url), "utf8");
const typsnitt = [...css.matchAll(/url\((fonts\/[a-z0-9-]+\.woff2)\)/g)].map((m) => m[1]);
assert.equal(typsnitt.length, 6);
for (const f of [...typsnitt, ...[...html.matchAll(/rel="preload" href="([^"]+)"/g)].map((m) => m[1])]) readFileSync(new URL(`./${f}`, import.meta.url));
assert.ok(!html.includes("googleapis"), "ingen Google Fonts-CSS");
assert.ok(!allText.includes("—"), "inget tankstreck i texten");
// Svensk text: tusentalsmellanslag ("1 548 armor", inte "1548 armor").
assert.deepEqual(html.replace(/<[^>]*>/g, " ").match(/(?<![\d.,\/=#?:-])\d{4,}(?= [a-zåäö])/gi), null, "tal utan tusentalsmellanslag");
// Pengar skrivs i mynt ("7 g 23 s"), inte som decimaler av guld ("7,24 g").
assert.deepEqual(allText.match(/\d,\d+ [gsk]\b/g), null, "pengar som decimaltal");
assert.ok(!/Gemini|Ej belagt/i.test(allText), "ingen faktakollstext på sidan");
assert.ok(PHASES.every((f) => f.gor.length), "varje fas har något att göra");
// En cell som börjar med ett pris ("8 k", "13 s 19 k") sorterar som text utan data-sort-value: 8 k hamnade mellan 5 s och 8 s.
for (const [tabell] of html.matchAll(/<table data-sort-key[\s\S]*?<\/table>/g)) {
  for (const [, cellHtml] of tabell.matchAll(/<td>(\d+ (?:g|s|k)\b[^<]*)<\/td>/g)) assert.fail(`pris utan data-sort-value: ${cellHtml}`);
}

// Tabellsorteringen (sortable.js, kopia av elwyn-dash): attrapper i stället för DOM.
const cell = (text, sortValue, select) => ({ textContent: text, dataset: sortValue === undefined ? {} : { sortValue }, querySelector: (q) => (select === undefined || q !== "select" ? null : { value: select }) });
const row = (name, value, divider = false) => ({ name, cells: [cell(name), cell(value)], hasAttribute: (a) => divider && a === "data-sort-divider" });
const names = (rows) => rows.map((r) => r.name);
for (const [t, n] of [["1 240", 1240], ["12 500 000", 12500000], ["27,5", 27.5], ["27,55", 27.55], ["12 %", 12], ["12%", 12], ["-3", -3], ["0", 0]]) assert.equal(numberOf(t), n, t);
for (const t of ["33 öppna", "2026-10-30", "1.5", "1 24", "abc", "", "12 500 kr", "x12", "12x", "- 3"]) assert.equal(numberOf(t), null, t);
assert.ok(compareValues("1 240", "27") > 0 && compareValues("4,5", "27") < 0, "tal jämförs som tal");
assert.ok(compareValues("4 öppna", "33 öppna") < 0 && compareValues("ö", "z") > 0 && compareValues("a", "A") === 0);
for (const d of [1, -1]) assert.ok(compareValues("", "a", d) > 0 && compareValues("a", "", d) < 0 && compareValues("", "", d) === 0, "tomt sist åt båda hållen");
assert.ok(compareValues("5", "abc") < 0 && compareValues("abc", "5") > 0, "tal mot text jämförs som text");
// ponytail: * direction och / direction är samma sak när direction är 1 eller -1, den mutanten kan inte dö.
assert.ok(compareValues("a", "b", -1) > 0 && compareValues("1", "2", -1) > 0 && compareValues("2", "1") > 0);
assert.equal(cellValue(cell("synligt", "3", "1")), "3");
assert.equal(cellValue(cell("1 2 3", undefined, "2")), "2");
assert.equal(cellValue(cell("  text  ")), "text");
assert.equal(cellValue(cell("aldrig", "")), "");
assert.equal(cellValue(cell("·")), "");
assert.equal(cellValue(undefined), "");
assert.equal(cellValue({ dataset: {}, querySelector: () => null }), "");
const rader = [row("c", "3"), row("blank", ""), row("a", "1"), row("div", "", true), row("z", "9"), row("y", "8")];
assert.deepEqual(names(orderedRows(rader, 1, 1)), ["a", "c", "blank", "div", "y", "z"]);
assert.deepEqual(names(orderedRows(rader, 1, -1)), ["c", "a", "blank", "div", "z", "y"]);
assert.deepEqual(names(orderedRows([row("first", "1"), row("second", "1"), row("third", "0")], 1, -1)), ["first", "second", "third"], "lika behåller ordningen");
sortable(null); sortable({ tHead: null }); sortable({ tHead: { rows: [] } });
// En hel tabell: rubrikerna blir knappar, klick sorterar, andra klicket vänder, data-sort-first="desc" börjar störst.
const th = (text, attrs = {}) => ({ textContent: text, innerHTML: text, dataset: attrs, aria: null, querySelector: (s) => (s === "button, input" && attrs.input ? {} : null), setAttribute(k, v) { assert.equal(k, "aria-sort"); this.aria = v; } });
const tbody = { rows: [row("b", "2"), row("a", "10"), row("c", "")], append(...r) { this.rows = r; } };
const tabell = { dataset: { sortKey: "prov" }, tHead: { rows: [{ cells: [th("Namn"), th("Pris", { sortFirst: "desc" }), th(" "), th("Val", { input: true })] }] }, tBodies: [tbody] };
for (const h of tabell.tHead.rows[0].cells) h.closest = (s) => (s === "table[data-sort-key]" ? tabell : null);
sortable(tabell);
assert.deepEqual(tabell.tHead.rows[0].cells.map((h) => h.innerHTML), ['<button type="button" class="sort-head">Namn</button>', '<button type="button" class="sort-head">Pris</button>', " ", "Val"], "blank rubrik blir ingen knapp");
assert.deepEqual(tabell.tHead.rows[0].cells.map((h) => h.aria), ["none", "none", "none", "none"]);
assert.deepEqual(names(tbody.rows), ["b", "a", "c"], "osorterad tills någon klickar");
let klick;
initSortable({ addEventListener: (typ, f) => { assert.equal(typ, "click"); klick = f; } });
const tryck = (h, knapp = true) => klick({ target: { closest: (s) => (s === "thead th" ? h : s === "button" ? knapp : null) } });
const [namnTh, prisTh] = tabell.tHead.rows[0].cells;
for (const h of tabell.tHead.rows[0].cells) h.textContent = h.textContent.padEnd(h.textContent.length + 1); // trim() ska matcha rubriken
tryck(prisTh, false);
assert.deepEqual(names(tbody.rows), ["b", "a", "c"], "klick utanför knappen sorterar inte");
klick({ target: { closest: () => null } });
tryck({ textContent: "X", closest: () => null });
tryck(prisTh);
assert.deepEqual(names(tbody.rows), ["a", "b", "c"], "desc först: störst överst, tomt sist");
assert.deepEqual(tabell.tHead.rows[0].cells.map((h) => h.aria), ["none", "descending", "none", "none"]);
tryck(prisTh);
assert.deepEqual(names(tbody.rows), ["b", "a", "c"]);
assert.equal(prisTh.aria, "ascending");
tryck(namnTh);
assert.deepEqual(names(tbody.rows), ["a", "b", "c"]);
assert.deepEqual(tabell.tHead.rows[0].cells.map((h) => h.aria), ["ascending", "none", "none", "none"]);
tbody.rows = [row("y", "1"), row("x", "2")];
sortable(tabell);
assert.deepEqual(names(tbody.rows), ["x", "y"], "omritning behåller sorteringen");
// Bockarna i webbläsaren, med en attrapp för localStorage.
let lager = {}, full = false;
Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: (k) => lager[k] ?? null, setItem: (k, v) => { if (full) throw new Error("QuotaExceededError"); lager[k] = v; } } });
assert.equal(KEY, "wow-forever-bockar", "ny nyckel tappar alla sparade bockar");
assert.deepEqual(load(), {});
for (const trasig of ["[]", "[1]", '"text"', "null", "3", "{trasig"]) { lager = { [KEY]: trasig }; assert.deepEqual(load(), {}, `sparad data ${trasig} ska börja om från tomt`); }
lager = { [KEY]: '{"annan-flik":true}' };
assert.deepEqual(save("m1", true), { "annan-flik": true, m1: true }, "en annan fliks bockar får inte skrivas över");
assert.deepEqual(JSON.parse(lager[KEY]), { "annan-flik": true, m1: true });
assert.deepEqual(save("m1", false), { "annan-flik": true, m1: false });
full = true;
assert.equal(save("m2", true).m2, true, "bocken syns även när lagringen är full");
assert.equal(alltSparat(), false, "sidan ska säga att bocken inte sparades");
assert.equal(load().m2, true, "omläsning tappar inte den osparade");
full = false;
save("m3", true);
assert.deepEqual([alltSparat(), JSON.parse(lager[KEY])], [true, { "annan-flik": true, m1: false, m2: true, m3: true }], "nästa sparning tar med den osparade");
// Chrome återställer kryssrutorna vid Bakåt efter att de ritats.
assert.match(app, /addEventListener\("pageshow", lasOm\)/);
assert.deepEqual([nyId("p0-0", "p-kop"), nyId("p0-1", "p-kop"), nyId("plang1-0", "p-kop"), nyId("plan12-10", "plan-salj")], ["p-kop", "p-kop-2", "p-kop-3", "plan-salj"], "samma text får löpnummer");
const nya = { m1: true, "p-kop": true };
lager = {};
assert.equal(flyttaGamla(nya), nya, "utan gamla nycklar rörs ingenting");
assert.deepEqual(lager, {}, "och inget skrivs");
const flyttade = { m1: true, "p-kop": false, "p-kop-2": true, "p-kop-3": true, "plan-salj": true, "x-p0-0": true, "p0-0-x": true };
assert.deepEqual(flyttaGamla({ m1: true, "p-kop": false, "p0-0": true, "p0-1": true, "plang1-0": true, "plan12-10": true, "p99-9": true, "x-p0-0": true, "p0-0-x": true }), flyttade, "ny bock går före gammal, borttagen rad försvinner");
assert.deepEqual(JSON.parse(lager[KEY]), flyttade);
// Valen i sidan följer med vid omladdning och Bakåt. Ett val som inte finns längre ger standardvalet.
assert.equal(valt("rutt", "dagens", ["dagens"]), "dagens", "utan sessionStorage gäller standardvalet");
valj("rutt", "yrken");
let flik = {};
globalThis.sessionStorage = { getItem: (k) => flik[k] ?? null, setItem: (k, v) => { flik[k] = v; } };
assert.equal(valt("niva", ""), "");
valj("niva", "40"); valj("rutt", "yrken");
assert.deepEqual([valt("niva", ""), valt("rutt", "dagens", ["dagens", "yrken"]), valt("rutt", "dagens", ["dagens"])], ["40", "yrken", "dagens"]);
// Webbläsarens egen återställning kommer efter att innehållet ritats: då stod Priest valt över Mage-bygget och nivå 40 utan nedtoning.
assert.match(html, /<input id="dniva"[^>]* autocomplete="off"/);
assert.match(readFileSync(new URL("./app.js", import.meta.url), "utf8"), /<input type="radio" autocomplete="off"/);
assert.deepEqual([1, 10, 19, 20, 30, 40, 50, 60].map(farg), ["#7ee07e", "#7ee07e", "#7ee07e", "#d8e26a", "#ffcf6b", "#ff9f5a", "#ff6b6b", "#ff6b6b"]);

// Här är du nu: varje nivå har en fas i tidslinjen, en grupp i Köp och sälj och råd för varje karaktär. Gränsnivån hör till den övre.
assert.deepEqual([1, 9, 10, 20, 39, 40, 59, 60].map((n) => pa(PHASES, n).map((f) => f.nar).join("+")), ["Nivå 1 till 10", "Nivå 1 till 10", "Nivå 10 till 20", "Nivå 20 till 30", "Nivå 30 till 40", "Nivå 40 till 50", "Nivå 50 till 60", "Nivå 60+Nivå 60, raids"]);
assert.deepEqual([1, 19, 20, 60].map((n) => pa(PLAN, n)[0].fas), ["Nivå 1 till 20", "Nivå 1 till 20", "Nivå 20 till 30", "Nivå 60 till raid"]);
for (let n = 1; n <= 60; n++) {
  assert.equal(pa(PHASES, n).length, n === 60 ? 2 : 1, `nivå ${n}: fas`);
  assert.equal(pa(PLAN, n).length, n === 60 ? 2 : 1, `nivå ${n}: grupp i PLAN`);
  assert.ok(pa(PHASES, n).every((f) => f.inte?.length), `nivå ${n}: gör inte`);
  for (const vem of VEM) assert.ok(vem === "mage" || pa(TIPS[vem], n).length, `nivå ${n}: råd för ${vem}`);
}
assert.deepEqual(pa(TIPS.hunter, 24).some((t) => /Hawk/.test(t.text)), false);
assert.ok(pa(TIPS.hunter, 25).some((t) => /Hawk/.test(t.text)));
assert.ok(pa(TIPS.hunter, 16).some((t) => /Buliwyf/.test(t.text)), "första geväret kommer på 16 och kräver träning");
// Dungeons: bara de med Alliance-quests, flest först, sedan lägst nivå.
const dungeonnamn = (n) => dungeonsPa(DUNGEONKARTA, n).map((d) => d.namn);
assert.deepEqual([dungeonnamn(12), dungeonnamn(13), dungeonnamn(20)], [[], ["Hall of Thanes"], ["Wailing Caverns", "Deadmines", "Hall of Thanes", "Ruins of Lordaeron"]]);
assert.deepEqual(dungeonnamn(25), ["Deadmines", "Blackfathom Deeps", "Stormwind Stockade"]);
assert.deepEqual(dungeonnamn(60).slice(0, 4), ["Dire Maul East", "Dire Maul West och North", "Blackrock Depths", "Lower Blackrock Spire"]);
assert.deepEqual(dungeonsPa([{ lo: 1, hi: 5 }, { lo: 1, hi: 5, alliance: 0 }], 3), []);
assert.equal(forstaDungeon(DUNGEONKARTA).namn, "Hall of Thanes");
for (let n = 13; n <= 60; n++) assert.ok(dungeonnamn(n).length, `nivå ${n}: texten säger att den första kommer senare`);
// Dropparna hämtas ur HTML-tabellen på namnet: ett namn som skiljer sig kastar och tömmer panelen.
const dropptabell = html.match(/<table data-sort-key="dungeons">[\s\S]*?<\/table>/)[0];
assert.deepEqual([...dropptabell.matchAll(/<tr><td[^>]*>(\d+) till (\d+)<\/td><td><strong>([^<]*)<\/strong>/g)].map((m) => `${m[3]} ${m[1]} ${m[2]}`).sort(), DUNGEONKARTA.map((d) => `${d.namn} ${d.lo} ${d.hi}`).sort());
assert.match(dropptabell, /<th>Var<\/th><th>Mage \(main\)<\/th><th>Rogue \(alt\)<\/th><th>Hunter \(sambon\)<\/th><th>Gör innan<\/th>/, "app.js läser kolumn 3 och 4 och lägger Hunter efter dem");
assert.doesNotMatch(dropptabell, /på Wowhead än/, "Hunter-kolumnen på samma rad visar droppar: skriv datum i stället för \"än\"");
// Utrustning: båda listorna som panelen läser dem.
const warriorGear = [...html.match(/<table data-sort-key="gear-warrior">[\s\S]*?<\/table>/)[0].matchAll(/<tr><td>[^<]*<\/td><td>([^<]*)<\/td><td><a [^>]*>.*?<\/a><\/td><td>(\d+)<\/td>/g)].map((m) => ({ plats: m[1], krav: +m[2] }));
assert.ok(warriorGear.length > 100 && warriorGear.some((r) => r.plats === "Tvåhand"), "Warrior-tabellen har bytt form");
for (const gear of [GEAR.map(([, plats, , , krav]) => ({ plats, krav })), warriorGear, HUNTERGEAR.map(([plats, , , krav]) => ({ plats, krav })).filter((r) => !r.plats.startsWith("Avstånd"))]) for (let n = 1; n <= 60; n++) {
  const nu = gearNu(gear, n), snart = gearSnart(gear, n);
  assert.ok(nu.length <= 5 && nu.every((r) => r.krav <= n && r.krav >= n - 10), `nivå ${n}: kan bäras nu`);
  assert.equal(new Set(nu.map((r) => r.plats)).size, nu.length, `nivå ${n}: samma plats två gånger`);
  assert.ok(nu.every((r) => !gear.some((x) => x.plats === r.plats && x.krav <= n && x.krav > r.krav)), `nivå ${n}: nyare finns`);
  assert.ok(snart.length <= 3 && snart.every((r) => r.krav > n && r.krav <= n + 3), `nivå ${n}: snart`);
}
const prov = [["Ring", 10], ["Hals", 20], ["Ring", 20], ["Ben", 9], ["Hals", 23], ["Ben", 21], ["Ring", 24]].map(([plats, krav]) => ({ plats, krav }));
assert.deepEqual([gearNu(prov, 20), gearSnart(prov, 20)], [[prov[1], prov[2]], [prov[5], prov[4]]]);
// Hunter: varje rad hel, dungeonnamnen som i kartan (annars tappas droppen tyst), mail först från 40.
assert.equal(new Set(HUNTERGEAR.map((r) => r[1])).size, HUNTERGEAR.length, "dubblett i HUNTERGEAR");
for (const [plats, id, namn, krav, stats, kalla, dungeon] of HUNTERGEAR) {
  assert.ok(plats && Number.isInteger(id) && namn && arNiva(krav) && stats && kalla, `${namn}: ofullständig`);
  assert.ok(dungeon === "" || DUNGEONKARTA.some((d) => d.namn === dungeon), `${namn}: okänd dungeon ${dungeon}`);
  assert.ok(!/^Mail/.test(stats) || krav >= 40, `${namn}: mail före 40`);
  assert.equal(plats.startsWith("Avstånd"), /^\d+,\d\d dps/.test(stats), `${namn}: dps på avståndsvapen`);
}
// Nästa föremål på samma plats kräver högre nivå och är inte sämre: dps strikt uppåt, annars 2 x Agi + AP + 10 per procent hit eller crit.
const summa = (stats, re) => [...stats.matchAll(re)].reduce((a, m) => a + Number(m[1].replace(",", ".")), 0);
const varde = ([plats, , , , stats]) => plats === "Avstånd" ? summa(stats, /([\d,]+) dps/g) : 2 * summa(stats, /(\d+) Agi/g) + summa(stats, /(\d+) AP(?! till)/g) + 10 * summa(stats, /([\d,]+) % (?:hit|crit)/g);
for (const plats of new Set(HUNTERGEAR.map((r) => r[0]))) if (plats !== "Avstånd, AH") HUNTERGEAR.filter((r) => r[0] === plats).forEach((r, i, a) => {
  if (i) assert.ok(r[3] > a[i - 1][3] && (plats === "Avstånd" ? varde(r) > varde(a[i - 1]) : varde(r) >= varde(a[i - 1])), `${r[2]}: sämre än ${a[i - 1][2]}`);
});
// Ett vapen räknas från dungeonens lägsta nivå när den är högre än kravet: på 56 går Stratholme (58 till 60) inte att köra.
const jaktvapen = (n) => { const v = vapen(HUNTERGEAR.map(([plats, , namn, krav, , , dungeon]) => ({ plats, namn, krav, lo: DUNGEONKARTA.find((d) => d.namn === dungeon)?.lo })), n); return [v.nu?.namn, v.nasta?.namn]; };
assert.deepEqual([1, 18, 19, 23, 28, 43, 44, 57, 60].map(jaktvapen), [[undefined, "Militia Bow"], ["Calibrated Blunderbuss", "Venomstrike"], ["Venomstrike", "Fallenroot Longbow"], ["Venomstrike", "Fallenroot Longbow"], ["Golemsight Long Gun", "Spellsever Crossbow"], ["Frosty Blunderbuss", "Arch of the Covenant"], ["Arch of the Covenant", "Megashot Rifle"], ["Blackcrow", "Deep Jungle Rifle"], ["Deep Jungle Rifle", undefined]]);
assert.deepEqual(vapen([["Avstånd", 9], ["Hals", 5], ["Avstånd", 3]].map(([plats, krav]) => ({ plats, krav })), 6), { nu: { plats: "Avstånd", krav: 3 }, nasta: { plats: "Avstånd", krav: 9 } }, "ordningen i listan spelar ingen roll");
// Nästa steg: allt på de tre närmaste nivåerna, och andras steg syns inte.
assert.deepEqual(nastaSteg(STEG, "hunter", 38).map(([n, t]) => [n, t.length]), [[40, 2], [52, 1], [60, 2]]);
assert.deepEqual(nastaSteg(STEG, "mage", 30).map(([n]) => n), [35, 40, 50]);
assert.deepEqual(nastaSteg(STEG, "warlock", 39)[0], [40, ["Dual spec: 50 g hos din klasslärare"]]);
assert.deepEqual(nastaSteg(STEG, "mage", 60), []);
// Det som öppnas på nivån står kvar i fem nivåer: i nästa steg försvinner det precis när man når dit.
const nytt = (vem, n) => oppnat(STEG, vem, n).map((x) => x.text.split(":")[0]);
assert.deepEqual([39, 40, 44, 45].map((n) => nytt("hunter", n)), [["Nifty Stopwatch"], ["Apprentice Riding", "Dual spec"], ["Apprentice Riding", "Dual spec"], []]);
assert.deepEqual([6, 7, 8].map((n) => nytt("rogue", n)), [["The Great Outdoors"], ["The Great Outdoors", "Sista nivån för den gratis väskan"], ["The Great Outdoors"]]);
assert.deepEqual([nytt("warlock", 40), nytt("hunter", 60), nytt("mage", 50)], [["Dual spec"], ["Journeyman Riding"], ["Mage-quest"]]);
for (const vem of VEM) for (const { niva, vem: bara } of STEG) if (!bara || bara.includes(vem)) assert.ok(nytt(vem, niva).length || niva === 60, `${vem}: inget om nivå ${niva} när man når den`);
// Uppdraget kan kräva högre nivå än föremålet: Defender of Dalaran bärs från 1 men kommer från ett uppdrag på 33.
assert.deepEqual([bareFran(1, "Quest: Heart of Disruption (nivå 33)"), bareFran(34, "Quest (nivå 33)"), bareFran(20, "Du själv, Engineering 225 (Expert från nivå 20)")], [33, 34, 20]);
// Valet sparas mellan dagarna, en nivå per karaktär. Trasigt betyder "inte valt".
assert.equal(JAG, "wow-forever-jag", "ny nyckel tappar det sparade valet");
assert.deepEqual([0, 1, 60, 61, 1.5, NaN, "38", null].map(arNiva), [false, true, true, false, false, false, false, false]);
const inget = { vem: null, niva: {}, med: {}, kvall: {}, tranat: {}, tranatFore: {} };
lager = {};
assert.deepEqual(lasJag(), inget);
for (const trasig of ["{trasig", "[]", "null", "3", '"mage"', '{"vem":"paladin","niva":{"paladin":38}}', '{"vem":["mage"],"niva":[38]}']) { lager = { [JAG]: trasig }; assert.deepEqual(lasJag(), inget, trasig); }
for (const n of [0, 61, "abc", "38", 1.5, null, [38]]) { lager = { [JAG]: JSON.stringify({ vem: "mage", niva: { mage: n, hunter: 22 } }) }; assert.deepEqual(lasJag(), { vem: "mage", niva: { hunter: 22 }, med: {}, kvall: {}, tranat: {}, tranatFore: {} }, `nivå ${n}`); }
// Ihop med: ett par har exakt en Hunter. Gamla sparade val saknar med, och allt okänt faller bort utan att resten tappas.
for (const [sparat, kvar] of [[undefined, {}], [null, {}], ["hunter", {}], [["hunter"], {}], [{ mage: "hunter", hunter: "mage", rogue: "hunter" }, { mage: "hunter", rogue: "hunter", hunter: "mage" }], [{ mage: "mage", hunter: "hunter", warlock: "rogue", rogue: "paladin", paladin: "hunter", warrior: null }, {}], [{ mage: ["hunter"], hunter: 3, warrior: "hunter" }, { warrior: "hunter" }]]) { lager = { [JAG]: JSON.stringify({ vem: "mage", niva: { mage: 28 }, med: sparat }) }; assert.deepEqual(lasJag(), { vem: "mage", niva: { mage: 28 }, med: kvar, kvall: {}, tranat: {}, tranatFore: {} }, JSON.stringify(sparat)); }
assert.deepEqual(VEM.map((x) => VEM.filter((y) => kanIhop(x, y)).join()), ["hunter", "hunter", "hunter", "hunter", "mage,warlock,rogue,warrior"]);
lager = {};
assert.equal(sparaJag({ vem: "mage", niva: { mage: 38, hunter: 22 } }), true);
assert.deepEqual([Object.keys(lager), lasJag()], [["wow-forever-jag"], { vem: "mage", niva: { mage: 38, hunter: 22 }, med: {}, kvall: {}, tranat: {}, tranatFore: {} }]);
full = true;
assert.equal(sparaJag({ vem: "mage", niva: { mage: 39 } }), false, "sidan ska säga att valet inte sparades");
full = false;
// Spela ihop: samma svar vem som än är först, och varje par får en dungeon eller besked om vad som krävs.
const ihop = (a, b) => ihopDungeons(DUNGEONKARTA, a, b).map((d) => d.namn);
for (const [a, b, namn] of [[28, 31, ["City of Dalaran", "Excavation Site: Wetlands", "Blackfathom Deeps", "Stormwind Stockade"]], [24, 28, ["Blackfathom Deeps", "Stormwind Stockade"]], [20, 24, ["Wailing Caverns", "Deadmines"]], [38, 45, ["Razorfen Downs", "Scarlet Monastery: Cathedral"]], [50, 58, ["Sunken Temple"]], [12, 14, []], [20, 35, []]]) assert.deepEqual(ihop(a, b), namn, `${a} och ${b}`);
for (let a = 1; a <= 60; a++) for (let b = 1; b <= 60; b++) {
  assert.deepEqual(ihop(a, b), ihop(b, a), `${a} och ${b}: olika svar åt andra hållet`);
  const nasta = nastaIhop(DUNGEONKARTA, a, b);
  assert.equal(nasta, nastaIhop(DUNGEONKARTA, b, a));
  if (!ihop(a, b).length) assert.ok(nasta.lo > Math.min(a, b) && nasta.hi >= Math.max(a, b) && nasta.alliance > 0 && (nasta.lo <= Math.max(a, b) || Math.max(a, b) < 13), `${a} och ${b}: nästa`);
  if (a >= 13 && b >= 13 && Math.abs(a - b) <= 2) assert.ok(ihop(a, b).length, `${a} och ${b}: ingen dungeon`);
}
assert.deepEqual([[20, 35], [12, 14], [5, 9], [27, 36]].map(([a, b]) => nastaIhop(DUNGEONKARTA, a, b).namn), ["City of Dalaran", "Hall of Thanes", "Hall of Thanes", "Gnomeregan"]);
assert.deepEqual([[31, 26], [26, 31], [31, 27], [24, 10], [25, 20], [60, 1]].map(([a, b]) => xpGrans(DUNGEONKARTA, a, b)), [19, 19, null, null, 13, 48]);
// Råden: rätt klass, nivåer som finns, och "sekunder" i ord eftersom mynt() gör "8 s" till silver.
for (const t of IHOP) {
  assert.ok(!t.par || t.par.every((x) => kanIhop(x, "hunter") && x !== "hunter"), t.text);
  assert.ok([t.fran ?? 1, t.till ?? 60, t.franHunter ?? 1].every(arNiva) && t.text && !/\d (g|s|k)(?![a-zåäö])/.test(t.text), t.text);
}
const rad = (...x) => ihopTips(IHOP, ...x).map((t) => t.text).join("|");
assert.deepEqual([rad("mage", 5, 1), rad("mage", 6, 1)].map((t) => [/vatten åt/.test(t), /vatten och mat/.test(t)]), [[true, false], [false, true]]);
assert.deepEqual([[7, 20], [8, 19], [8, 20]].map(([m, h]) => /Polymorph/.test(rad("mage", m, h))), [false, false, true]);
assert.ok(!/Polymorph|Sap|Taunt/.test(rad("warlock", 60, 60)));
for (const vem of VEM.filter((x) => x !== "hunter")) assert.ok(ihopTips(IHOP, vem, 1, 1).length && ihopTips(IHOP, vem, 60, 60).length > 2, vem);
assert.deepEqual([...html.matchAll(/name="med" value="(\w*)"/g)].map((m) => m[1]), ["", ...VEM]);
// "Ni vill båda ha": bara samma föremål från boss eller trash. Questbelöningen får båda.
const drop = (id, text) => `<a href="https://www.wowhead.com/forever/item=${id}" rel="noopener">Quest ${id}</a> (${text})`;
assert.deepEqual(delade([drop(1, "läder, Skum"), drop(2, "quest The Defias Brotherhood"), drop(3, "quest-belöning"), drop(4, "BoE från trash"), "Se Cathedral."], [drop(4, "axlar"), drop(3, "ben"), drop(2, "bröst"), drop(1, "rygg"), "Se Cathedral."]).map((t) => t.match(/item=(\d)/)[1]), ["1", "4"]);
// Warriorns källa säger samma dungeon som Hunterns lista för samma boss eller quest: annars hamnar föremålet på fel flygel i kortet Ihop, eller saknas.
const warriorKallor = [...html.match(/data-sort-key="gear-warrior"[\s\S]*?<\/table>/)[0].matchAll(/<td>([^<]*)<\/td><\/tr>/g)].map((m) => m[1]);
assert.ok(warriorKallor.length > 60, `${warriorKallor.length} rader`);
for (const k of warriorKallor) for (const [, , , , , boss, dungeon] of HUNTERGEAR) if (dungeon && k.startsWith(boss)) assert.ok(k.endsWith(`, ${dungeon}`), `${k}: Huntern har ${dungeon}`);
for (const k of warriorKallor) assert.ok(!/^(?!Scarlet Centurion).+, (Scarlet Monastery|Dire Maul|Blackrock Spire)$/.test(k), `${k}: flygeln saknas`);
// Knapparna i HTML är samma karaktärer som koden känner till, och länkarna ur app.js finns.
assert.deepEqual([...html.matchAll(/name="vem" value="(\w+)"/g)].map((m) => m[1]), VEM);
for (const id of ["roadmap-main-och-alts", "karaktarer-foremal-niva-for-niva-mage", "karaktarer-foremal-niva-for-niva-warrior", "karaktarer-foremal-niva-for-niva-hunter", "dungeonlista"]) assert.ok(html.includes(`id="${id}"`), id);
// Kvällens dungeon. Datan: kända dungeons, varje quest en gång per dungeon och samma överallt, en plats för allt som hämtas ute, punkter på kartan.
for (const [d, rader] of Object.entries(DUNGEONQUESTS)) {
  const karta = DUNGEONKARTA.find((x) => x.namn === d);
  assert.ok(karta?.alliance > 0 && rader.length, `${d}: okänd dungeon eller inga quests`);
  assert.equal(new Set(rader.map((q) => q.id)).size, rader.length, `${d}: samma quest två gånger`);
  for (const q of rader) {
    assert.ok(Number.isInteger(q.id) && q.namn && q.hos, `${d}: ${q.namn} är ofullständig`);
    assert.ok(q.inne ? typeof q.hos === "string" && !q.ort : q.hos in GIVARE !== !!q.ort, `${q.namn}: saknar plats eller givare`);
    assert.ok(!q.vem || VEM.includes(q.vem), `${q.namn}: klass ${q.vem}`);
    assert.ok(!q.niva || q.inne || q.hos in GIVARE, `${q.namn}: raden under Går att hämta senare behöver en givare`);
    assert.ok(!q.niva || (q.niva > karta.lo && q.niva <= karta.hi), `${q.namn}: kravet ${q.niva} gör ingen skillnad i ${d}`);
    assert.ok(!/\d (g|s|k)(?![a-zåäö])/.test(`${q.namn} ${q.hos} ${q.not}`), `${q.namn}: blir mynt`);
    assert.ok(!/[<>"&]/.test(`${q.namn}${q.hos}${q.not}`), `${q.namn}: tecken som bryter HTML`);
    for (const x of Object.values(DUNGEONQUESTS).flat()) if (x.id === q.id) assert.deepEqual([x.namn, x.hos, x.not], [q.namn, q.hos, q.not], `${q.namn}: olika på två flyglar`);
  }
}
// Samma namn finns ofta som två quests, en för Horde. Kortet och tabellen Droppar och quests ska länka till samma.
for (const [, id, text] of html.matchAll(/quest=(\d+)"[^>]*>(.*?)<\/a>/g)) {
  const samma = Object.values(DUNGEONQUESTS).flat().filter((q) => q.namn === text.replace(/<[^>]+>/g, "").replaceAll("&#39;", "'"));
  assert.ok(!samma.length || samma.some((q) => q.id === Number(id)), `${text}: quest ${id} i index.html, ${samma[0]?.id} i quests.js`);
}
const anvandaGivare = new Set(Object.values(DUNGEONQUESTS).flat().map((q) => String(q.hos)));
for (const [k, g] of Object.entries(GIVARE)) {
  assert.ok(g.namn && g.zon && g.zonNamn && g.x > 0 && g.x < 100 && g.y > 0 && g.y < 100 && (g.npc ? String(g.npc) === k : g.url), `${k}: givare`);
  assert.ok(anvandaGivare.has(k) && !(k in PLATSER), `${g.namn}: används inte, eller samma nyckel som i PLATSER`);
}
assert.deepEqual(DUNGEONKARTA.filter((d) => d.alliance > 0 && !(d.namn in DUNGEONQUESTS)).map((d) => d.namn), ["Scarlet Monastery: Graveyard"], "dungeon utan questlista");
// Varje nivå med en dungeon har något att visa, för varje klass.
for (const vem of VEM) for (const d of DUNGEONKARTA) if (d.namn in DUNGEONQUESTS) for (let n = d.lo; n <= d.hi; n++) {
  const k = kvallsquests(DUNGEONQUESTS[d.namn], GIVARE, vem, n), mina = DUNGEONQUESTS[d.namn].filter((q) => !q.vem || q.vem === vem);
  assert.ok(k.grupper.length + k.inne.length, `${d.namn} nivå ${n}: tomt för ${vem}`);
  assert.equal(k.grupper.flatMap(([, r]) => r).length + k.senare.length, mina.filter((q) => !q.inne).length, `${d.namn}: en quest tappas`);
}
const visar = (d, vem, n) => { const k = kvallsquests(DUNGEONQUESTS[d], GIVARE, vem, n); return [k.grupper.map(([o, r]) => `${o}: ${r.map((q) => q.namn).join(", ")}`), k.senare.length]; };
assert.deepEqual(visar("City of Dalaran", "mage", 32), [["Stormwind: A Green Sample, Power Overwhelming", "Silverpine Forest: Starving Arcane, Heart of Disruption"], 0]);
assert.deepEqual(visar("City of Dalaran", "rogue", 28), [["Stormwind: A Green Sample, Power Overwhelming"], 2]);
const provq = [{ id: 1, hos: "a", ort: "Lund" }, { id: 2, hos: 7 }, { id: 3, hos: 7, niva: 20 }, { id: 4, hos: "b", inne: true }, { id: 5, hos: "b", inne: true, niva: 20 }, { id: 6, hos: 7, vem: "mage" }], provg = { 7: { zonNamn: "Ystad" } };
const ider = (vem, n) => { const k = kvallsquests(provq, provg, vem, n); return [k.grupper.map(([o, r]) => [o, ...r.map((q) => q.id)]), k.inne.map((q) => q.id), k.senare.map((q) => q.id)]; };
assert.deepEqual(ider("rogue", 19), [[["Lund", 1], ["Ystad", 2]], [4], [3]]);
assert.deepEqual(ider("mage", 20), [[["Ystad", 2, 3, 6], ["Lund", 1]], [4, 5], []], "flest quests först, och kravet gäller från nivån");
assert.equal(kvallsval([{ namn: "A" }, { namn: "B" }], "B").namn, "B");
assert.equal(kvallsval([{ namn: "A" }, { namn: "B" }], "C").namn, "A", "en sparad dungeon som inte passar längre");
assert.equal(kvallsbock("mage", 92456), "dq-mage-92456", "ändrad nyckel tappar sparade bockar");
assert.deepEqual([[2, 4], [4, 4], [0, 0], [0, 1]].map(([a, b]) => kvallsstatus(a, b, "Westfall")), ["2 av 4 quests hämtade.", "Allt hämtat. Ingång: Westfall.", "Inget att hämta innan. Ingång: Westfall.", "0 av 1 quests hämtade."]);
for (const [sparat, kvar] of [[undefined, {}], [["mage"], {}], [{ mage: "City of Dalaran", paladin: "Deadmines", rogue: 3, hunter: null, warrior: ["Deadmines"] }, { mage: "City of Dalaran" }]]) { lager = { [JAG]: JSON.stringify({ vem: "mage", niva: { mage: 32 }, kvall: sparat }) }; assert.deepEqual(lasJag(), { vem: "mage", niva: { mage: 32 }, med: {}, kvall: kvar, tranat: {}, tranatFore: {} }, JSON.stringify(sparat)); }

// Hittat något?: sökningen.
assert.deepEqual(["Khadgar’s Whisker", "  KHADGAR'S   whisker ", "khadgars whisker"].map(sokNyckel), Array(3).fill("khadgars whisker"));
assert.deepEqual(["Plans: Arcanite Reaper", "Double-stitched", "Köp Blåa", " !? "].map(sokNyckel), ["plans arcanite reaper", "double stitched", "kop blaa", ""]);
const sokprov = ["Bolt of Silk Cloth", "Silk Cloth", "Silk Cloth Bag", "Asilk Cloth", "Cloth of Silk"].map((namn) => ({ namn, nyckel: sokNyckel(namn) }));
assert.deepEqual(sokForemal(sokprov, "silk cloth").traffar.map((p) => p.namn), ["Silk Cloth", "Silk Cloth Bag", "Bolt of Silk Cloth", "Cloth of Silk"], "exakt, börjar så, ordens början");
for (const x of ["", " ", "s", "'’"]) assert.deepEqual(sokForemal(sokprov, x), { traffar: [], antal: 0 }, "färre än två tecken");
assert.equal(sokForemal(sokprov, "silk x".repeat(200)).antal, 0);
assert.deepEqual(skillspann(["134 till 135", "120 till 134", "Först", "289 till 300 (alternativ)", "100", "150 eller senare", "120 till 134"]), "först, 150 eller senare, 100, 120 till 135, 289 till 300");
assert.deepEqual(["1 Strange Dust, sedan 1 Copper Rod och 1 Mote of Magic", "1 Khadgar's Whisker, 1 Goldthorn", "2 Felcloth, vid en moonwell", "Brown Linen Robe från Tailoring", "1 Solid Blasting Powder (2 Solid Stone)", "1 Thorium Bar, Philosopher's Stone i väskan", "Som ovan"].map((c) => materialI(c).join("+")), ["Strange Dust+Copper Rod+Mote of Magic", "Khadgar's Whisker+Goldthorn", "Felcloth", "Brown Linen Robe", "Solid Blasting Powder+Solid Stone", "Thorium Bar", ""]);
// Här levlar du. Datan: varje nivå har en zon, varje flygplats ligger i sin zon och används.
assert.equal(new Set(ZONER.map((z) => z.id)).size, ZONER.length);
for (const z of ZONER) {
  assert.ok(Number.isInteger(z.id) && z.namn && z.nav && arNiva(z.lo) && arNiva(z.hi) && z.lo < z.hi && (z.quests === null || z.quests > 0), z.namn);
  assert.ok(z.flyg === null || FLYG[z.flyg]?.zon === z.id && FLYG[z.flyg].zonNamn === z.namn, `${z.namn}: flygplatsen ligger inte i zonen`);
  assert.ok(!/[<>"&]/.test(z.namn + z.nav), z.namn);
}
assert.deepEqual(Object.keys(FLYG).sort(), ZONER.filter((z) => z.flyg).map((z) => String(z.flyg)).sort(), "flygplats som inte används");
for (const [k, f] of Object.entries(FLYG)) assert.ok(f.namn && String(f.npc) === k && f.x > 0 && f.x < 100 && f.y > 0 && f.y < 100 && !(k in GIVARE) && !(k in PLATSER), f.namn);
for (const g of Object.values(GIVARE)) { const z = ZONER.find((x) => x.id === g.zon); assert.ok(!z || g.zonNamn.endsWith(z.namn), `${g.namn}: ${g.zonNamn}`); }
assert.match(LASTZON, /^\d{1,2} [a-z]+$/);
const zoner = (niva, klara) => zonerPa(ZONER, niva, klara).map((z) => z.namn);
for (let a = 1; a < 60; a++) for (let b = 1; b < 60; b++) {
  for (const z of zonerPa(ZONER, [a, b])) assert.ok(z.lo <= Math.min(a, b) && z.hi >= Math.max(a, b), `${a} och ${b}: ${z.namn}`);
  assert.deepEqual(zoner([a, b]), zoner([b, a]));
  if (a === b) assert.ok(zoner([a]).length, `nivå ${a} saknar zon`);
  const s = nastaZon(ZONER, Math.min(a, b), Math.max(a, b));
  assert.ok(!s || s.lo > Math.min(a, b) && s.hi >= Math.max(a, b), `${a} och ${b}: nästa`);
}
assert.deepEqual(zoner([28]), ["Duskwood", "Thousand Needles", "Hillsbrad Foothills", "Ashenvale", "Wetlands"]);
assert.deepEqual(zoner([28], [10]), ["Thousand Needles", "Hillsbrad Foothills", "Ashenvale", "Wetlands", "Duskwood"], "avbockad zon sist");
assert.deepEqual(zoner([28, 31]), ["Thousand Needles", "Hillsbrad Foothills"]);
assert.deepEqual(zoner([20, 35]), []);
assert.deepEqual(zoner([10]), ["Darkshore", "Loch Modan", "Dun Morogh", "Teldrassil", "Elwynn Forest"], "startzonerna efter de andra");
assert.equal(zoner([40]).at(-1), "Alterac Mountains");
// Ordningen regel för regel. 5 är första nivån i B och näst sista i C.
const provzon = [{ id: 1, namn: "Å", lo: 1, hi: 9, quests: null }, { id: 2, namn: "B", lo: 5, hi: 9, quests: 90 }, { id: 3, namn: "C", lo: 1, hi: 6, quests: 80 }, { id: 4, namn: "D", lo: 2, hi: 9, quests: 5 }, { id: 5, namn: "E", lo: 1, hi: 7, quests: 5 }, { id: 6, namn: "A", lo: 1, hi: 7, quests: 5 }, { id: 7, namn: "F", lo: 6, hi: 9, quests: 1 }, { id: 8, namn: "G", lo: 6, hi: 8, quests: 2 }];
const ordning = (zoner, ...x) => zonerPa(zoner, ...x).map((z) => z.namn).join("");
for (const z of [provzon, [...provzon].reverse()]) assert.deepEqual([ordning(z, [5]), ordning(z, [5], [6, 2]), ordning(z, [4, 5])], ["AEDÅBC", "EDÅCAB", "AEDÅC"]);
assert.deepEqual([[4], [5], [6], [4, 9], [5, 10]].map((x) => nastaZon(provzon, ...x)?.namn ?? null), ["B", "G", null, "B", null]);
assert.deepEqual([1, 28, 54, 55, 60].map((n) => nastaZon(ZONER, n)?.namn ?? null), ["Darkshore", "Arathi Highlands", "Silithus", null, null]);
// Dungeon-quests i zonen: rätt zon, klass och nivå, och samma quest på flera flyglar en gång.
let hamtas = 0;
for (const vem of VEM) for (let n = 1; n < 60; n++) for (const z of zonerPa(ZONER, [n])) {
  const q = zonquests(z.id, dungeonsPa(DUNGEONKARTA, n), DUNGEONQUESTS, GIVARE, vem, n);
  hamtas += q.length;
  assert.equal(new Set(q.map((x) => x.id)).size, q.length);
  for (const x of q) assert.ok(GIVARE[x.hos].zon === z.id && (x.niva ?? 1) <= n && (!x.vem || x.vem === vem) && !x.inne && x.till, `${vem} ${n}: ${x.namn}`);
}
assert.ok(hamtas > 100, `${hamtas} quests`);
const provd = [{ namn: "Öst", delas: "Borgen" }, { namn: "Väst", delas: "Borgen" }, { namn: "Okänd" }], provl = { "Öst": [{ id: 1, hos: 7 }, { id: 2, hos: 7, niva: 20 }, { id: 3, hos: 8 }], "Väst": [{ id: 1, hos: 7 }, { id: 4, hos: 7, vem: "mage" }, { id: 5, hos: "x", ort: "Lund" }, { id: 6, hos: "x", inne: true }] };
const provz = (vem, n) => zonquests(40, provd, provl, { 7: { zon: 40 }, 8: { zon: 41 } }, vem, n).map((q) => [q.id, q.till]);
assert.deepEqual([provz("rogue", 19), provz("mage", 20)], [[[1, "Borgen"]], [[1, "Borgen"], [2, "Öst"], [4, "Väst"]]]);
assert.equal(zonbock("rogue", 10), "zon-rogue-10", "ändrad nyckel tappar sparade bockar");
// Indexet ur sidans egna tabeller, som app.js bygger det.
const ren = (x) => x.replace(/<[^>]+>/g, "").replace(/&#(x27|39);/g, "'");
let malRubrik;
const malTabeller = [...html.slice(html.indexOf('id="mal"'), html.indexOf('id="karaktarer"')).matchAll(/<h2 class="del"[^>]*>(.*?)<\/h2>|<table[\s\S]*?<\/table>/g)].flatMap((m) => {
  if (m[1]) { malRubrik = m[1]; return []; }
  return { yrke: malRubrik?.match(/Engineering|Tailoring|Enchanting|Blacksmithing|Alchemy/)?.[0], th: [...m[0].matchAll(/<th>(.*?)<\/th>/g)].map((x) => x[1]), rader: [...m[0].matchAll(/<tr>(<td.*?)<\/tr>/g)].map((x) => [...x[1].matchAll(/<td[^>]*>(.*?)<\/td>/g)].map((c) => ren(c[1]))) };
});
const receptTabeller = malTabeller.filter((x) => x.th[2] === "Material per styck"), inkopTabeller = malTabeller.filter((x) => x.th[0] === "Material");
assert.deepEqual([receptTabeller.map((x) => x.yrke), inkopTabeller.map((x) => x.yrke)], [["Engineering", "Engineering", "Tailoring", "Enchanting", "Blacksmithing", "Alchemy"], ["Tailoring", "Blacksmithing", "Alchemy"]], "yrkestabellerna i Mål har bytt form");
for (const { rader } of receptTabeller) for (const r of rader) assert.ok(r[2] === "Som ovan" || materialI(r[2]).length, `inget material i ${r[2]}`);
const mageStav = { vem: "mage", id: 873, namn: "Staff of Jordan", plats: "Vapen", krav: 35, kalla: "BoE" };
const idx = foremalsindex({ recept: RECEPT, boe: BOE, ...planrader(PLAN), material: materialrader(receptTabeller), inkop: inkopTabeller.flatMap(({ yrke, rader }) => rader.map(([namn, antal]) => ({ namn, antal, yrke }))), namnda: PLAN.flatMap((f) => f.rader).filter((r) => r.id).map((r) => ({ namn: r.namn ?? r.vad, id: r.id, lank: { href: "#handel" } })), gear: [mageStav,
  { vem: "mage", id: 1, namn: "Robe", plats: "Bröst", krav: 17, kalla: "Boss" }, { vem: "warrior", id: 1, namn: "Robe", plats: "Bröst", krav: 40, kalla: "Quest" }, { vem: "mage", id: 1, namn: "Robe", plats: "Deadmines, nivå 17 till 26", kalla: "tyg" },
  { vem: "rogue", id: 2, namn: "Kniv", plats: "Deadmines, nivå 17 till 26", hi: 26, kalla: "dolk, Sneed" }, { vem: "rogue", id: 2, namn: "Kniv", plats: "Gnomeregan, nivå 29 till 38", hi: 38, kalla: "dolk, Sneed" },
  { vem: "warrior", id: 3, namn: "Yxa", plats: "Tvåhand", krav: 18, kalla: "Quest" }, { vem: "warrior", id: 4, namn: "Klubba", plats: "Tvåhand", krav: 9, kalla: "Quest" }] });
const domPa = (p, niva, idag = "2026-12-30") => dom(p, niva, { pris, golv, passerad, kopSlut, idag, ahDag: AHDAG });
const fyndkort = (namn, niva = {}, idag) => { const [p] = sokForemal(idx, namn).traffar; assert.equal(p?.namn, namn); const d = domPa(p, niva, idag); return [d.rubrik, ...d.skal.map(([t]) => t)]; };
assert.equal(new Set(idx.map((p) => p.nyckel)).size, idx.length, "samma föremål i två poster");
for (const p of idx) assert.ok(/^[A-Z][^åäö]*$/.test(p.namn) && p.namn.length < 45 && !/ och$/.test(p.namn), `${p.namn}: en mening eller en avhuggen cell blev ett namn`);
assert.ok(html.includes(`<th>AH ${AHDAG.match(/^\d+ .../)[0]}</th>`), "AHDAG och kolumnen i Dyra föremål har olika datum");
// a: dyra föremål.
for (const b of BOE) assert.ok([`Sälj inte under ${pris(golv(b))}. Aldrig till vendor.`, `Behåll åt Mage, eller sälj för minst ${pris(golv(b))}. Aldrig till vendor.`].includes(domPa(idx.find((x) => x.id === b.id), {}).rubrik), b.vad);
assert.deepEqual(fyndkort("Staff of Jordan"), ["Behåll åt Mage, eller sälj för minst 117 g. Aldrig till vendor.", "Mage: vapen, nivå 35. BoE", "AH 2 januari: 234 g"]);
assert.deepEqual(fyndkort("Staff of Jordan", { mage: 60 }).slice(0, 2), ["Sälj inte under 117 g. Aldrig till vendor.", "Mage är nivå 60, det här är för nivå 35"]);
assert.ok(fyndkort("Plans: Lionheart Helm").some((t) => /Färre än tre låg ute/.test(t)));
assert.equal(fyndkort("Plans: Sulfuron Hammer")[2], "Låg inte ute på AH 2 januari");
// b: utrustning. Tio nivåer över kravet räknas än, elva inte. Utan krav (Rogue) räknas från den högsta dungeonens övre nivå.
assert.deepEqual(fyndkort("Robe"), ["Behåll åt Mage och Warrior", "Mage: bröst, nivå 17. Boss", "Warrior: bröst, nivå 40. Quest"], "dungeonraden behövs inte när listan har föremålet");
assert.equal(fyndkort("Robe", { mage: 27 })[0], "Behåll åt Mage och Warrior");
assert.deepEqual(fyndkort("Robe", { mage: 28, warrior: 20 }).slice(0, 2), ["Behåll åt Warrior", "Mage är nivå 28, det här är för nivå 17"]);
assert.equal(fyndkort("Robe", { mage: 60, warrior: 60 })[0], "Ingen av er behöver den längre. Sälj den om den går att sälja.");
assert.deepEqual(fyndkort("Kniv", { rogue: 49 }), ["Ingen av er behöver den längre. Sälj den om den går att sälja.", "Rogue är nivå 49, det här är från Deadmines, nivå 17 till 26 och Gnomeregan, nivå 29 till 38"]);
assert.deepEqual([fyndkort("Yxa")[1], fyndkort("Klubba")[1]], ["Warrior: tvåhand, nivå 18. Quest. Bara om du byter spec: Protection bär sköld från nivå 14", "Warrior: tvåhand, nivå 9. Quest"], "samma råd som Här är du nu");
assert.deepEqual(fyndkort("Kniv", { rogue: 48 }), ["Behåll åt Rogue", "Rogue: dolk, Sneed. Deadmines, nivå 17 till 26 och Gnomeregan, nivå 29 till 38"]);
// c: material. Tyget i bultarna räknas med.
assert.deepEqual(fyndkort("Silk Cloth"), ["Material till Tailoring", "Tailoring 100 till 115, 120 till 190. Samla 1\u00a0048", "Har ni passerat det: sälj"]);
assert.deepEqual(fyndkort("Linen Cloth").slice(0, 3), ["Material till Engineering och Tailoring", "Engineering 51 till 60, 65 till 75, 85 till 95", "Tailoring 1 till 100. Samla 532"]);
assert.deepEqual(fyndkort("Khadgar's Whisker").slice(0, 2), ["Material till Alchemy", "Alchemy 243 till 250. Inköpslistan: 21 st"]);
assert.deepEqual([fyndkort("Arcane Crystal")[0], fyndkort("Arcane Crystal").at(-1)], ["Material till Alchemy", `Annars: sälj på AH, riktpris ${pris(rikt("Arcane Crystal").salj)}. Köp inte fler. Köpperioden slutade 3 dec`]);
// d: varor med riktpris, före och efter periodens slut.
assert.deepEqual(fyndkort("Pristine Leather"), ["Sälj på AH, riktpris 2 s 80 k", "Köp inte fler. Köpperioden slutade 26 nov"]);
assert.deepEqual(fyndkort("Heart of Fire", {}, "2026-12-05"), [`Sälj på AH, riktpris ${pris(rikt("Heart of Fire").salj)}`, "Köp inte fler. Köpperioden slutade 1 dec"]);
for (const [vara, sista] of [["Heart of Fire", "16 dec"], ["Elemental Fire", "16 dec"], ["Dreamfoil", "16 dec"], ["Waylaid Crate", "26 nov"]]) assert.deepEqual(fyndkort(vara), ["Säljperioden är slut", `Perioden slutade ${sista}. Kolla AH innan du säljer det du har kvar`]);
// e: det du tillverkar. f: vem som kan lära sig receptet.
assert.ok(fyndkort("Bronze Tube").includes("Engineering 105: kostar 5 s 18 k, säljs för 5 s 93 k"));
assert.deepEqual(fyndkort("Plans: Arcanite Reaper").slice(0, 2), ["Sälj inte under 1 g 50 s. Aldrig till vendor.", "Warrior kan lära sig den på Blacksmithing 300"]);
for (const b of BOE.filter((x) => x.typ === "Recept")) assert.match(fyndkort(b.vad)[1], b.krav.startsWith("Alchemy") ? /^Kräver Alchemy/ : /^(Mage|Warlock|Warrior|Hunter) kan lära sig den på/, b.vad);
// Det som bara samlas eller bara nämns på sidan har också ett kort. g: resten har inget.
assert.deepEqual([fyndkort("Tin Ore")[0], fyndkort("Copper Ore")[0]], ["Behåll till eget bruk", "Sälj på AH: över 2 gånger vendor"]);
const bara = foremalsindex({ recept: [], boe: [], gear: [mageStav], handel: [], samla: [], material: [], inkop: [], namnda: [{ namn: "Staff", id: 873, lank: { href: "#a" } }, ...["#a", "#a", "#b"].map((href) => ({ namn: "Drakefire Amulet", id: 9, lank: { href } }))] });
assert.deepEqual([bara.length, bara[0].namnda.length, bara[1].namnda.map((r) => r.lank.href).join(), domPa(bara[1], {}).rubrik], [2, 0, "#a,#b", "Läs raden om den innan du säljer"]);
assert.equal(sokForemal(idx, "Hogwash Blade").antal, 0);
assert.ok(sokForemal(idx, "Plans").antal > 5 && sokForemal(idx, "Plans").traffar.length === 5);
assert.deepEqual(sokForemal(idx, "jordan").traffar.map((p) => p.namn), ["Staff of Jordan"]);
// Fisken i Mål har inget kort, men rutan får inte säga att den saknas.
const namnprov = ["Raw Nightfin Snapper, Raw Whitescale Salmon", "2 % Golden Pearl (1 g 15 s)", "Big-mouth Clam"].map((x) => ({ nyckel: sokNyckel(x) }));
assert.deepEqual(["raw nightfin", "Golden Pearl", "big mouth clam", "fin snapper", "raw", "", "Hogwash Blade"].map((x) => namnsI(namnprov, x).map((r) => namnprov.indexOf(r)).join()), ["0", "1", "2", "", "", "", ""], "ordens början, minst fyra tecken");
assert.ok(app.includes('valj("hittat", ') && app.includes('valt("hittat", "")'), "sökningen överlever omladdning och Bakåt");
// Det skrivna går aldrig in i HTML, bara kodat i länken till wow.gg.
assert.deepEqual(app.slice(app.indexOf("const ritaHittat"), app.indexOf('$("#hittat").addEventListener')).match(/\$\{[^}]*\btext\b[^}]*\}/g), ["${encodeURIComponent(text)}"]);

// Hos tränaren. Varje rad: giltig nivå och id, ett pris, inga Horde-portaler, och Wowhead-namn utan rank i.
assert.deepEqual(Object.keys(TRANING), VEM);
for (const [vem, rader] of Object.entries(TRANING)) {
  assert.equal(new Set(rader.map((r) => r.id)).size, rader.length, `${vem}: samma id två gånger`);
  for (const r of rader) {
    assert.ok(arNiva(r.niva) && (r.niva === 1 || (r.niva >= 4 && r.niva % 2 === 0)), `${vem} ${r.namn}: nivå ${r.niva}`);
    assert.ok(Number.isInteger(r.id) && r.id > 0 && Number.isInteger(r.koppar) && r.koppar > 0 && Number.isInteger(r.rank), `${vem} ${r.namn}: id, pris eller rank`);
    assert.ok(!/Orgrimmar|Undercity|Thunder Bluff/.test(r.namn), `${r.namn} är Hordes`);
    // Tränaren kräver ranken före: det går inte att köpa en rank och hoppa över en lägre.
    if (r.kop && !r.talang) for (const lagre of rader.filter((x) => x.namn === r.namn && x.niva < r.niva)) assert.ok(lagre.kop, `${vem} ${r.namn} ${lagre.niva} krävs för ${r.niva}`);
  }
}
const kostar = (vem, a, b, f = () => true) => TRANING[vem].filter((r) => r.niva >= a && r.niva <= b && f(r)).reduce((x, r) => x + r.koppar, 0);
const vard = (r) => r.kop && !r.talang, utanTalang = (r) => !r.talang;
// Behövs och allt, till 40 och till 60, i koppar.
for (const [vem, ...summor] of [["mage", 298910, 477110, 934910, 1680110], ["warlock", 256210, 405610, 951210, 1640610], ["rogue", 239610, 504110, 811610, 1982110], ["warrior", 358310, 500410, 1091310, 1682410], ["hunter", 261700, 478610, 937700, 1750610]])
  assert.deepEqual([kostar(vem, 1, 40, vard), kostar(vem, 1, 40, utanTalang), kostar(vem, 1, 60, vard), kostar(vem, 1, 60, utanTalang)], summor, vem);
// "Total known upgrade cost" avskriven från Methods sida, en nivå per klass, med talangranker.
for (const [vem, niva, summa] of [["mage", 42, 112000], ["warlock", 30, 49000], ["rogue", 30, 45000], ["warrior", 32, 65000], ["hunter", 36, 78000]]) assert.equal(kostar(vem, niva, niva), summa, `${vem} nivå ${niva}`);
// Undantagen: sidan säger åt er att använda dem.
for (const [vem, namn, skal] of ANDA) { const r = TRANING[vem].filter((x) => x.namn === namn); assert.ok(skal && r.length && r.every((x) => x.kop && x.kravsFor === null), namn); }
for (const [vem, namn, niva] of [["mage", "Flamestrike", 16], ["warrior", "Plate Mail", 40], ["hunter", "Mail", 40], ["warrior", "Revenge", 14]]) assert.ok(TRANING[vem].some((r) => r.namn === namn && r.niva === niva && r.kop), `${namn} ${niva}: sidan säger åt er att använda den`);
assert.equal(TRANING.rogue.find((r) => r.namn === "Kick" && r.niva === 26).kravsFor, 58);
// Logiken.
const hosT = (vem, n, t) => { const x = traning(TRANING[vem], n, t); return [traningsrad(x, n, pris), x.talang.length, x.nasta && [x.nasta.niva, x.nasta.antal, x.nasta.summa], x.till40 && [x.till40.behov, x.till40.allt]]; };
assert.deepEqual(hosT("mage", 42), ["Köp 3 för 4 g 20 s. Hoppa över 3 och spara 4 g 20 s.", 2, [44, 2, 30000], null]);
assert.deepEqual(hosT("mage", 43), hosT("mage", 42), "på 43 gäller 42");
assert.deepEqual(hosT("mage", 42, 42), ["Inget nytt att köpa på nivå 42.", 0, [44, 2, 30000], null]);
assert.deepEqual(hosT("mage", 46, 42), hosT("mage", 47, 42), "bara 44 och 46 är nya");
assert.deepEqual(traning(TRANING.mage, 46, 42).kop.map((r) => r.niva), [44, 44, 46, 46]);
assert.deepEqual(hosT("mage", 30, 42), ["Inget nytt att köpa på nivå 30.", 0, [44, 2, 30000], null], "sänkt nivå ger inga negativa summor");
assert.deepEqual(hosT("mage", 1), ["Köp 1 för 10 k.", 0, [4, 2, 200], [298910, 477110]]);
assert.equal(traning(TRANING.mage, 60, 58).nasta, null);
assert.deepEqual(traning(TRANING.rogue, 28, 28).till40, { behov: kostar("rogue", 29, 40, vard), allt: kostar("rogue", 29, 40, utanTalang) });
assert.equal(traning(TRANING.rogue, 39, 39).till40.behov, kostar("rogue", 40, 40, vard));
assert.equal(traning(TRANING.rogue, 40, 38).till40, null);
const [a1, a2] = [[2, true, false], [2, false, true]].map(([niva, kop, talang]) => ({ niva, kop, talang, koppar: 5 }));
assert.deepEqual([[a1], [{ ...a1, kop: false }], [a2]].map((r) => traningsrad(traning(r, 2), 2, pris)), ["Köp 1 för 5 k.", "Köp inget. Hoppa över 1 och spara 5 k.", "Inget nytt att köpa på nivå 2."]);
for (const vem of VEM) for (let n = 1; n <= 60; n++) { const x = traning(TRANING[vem], n); assert.ok(x.kop.length + x.hoppa.length && x.kop.concat(x.hoppa).every((r) => r.niva === x.senaste && !r.talang), `${vem} nivå ${n}`); }
// Dubbeltryck på Jag har tränat får inte träffa Ångra, och första besöket säger hur tidigare nivåer kommer med.
assert.ok(app.includes("e.detail && e.timeStamp - senastTryck < 500") && app.includes("Var du senast där på en lägre nivå?"));
// Budgeten i Köp och sälj och Mål är samma summor för Magen, avrundade till hela guld.
const guld = (a, b) => Math.round(kostar("mage", a, b, vard) / 1e4);
for (const [fran, ...tal] of [[1, `runt ${guld(1, 19)} g`], [20, `runt ${guld(20, 28)} g`], [30, `Ha ${100 + guld(40, 40)} g`, `${guld(40, 40)} g klassträning`, `30 till 38 kostar runt ${guld(30, 38)} g`], [40, `runt ${guld(41, 48)} g`], [50, `runt ${guld(50, 60)} g`, `varav ${guld(60, 60)} g`]]) for (const x of tal) assert.ok(PLAN.find((f) => f.fran === fran).budget.includes(x), `nivå ${fran}: ${x}`);
assert.ok(html.includes(`Ha ${100 + guld(40, 40)} g på nivå 40`) && PHASES.some((f) => f.tim === `Ha ${100 + guld(40, 40)} g på nivå 40`));
// tranat valideras som niva. Sparat före ändringen saknar fälten.
for (const [sparat, kvar] of [[undefined, {}], ["mage", {}], [{ mage: 42, rogue: 61, hunter: "20", warrior: 1.5, paladin: 9 }, { mage: 42 }]]) { lager = { [JAG]: JSON.stringify({ vem: "mage", niva: { mage: 42 }, tranat: sparat, tranatFore: sparat }) }; assert.deepEqual(lasJag(), { vem: "mage", niva: { mage: 42 }, med: {}, kvall: {}, tranat: kvar, tranatFore: kvar }, JSON.stringify(sparat)); }
console.log("ok");
