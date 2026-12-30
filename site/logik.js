// Ren logik för bockarna, valen, "Här är du nu" och dungeonfärgen, utan DOM, så att site/test.mjs kan importera den. Inga importer: ?v= sätts bara i index.html och app.js.
export const KEY = "wow-forever-bockar";
// Läses om före varje sparning: två flikar skrev annars över varandras bockar.
// osparat: bockar som lagringen inte tog emot (full eller avstängd). De ligger kvar i minnet och följer med nästa sparning.
let osparat = {};
const lagrat = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && typeof v === "object" && !Array.isArray(v)) return v; } catch {} return {}; };
export const load = () => ({ ...lagrat(), ...osparat });
const skriv = (bockar) => { try { localStorage.setItem(KEY, JSON.stringify(bockar)); osparat = {}; } catch {} return bockar; };
export const save = (id, on) => { osparat[id] = on; return skriv(load()); };
export const alltSparat = () => !Object.keys(osparat).length;
// Bockarna hade nyckel efter plats i listan (p1-2, plang0-1, plan7-2): en ny rad flyttade sparade bockar till fel rad.
// Nu nyckel efter text (bockId). flytt minns gammal nyckel till ny så att sparade bockar följer med en gång.
// ponytail: samma text två gånger får -2, -3 i ordning, så bara identiska rader kan byta bock med varandra.
const anvanda = new Set(), flytt = {};
export const nyId = (gammal, bas) => {
  let id = bas, n = 1;
  while (anvanda.has(id)) id = `${bas}-${++n}`;
  anvanda.add(id);
  flytt[gammal] = id;
  return id;
};
const GAMMAL = /^(p|plang?)\d+-\d+$/;
// Körs när alla rader har fått sin nyckel. En ny bock går före den gamla.
export const flyttaGamla = (bockar) => {
  if (!Object.keys(bockar).some((k) => GAMMAL.test(k))) return bockar;
  const ny = {};
  for (const [k, v] of Object.entries(bockar)) if (!GAMMAL.test(k)) ny[k] = v; else if (flytt[k]) ny[flytt[k]] ??= v;
  return skriv(ny);
};
// Val i sidan (rutt, klass, mål, nivå) gäller fliken ut: omladdning och Bakåt från Wowhead tappade dem, eller visade ett val och ett annat innehåll.
export const valt = (namn, standard, giltiga) => {
  let v = null;
  try { v = sessionStorage.getItem(`wow-forever-${namn}`); } catch {}
  return v === null || (giltiga && !giltiga.includes(v)) ? standard : v;
};
export const valj = (namn, v) => { try { sessionStorage.setItem(`wow-forever-${namn}`, v); } catch {} };
// Dungeonmarkörens färg efter lägsta nivå, en färg per tio nivåer från 10.
export const farg = (lo) => ["#7ee07e", "#d8e26a", "#ffcf6b", "#ff9f5a", "#ff6b6b"][Math.min(4, Math.max(0, Math.floor((lo - 10) / 10)))];

