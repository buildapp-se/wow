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
// Trasig eller okänd data betyder "inte valt". Saknas med spelar man ensam.
export const lasJag = () => {
  let v = null;
  try { v = JSON.parse(localStorage.getItem(JAG)); } catch {}
  return { vem: VEM.includes(v?.vem) ? v.vem : null, niva: Object.fromEntries(VEM.filter((x) => arNiva(v?.niva?.[x])).map((x) => [x, v.niva[x]])), med: Object.fromEntries(VEM.filter((x) => kanIhop(x, v?.med?.[x])).map((x) => [x, v.med[x]])),
    kvall: Object.fromEntries(VEM.filter((x) => typeof v?.kvall?.[x] === "string").map((x) => [x, v.kvall[x]])) };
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
