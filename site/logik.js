// Ren logik för bockarna och dungeonfärgen, utan DOM, så att site/test.mjs kan importera den. Inga importer: ?v= sätts bara i index.html och app.js.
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