// "Här är du nu": karaktär och nivå, en nivå per karaktär. Ligger kvar mellan dagarna, till skillnad från valen ovan.
export const JAG = "wow-forever-jag";
export const VEM = ["mage", "warlock", "rogue", "warrior", "hunter"];
export const arNiva = (n) => Number.isInteger(n) && n >= 1 && n <= 60;
// Den som spelar med mig, en per karaktär. Patriks fyra spelas av samma person, så ett par har alltid exakt en Hunter.
export const kanIhop = (vem, med) => VEM.includes(vem) && VEM.includes(med) && (vem === "hunter") !== (med === "hunter");
const nivaer = (v) => Object.fromEntries(VEM.filter((x) => arNiva(v?.[x])).map((x) => [x, v[x]]));
// Trasig eller okänd data betyder "inte valt". Saknas med spelar man ensam. tranat: nivån vid senaste besöket hos tränaren, tranatFore: den före, för Ångra.
export const lasJag = () => {
  let v = null;
  try { v = JSON.parse(localStorage.getItem(JAG)); } catch {}
  return { vem: VEM.includes(v?.vem) ? v.vem : null, niva: nivaer(v?.niva), med: Object.fromEntries(VEM.filter((x) => kanIhop(x, v?.med?.[x])).map((x) => [x, v.med[x]])),
    kvall: Object.fromEntries(VEM.filter((x) => typeof v?.kvall?.[x] === "string").map((x) => [x, v.kvall[x]])),
    tranat: nivaer(v?.tranat), tranatFore: nivaer(v?.tranatFore) };
};
// false när lagringen inte tar emot: valet gäller då bara det här besöket.
export const sparaJag = (jag) => { try { localStorage.setItem(JAG, JSON.stringify(jag)); return true; } catch { return false; } };
// Rader som gäller på nivån. till räknas inte in, och rader utan fran (före släppet, Alltid) hör inte till någon nivå.
export const pa = (rader, n) => rader.filter((r) => r.fran <= n && n < (r.till ?? Infinity));
export const dungeonsPa = (karta, n) => karta.filter((d) => d.alliance > 0 && d.lo <= n && n <= d.hi).sort((a, b) => b.alliance - a.alliance || a.lo - b.lo);
export const forstaDungeon = (karta) => karta.filter((d) => d.alliance > 0).sort((a, b) => a.lo - b.lo)[0];
// Spela ihop: dungeons som passar båda nivåerna, och annars den som öppnas först för den lägre medan den högre fortfarande passar.
export const ihopDungeons = (karta, a, b) => dungeonsPa(karta, a).filter((d) => d.lo <= b && b <= d.hi);
export const nastaIhop = (karta, a, b) => karta.filter((d) => d.alliance > 0 && d.lo > Math.min(a, b) && d.hi >= Math.max(a, b)).sort((x, y) => x.lo - y.lo || y.alliance - x.alliance)[0];
// Fiender under den här nivån ger ingen kill-XP i en dungeon: mer än 12 nivåer under den högsta (Blizzard, Kaivax, 15 november 2026, https://us.forums.blizzard.com/en/wow/t/player-level-dungeon-xp-adjustment-november-14/2416343).
// null när nivåerna ligger nära varandra, eller när den högsta är för låg för att någon dungeon ska beröras.
export const xpGrans = (karta, a, b) => { const g = Math.max(a, b) - 12; return Math.abs(a - b) >= 5 && g >= forstaDungeon(karta).lo ? g : null; };
// Råden för paret. fran och till gäller den andra klassen, franHunter Huntern. till räknas inte in.
export const ihopTips = (tips, vem, niva, hunter) => tips.filter((t) => (!t.par || t.par.includes(vem)) && niva >= (t.fran ?? 1) && niva < (t.till ?? Infinity) && hunter >= (t.franHunter ?? 1));
// Länken till föremålet i en dropprad, och föremålen som står i bådas rader. En questbelöning får båda, så den är inget att bråka om.
export const LANK = /<a [^>]*item=(\d+)"[^>]*>.*?<\/a>/;
export const delade = (x, y) => { const id = (t) => t.match(LANK)?.[1]; return x.filter((t) => id(t) && !/quest/i.test(t.replace(LANK, "")) && y.some((u) => id(u) === id(t))).map((t) => t.match(LANK)[0]); };
// Kvällens dungeon: den sparade om den fortfarande passar, annars den första.
export const kvallsval = (dungeons, sparad) => dungeons.find((d) => d.namn === sparad) ?? dungeons[0];
// Questerna för klassen: ute grupperade efter var de hämtas, flest först, och de som startar inne. senare: ute, men kräver högre nivå.
export const kvallsquests = (rader, givare, vem, n) => {
  const mina = rader.filter((q) => !q.vem || q.vem === vem), ute = mina.filter((q) => !q.inne), nu = (q) => n >= (q.niva ?? 1);
  const ort = (q) => q.ort ?? givare[q.hos].zonNamn, hamtas = ute.filter(nu);
  return {
    grupper: [...new Set(hamtas.map(ort))].map((o) => [o, hamtas.filter((q) => ort(q) === o)]).sort((a, b) => b[1].length - a[1].length),
    inne: mina.filter((q) => q.inne && nu(q)),
    senare: ute.filter((q) => !nu(q)),
  };
};
// En bock per karaktär: Mage och Rogue hämtar samma quest var för sig. Samma quest på flera flyglar är en bock.
export const kvallsbock = (vem, id) => `dq-${vem}-${id}`;
export const kvallsstatus = (klara, alla, zon) => !alla ? `Inget att hämta innan. Ingång: ${zon}.` : klara === alla ? `Allt hämtat. Ingång: ${zon}.` : `${klara} av ${alla} quests hämtade.`;
// Här levlar du: zoner där alla nivåerna ryms. Ordningen är vår egen: avbockade sist, sedan startzonerna (på 10 kan en annan ras börja där), sedan de där ingen är på zonens första eller två sista nivåer, sedan flest quests (okänt antal sist).
export const zonerPa = (zoner, nivaer, klara = []) => {
  const klar = (z) => klara.includes(z.id), kant = (z) => !nivaer.every((n) => n > z.lo && n <= z.hi - 2);
  return zoner.filter((z) => nivaer.every((n) => z.lo <= n && n <= z.hi))
    .sort((a, b) => klar(a) - klar(b) || !!a.start - !!b.start || kant(a) - kant(b) || (b.quests ?? -1) - (a.quests ?? -1) || a.lo - b.lo || a.namn.localeCompare(b.namn, "sv"));
};
// Nästa zon som öppnas efter nivå n. hog: den andres nivå, som zonen också måste räcka till för.
export const nastaZon = (zoner, n, hog = n) => zoner.filter((z) => z.lo > n && z.hi >= hog).sort((a, b) => a.lo - b.lo || (b.quests ?? -1) - (a.quests ?? -1))[0] ?? null;
// Dungeon-quests som går att hämta i zonen nu. En quest på flera flyglar är en rad, med hela komplexets namn.
export const zonquests = (zonId, dungeons, questlistor, givare, vem, n) => {
  const rader = new Map();
  for (const d of dungeons.filter((x) => x.namn in questlistor)) for (const q of kvallsquests(questlistor[d.namn], givare, vem, n).grupper.flatMap(([, r]) => r)) {
    if (givare[q.hos]?.zon === zonId) rader.set(q.id, { ...q, till: rader.has(q.id) ? d.delas ?? d.namn : d.namn });
  }
  return [...rader.values()];
};
// En bock per karaktär, som questerna.
export const zonbock = (vem, id) => `zon-${vem}-${id}`;
// Hos tränaren: det som är nytt sedan senaste besöket (tranad). Utan sparat besök bara den senaste träningsnivån, annars står allt sedan nivå 1 där.
// Talangrankerna ligger utanför summorna: de går bara att köpa med talangen.
export const traning = (rader, n, tranad) => {
  const senaste = Math.max(...rader.map((r) => r.niva).filter((x) => x <= n)), fran = tranad ?? senaste - 1;
  const mellan = (a, b) => rader.filter((r) => r.niva > a && r.niva <= b), utan = (r) => !r.talang, vard = (r) => r.kop && !r.talang;
  const summa = (x) => x.reduce((a, r) => a + r.koppar, 0), nya = mellan(fran, n), kop = nya.filter(vard), hoppa = nya.filter((r) => !r.kop && !r.talang);
  const kommande = mellan(Math.max(n, fran), 60).filter(vard), nasta = kommande.filter((r) => r.niva === kommande[0].niva);
  return {
    senaste, kop, hoppa, talang: nya.filter((r) => r.talang), kopSumma: summa(kop), hoppaSumma: summa(hoppa),
    nasta: nasta.length ? { niva: nasta[0].niva, antal: nasta.length, summa: summa(nasta) } : null,
    till40: n < 40 && fran < 40 ? { behov: summa(mellan(fran, 40).filter(vard)), allt: summa(mellan(fran, 40).filter(utan)) } : null,
  };
};
export const traningsrad = ({ kop, hoppa, kopSumma, hoppaSumma }, n, pris) => !kop.length && !hoppa.length ? `Inget nytt att köpa på nivå ${n}.`
  : [kop.length ? `Köp ${kop.length} för ${pris(kopSumma)}.` : "Köp inget.", hoppa.length && `Hoppa över ${hoppa.length} och spara ${pris(hoppaSumma)}.`].filter(Boolean).join(" ");
// Högsta kravet per plats som går att bära, bara det från de senaste tio nivåerna, nyast först.
export const gearNu = (gear, n) => {
  const nyast = gear.filter((r) => r.krav <= n && r.krav >= n - 10).sort((a, b) => b.krav - a.krav);
  return nyast.filter((r, i) => nyast.findIndex((x) => x.plats === r.plats) === i).slice(0, 5);
};
export const gearSnart = (gear, n) => gear.filter((r) => r.krav > n && r.krav <= n + 3).sort((a, b) => a.krav - b.krav).slice(0, 3);
// Avståndsvapnet på nivån och nästa, hur långt bort det än är. undefined när det inte finns något. gearNu räcker inte: den tappar vapnet efter tio nivåer.
// Räknas från dungeonens lägsta nivå (lo) när den är högre än kravet: på 56 går Stratholme (58 till 60) inte att köra. Kommer två på samma nivå gäller det bästa, som har högst krav.
export const vapen = (gear, n) => {
  const fran = (r) => Math.max(r.krav, r.lo ?? 0);
  const rad = gear.filter((r) => r.plats === "Avstånd").sort((a, b) => fran(b) - fran(a) || b.krav - a.krav);
  const nasta = Math.min(...rad.map(fran).filter((x) => x > n));
  return { nu: rad.find((r) => fran(r) <= n), nasta: rad.find((r) => fran(r) === nasta) };
};
// Föremålets krav, eller uppdragets när källan säger "(nivå 33)" och det är högre.
export const bareFran = (krav, kalla) => Math.max(krav, Number(kalla.match(/\(nivå (\d+)\)/)?.[1] ?? 0));
// Det som öppnats på nivån eller de fyra före. till räknas inte in.
export const oppnat = (steg, vem, n) => steg.filter((s) => s.niva <= n && n < (s.till ?? s.niva + 5) && (!s.vem || s.vem.includes(vem)));
// De tre närmaste nivåerna där något öppnas, med allt som öppnas på var och en: [[35, ["...", "..."]], ...].
export const nastaSteg = (steg, vem, n) => {
  const kvar = steg.filter((s) => s.niva > n && (!s.vem || s.vem.includes(vem)));
  return [...new Set(kvar.map((s) => s.niva))].sort((a, b) => a - b).slice(0, 3).map((niva) => [niva, kvar.filter((s) => s.niva === niva).map((s) => s.text)]);
};

// "Hittat något?" på Roadmap: ett index över allt sidan säger om ett föremål, och domen: vad ni gör med det.
export const stor = (vem) => vem[0].toUpperCase() + vem.slice(1);
const lista = (delar) => delar.length > 1 ? `${delar.slice(0, -1).join(", ")} och ${delar.at(-1)}` : delar[0];
// "Khadgar’s Whisker", "khadgars whisker" och "KHADGAR'S  WHISKER" är samma sak.
export const sokNyckel = (text) => text.normalize("NFD").replace(/[̀-ͯ'’‘`´]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
// Exakt namn först, sedan namn som börjar så, sedan de där varje skrivet ord börjar ett ord i namnet. Färre än två tecken söker inte.
export const sokForemal = (index, text) => {
  const sokt = sokNyckel(text);
  if (sokt.length < 2) return { traffar: [], antal: 0 };
  const rang = ({ nyckel }) => nyckel === sokt ? 0 : nyckel.startsWith(sokt) ? 1 : sokt.split(" ").every((ord) => ` ${nyckel}`.includes(` ${ord}`)) ? 2 : 3;
  const alla = index.map((post) => [rang(post), post]).filter(([r]) => r < 3).sort(([a, x], [b, y]) => a - b || x.namn.localeCompare(y.namn, "sv"));
  return { traffar: alla.slice(0, 5).map(([, post]) => post), antal: alla.length };
};
// Texter på sidan där det skrivna står, när inget kort finns: fisken, kistorna och pärlorna står bara i löptext och tabeller. Kortare än fyra tecken träffar för mycket.
export const namnsI = (texter, text) => {
  const sokt = sokNyckel(text);
  return sokt.length < 4 ? [] : texter.filter(({ nyckel }) => ` ${nyckel}`.includes(` ${sokt}`));
};
// Materialen i en cell: "2 Bronze Bar, 1 Weak Flux", "1 Strange Dust, sedan 1 Copper Rod och 1 Mote of Magic", "Brown Linen Robe från Tailoring".
export const materialI = (cell) => cell.split(/[,()]|\boch\b|\bsedan\b/).map((del) => del.trim().match(/^\d+ ([A-Z][\w'’ -]*)$|^([A-Z][\w'’ -]*) från /)).filter(Boolean).map((m) => m[1] ?? m[2]);
// Tyget går åt också där tabellen bara nämner bulten: utan det såg Silk Cloth ut att vara klart på 115, fast bultarna behövs till 190.
const TYG = { "Bolt of Linen Cloth": "Linen Cloth", "Bolt of Woolen Cloth": "Wool Cloth", "Bolt of Silk Cloth": "Silk Cloth", "Bolt of Mageweave": "Mageweave Cloth", "Bolt of Runecloth": "Runecloth" };
// Yrkestabellerna i Mål som en rad per material och steg. rader: [skill, recept, material]. "Som ovan" är samma recept längre upp.
export const materialrader = (tabeller) => tabeller.flatMap(({ yrke, lank, rader }) => rader.flatMap(([steg, recept, cell]) => {
  const mat = materialI(cell === "Som ovan" ? rader.find((r) => r[1] === recept)[2] : cell);
  return [...mat, ...mat.map((m) => TYG[m]).filter(Boolean)].map((namn) => ({ namn, yrke, steg, lank }));
}));
// PLAN: varor med riktpris, och det som ska samlas. Raden "Alltid" har inga varunamn.
export const planrader = (plan) => {
  const rader = plan.flatMap((f, i) => f.rader.map((r) => ({ ...r, fas: f.fas, lank: { href: `#handel-plan-${i}`, text: `Köp och sälj, ${f.fas.toLowerCase()}` } })));
  return {
    handel: rader.filter((r) => (r.typ === "Spara" || r.typ === "Sälj") && r.id && r.salj),
    samla: rader.filter((r) => r.typ === "Samla" && r.fas !== "Alltid").flatMap((r) => {
      const [, varor, till] = r.vad.match(/^(.+?)(?:,.*| till (.+))?$/);
      return varor.split(" och ").map((namn) => ({ namn, id: r.id, antal: r.antal, saljText: r.saljText, lank: r.lank, yrke: till && (till === "bank-alten" ? "Tailoring" : till.split(" ")[0]) }));
    }),
  };
};
// Allt om samma föremål i en post. Namnet kommer från den första källan, så meningarna i PLAN blir aldrig en rubrik. Materialen saknar id och slås ihop på namnet.
export const foremalsindex = ({ recept, boe, gear, handel, samla, material, inkop, namnda }) => {
  const poster = [], perId = new Map(), perNamn = new Map();
  const post = (namn, id) => {
    const nyckel = sokNyckel(namn);
    let p = perId.get(id) ?? perNamn.get(nyckel);
    if (!p) poster.push(p = { namn, nyckel, gear: [], material: [], samla: [], namnda: [] });
    if (id) perId.set(p.id ??= id, p);
    if (!perNamn.has(nyckel)) perNamn.set(nyckel, p);
    return p;
  };
  for (const r of recept) post(r.vad, r.id).recept = r;
  for (const b of boe) post(b.vad, b.id).boe = b;
  // Rader utan krav är droppar ur dungeontabellen. De behövs bara när karaktärens egen lista saknar föremålet, och samma föremål i flera dungeons är en rad.
  for (const r of gear) {
    const p = post(r.namn, r.id), samma = p.gear.find((x) => x.vem === r.vem);
    if (r.krav === undefined && samma) { if (samma.krav === undefined) { samma.plats += ` och ${r.plats}`; samma.hi = Math.max(samma.hi, r.hi); } } else p.gear.push({ ...r });
  }
  for (const r of handel) post(r.vad, r.id).handel ??= r;
  const mat = (namn, id, yrke, lank) => {
    const p = post(namn, id);
    let m = p.material.find((x) => x.yrke === yrke);
    if (!m) p.material.push(m = { yrke, lank, steg: [] });
    return m;
  };
  for (const r of material) mat(r.namn, undefined, r.yrke, r.lank).steg.push(r.steg);
  for (const r of inkop) mat(r.namn, undefined, r.yrke, r.lank).antal = `Inköpslistan: ${r.antal} st.`;
  // Antalet i PLAN går före inköpslistan: det räknar med tyget i bultarna.
  for (const r of samla) if (r.yrke) mat(r.namn, r.id, r.yrke, r.lank).antal = `Samla ${String(r.antal).replace(" ", "\u00a0")}.`; else post(r.namn, r.id).samla.push(r);
  for (const r of namnda) { const p = perId.get(r.id); if (!p || (p.namnda.length && !p.namnda.some((x) => x.lank.href === r.lank.href))) post(r.namn, r.id).namnda.push(r); }
  return poster;
};
// Stegen i ordning och hopslagna: "120 till 134", "134 till 135" och "135 till 147" blir "120 till 147".
export const skillspann = (steg) => {
  const tal = [], text = [];
  for (const x of new Set(steg)) { const m = x.match(/^(\d+)(?: till (\d+))?(?: \(alternativ\))?$/); if (m) tal.push([+m[1], +(m[2] ?? m[1])]); else text.push(x.toLowerCase()); }
  const spann = [];
  for (const [fran, till] of tal.sort((a, b) => a[0] - b[0])) if (spann.length && fran <= spann.at(-1)[1]) spann.at(-1)[1] = Math.max(spann.at(-1)[1], till); else spann.push([fran, till]);
  return [...text, ...spann.map(([a, b]) => a === b ? `${a}` : `${a} till ${b}`)].join(", ");
};
// Vem som har yrket (CONTEXT §Gruppen). Alchemy har ingen ägare än.
const YRKE = { Engineering: "Mage", Mining: "Mage", Tailoring: "Warlock", Enchanting: "Warlock", Blacksmithing: "Warrior", Leatherworking: "Hunter", Skinning: "Hunter", Herbalism: "Rogue" };
// Domen över ett föremål: rubriken är det första som gäller, skälen är allt som gäller, [text, lank]. niva: sparad nivå per karaktär. h: prisfunktionerna i plan.js och dagens datum.
export const dom = (post, niva, { pris, golv, passerad, kopSlut, idag, ahDag }) => {
  const { boe, gear, material, handel, recept, samla, namnda } = post, skal = [];
  // Samma gräns som gearNu: tio nivåer över kravet. Dungeontabellen saknar krav: där räknas från dungeonens övre nivå. Utan sparad nivå räknas föremålet som önskat.
  const urvuxet = (r) => niva[r.vem] > (r.krav ?? r.hi) + 10;
  const vill = [...new Set(gear.filter((r) => !urvuxet(r)).map((r) => stor(r.vem)))];
  const slut = handel && passerad(handel.vad, idag), rikt = handel && `älj på AH, riktpris ${pris(handel.salj)}`;
  const lagst = boe && pris(golv(boe));
  const rubrik = boe ? `${vill.length ? `Behåll åt ${lista(vill)}, eller sälj för minst ${lagst}` : `Sälj inte under ${lagst}`}. Aldrig till vendor.`
    : vill.length ? `Behåll åt ${lista(vill)}`
    : gear.length ? "Ingen av er behöver den längre. Sälj den om den går att sälja."
    : material.length ? `Material till ${lista(material.map((m) => m.yrke))}`
    : handel ? slut ? "Säljperioden är slut" : `S${rikt}`
    : samla.length ? samla.some((r) => r.saljText.startsWith("Eget")) ? "Behåll till eget bruk" : `Sälj på AH: ${samla[0].saljText.toLowerCase()}`
    : "Läs raden om den innan du säljer";
  for (const r of gear) skal.push([urvuxet(r) ? `${stor(r.vem)} är nivå ${niva[r.vem]}, det här är ${r.krav === undefined ? `från ${r.plats}` : `för nivå ${r.krav}`}` : `${stor(r.vem)}: ${r.krav === undefined ? `${r.kalla}. ${r.plats}` : `${r.plats.toLowerCase()}, nivå ${r.krav}. ${r.kalla}${r.plats === "Tvåhand" && r.krav >= 14 ? ". Bara om du byter spec: Protection bär sköld från nivå 14" : ""}`}`, r.lank]);
  if (boe) {
    const yrke = boe.typ === "Recept" && boe.krav.split(" ")[0];
    if (yrke) skal.push([YRKE[yrke] ? `${YRKE[yrke]} kan lära sig den på ${boe.krav}` : `Kräver ${boe.krav}`]);
    skal.push([boe.ah ? `AH ${ahDag}: ${pris(boe.ah)}${boe.fa ? ". Färre än tre låg ute, så priset är osäkert" : ""}` : `Låg inte ute på AH ${ahDag}`, boe.lank]);
  }
  for (const m of material) skal.push([[`${m.yrke} ${skillspann(m.steg)}`.trim(), m.antal].filter(Boolean).join(". ").replace(/\.$/, ""), m.lank]);
  if (material.length) skal.push(["Har ni passerat det: sälj"]);
  if (handel) {
    if (slut) skal.push([`${slut}. Kolla AH innan du säljer det du har kvar`, handel.lank]);
    else {
      const kop = kopSlut(handel.vad, idag);
      if (material.length || kop) skal.push([[material.length && `Annars: s${rikt}`, kop && `Köp inte fler. ${kop}`].filter(Boolean).join(". "), handel.lank]);
    }
  }
  if (recept) skal.push([`${recept.krav.split(",")[0]}: kostar ${pris(recept.kostnad)}, säljs för ${pris(recept.salj)}`, recept.lank]);
  for (const r of samla) skal.push([`Samla ${String(r.antal).toLowerCase()}`, r.lank]);
  for (const r of namnda) skal.push(["Står i", r.lank]);
  return { rubrik, skal };
};
