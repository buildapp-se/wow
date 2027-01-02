import { PERKS, TREES, CLASSES, GOALS, CHALLENGES, REWARDS, buildFor, stegFor } from "./data.js?v=dev";
import { PHASES, PLAN, PLATSER, RUTTER, BOE, AHDAG, golv, GANTT, MILSTOLPAR, RECEPT, START, SLUT, passerad, kopSlut, dag, pct, datum, pris, wh, bockId, DUNGEONKARTA, TIPS, STEG, IHOP } from "./plan.js?v=dev";
import { initSortable, sortable } from "./sortable.js?v=dev";
import { GEAR } from "./mage.js?v=dev";
import { HUNTERGEAR } from "./hunter.js?v=dev";
import { GRINDDAG, GRINDSTEG, BEHALL, GRADER, DUNGEONPLAN, ENCHANTS, LISTA, perGuld, FORBRUKNING, perTimme, GRIND } from "./grind.js?v=dev";
import { GIVARE, DUNGEONQUESTS } from "./quests.js?v=dev";
import { TRANING, LAST } from "./traning.js?v=dev";
import { ZONER, FLYG, LASTZON } from "./zoner.js?v=dev";
import { KEY, load, save, alltSparat, nyId, flyttaGamla, valt, valj, farg, JAG, arNiva, lasJag, sparaJag, pa, dungeonsPa, forstaDungeon, gearNu, gearSnart, vapen, nastaSteg, oppnat, bareFran, kanIhop, ihopDungeons, nastaIhop, xpGrans, ihopTips, LANK, delade, kvallsval, kvallsquests, kvallsbock, kvallsstatus, zonerPa, nastaZon, zonquests, zonbock, stor, sokForemal, materialrader, planrader, foremalsindex, dom, sokNyckel, namnsI, traning, traningsrad } from "./logik.js?v=dev";

const $ = (s) => document.querySelector(s);

// ponytail: bockarna ligger bara i webbläsaren, delad lista kräver backend och ingen har bett om det.
let saved = load();
const box = (id, label) => `<label class="bock"><input type="checkbox" data-id="${id}"><span>${label}</span></label>`;

// autocomplete="off": webbläsaren återställer annars sitt eget minne av valet efter att innehållet ritats.
const chipHtml = (name, options, value) => options.map(([v, label]) => `<label class="chip"><input type="radio" autocomplete="off" name="${name}" value="${v}" ${v === value ? "checked" : ""}><span>${label}</span></label>`).join("");
const chips = (el, name, options, standard) => { el.innerHTML = chipHtml(name, options, valt(name, standard, options.map(([v]) => v))); };

// Priser som mynt: "4 g 50 s" blir siffror med guld-, silver- och kopparmynt.
const MYNT = { g: "guld", s: "silver", k: "koppar" };
function mynt(rot) {
  const gang = document.createTreeWalker(rot, NodeFilter.SHOW_TEXT);
  const noder = [];
  while (gang.nextNode()) if (/\d (g|s|k)(?![a-zåäö])/.test(gang.currentNode.data) && !gang.currentNode.parentElement.closest("code")) noder.push(gang.currentNode);
  for (const n of noder) {
    const t = document.createElement("template");
    t.innerHTML = n.data.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/(\d+(?: \d{3})*) (g|s|k)(?![a-zåäö])/g, (_, tal, m) => `<span class="belopp">${tal}<i class="mynt ${m}" role="img" aria-label="${MYNT[m]}"></i></span>`);
    n.replaceWith(t.content);
  }
}

const idag = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Stockholm" });

// Roadmap
const medSlut = (t, slut = passerad) => { const p = slut(t, idag); return `<li>${t}${p && `. <strong>${p}</strong>`}</li>`; };
// Bockarna i en fas ritas också i "Här är du nu", med samma nyckel: nyId får bara köras en gång per rad.
const fasBockar = new Map(PHASES.map((f, i) => [f, f.gor.map((t, n) => box(nyId(`p${i}-${n}`, bockId("p", t)), t)).join("")]));
$("#tidslinje").innerHTML = PHASES.map((f, i) => `<li id="fas-${i}">
  <div class="tid"><b>${f.nar}</b>${f.tim ? `<small>${f.tim}</small>` : ""}</div>
  <div class="steg-kort">
    <h3>${f.titel}</h3>
    <div class="kolumner">
      <div><h4>Gör</h4>${fasBockar.get(f)}</div>
      ${f.kop ? `<div><h4>Köp</h4><ul>${f.kop.map((t) => medSlut(t, kopSlut)).join("")}</ul></div>` : ""}
      ${f.salj ? `<div><h4>Sälj</h4><ul>${f.salj.map((t) => medSlut(t)).join("")}</ul></div>` : ""}
      ${f.inte ? `<div class="inte"><h4>Gör inte</h4><ul>${f.inte.map((t) => `<li>${t}</li>`).join("")}</ul></div>` : ""}
    </div>
  </div></li>`).join("");

// Gantt-schemat: datum blir procent av tidsaxeln
const linjer = MILSTOLPAR.map(([d]) => `<i class="g-linje" style="left:${pct(d)}%"></i>`).join("");
const stapel = (typ, text, [a, b]) => `<span class="stapel ${typ}" style="left:${pct(a)}%;width:${pct(b) - pct(a)}%">${text}</span>`;
// I dag (svensk tid) som heldragen linje medan schemat pågår: annars syns inte var man är i det.
const nu = (etikett = "") => dag(idag) >= 0 && dag(idag) <= dag(SLUT) ? `<i class="g-idag" style="left:${pct(idag)}%">${etikett}</i>` : "";
const veckor = Array.from({ length: 7 }, (_, i) => new Date(Date.parse(START) + i * 7 * 864e5).toISOString().slice(0, 10));
$("#gantt").innerHTML = `<li class="g-rad g-axel" aria-hidden="true"><div></div><div class="g-spar">
    ${veckor.map((d) => `<span class="g-tick" style="left:${pct(d)}%">${datum(d)}</span>`).join("")}
    ${MILSTOLPAR.map(([d, t]) => `<b class="g-mil" style="left:${pct(d)}%">${t}</b>`).join("")}${nu("<b>Idag</b>")}</div></li>`
  + GANTT.map((r) => `<li class="g-rad"><div><strong>${r.varor.join(", ")}</strong>
    <small>Köp ${datum(r.kop[0])} till ${datum(r.kop[1])}. Sälj ${r.salj[1] === SLUT ? `från ${datum(r.salj[0])}` : `${datum(r.salj[0])} till ${datum(r.salj[1])}`}.${passerad(r.varor[0], idag) && " <strong>Perioden är slut.</strong>"}</small></div>
    <div class="g-spar" aria-hidden="true">${linjer}${stapel("kop", "Köp", r.kop)}${stapel("salj", "Sälj", r.salj)}${nu()}</div></li>`).join("");

// Tillverkning
$("#recept tbody").innerHTML = RECEPT.map((r) => `<tr>
  <td><a href="${wh("item", r.id)}" rel="noopener"><strong>${r.vad}</strong></a></td><td>${r.krav}</td><td>${r.mat}</td>
  <td data-sort-value="${r.kostnad}">${pris(r.kostnad)}</td><td data-sort-value="${r.salj}">${pris(r.salj)}</td>
  <td data-sort-value="${r.vendor}">${pris(r.vendor)}</td><td data-sort-value="${r.salj - r.kostnad}">${pris(r.salj - r.kostnad)}</td><td>${r.kopare}</td></tr>`).join("");

// Karta: Wowheads zonbild med egna nålar. Koordinater är procent av bilden.
const zonbild = (zon) => `https://wow.zamimg.com/images/wow/classicplus/maps/enus/zoom/${zon}.jpg`;
const platsUrl = (p) => p.url ?? wh("npc", p.npc);
const knapp = (typ, id, text) => `<button type="button" class="plats" data-${typ}="${id}">${text}</button>`;
const karta = (zon, zonNamn, { linje = [], stang = false, noder = [], nalar = [], ruta: [rx, ry, z] = [0, 0, 1] }) => {
  const pts = linje.map(([x, y]) => `${x * 1.5},${y}`).join(" ");
  return `<figure class="karta"><div class="kbild${z > 1 ? " utsnitt" : ""}"><div class="kruta" style="--z:${z};transform:scale(${z}) translate(${-rx}%,${-ry}%)">
    <img src="${zonbild(zon)}" width="772" height="515" alt="Karta över ${zonNamn}" loading="lazy">
    <svg viewBox="0 0 150 100" aria-hidden="true">
      <defs><marker id="pil${zon}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 1 L9 5 L0 9 z" class="pil"/></marker></defs>
      ${linje.length > 1 ? `<${stang ? "polygon" : "polyline"} points="${pts}" class="rutt-linje" marker-mid="url(#pil${zon})"/>` : ""}
      ${noder.map(([x, y]) => `<circle cx="${x * 1.5}" cy="${y}" r="${z > 1 ? 1.5 / z : .9}" class="nod"/>`).join("")}
    </svg>
    ${nalar.map((n) => `<a class="pin" href="${n.url}" rel="noopener" style="left:${n.x}%;top:${n.y}%" aria-label="${n.text}">${n.nr}</a>`).join("")}
  </div></div><figcaption>${zonNamn}</figcaption></figure>`;
};
const ruttHtml = (r) => {
  if (r.noder) {
    const noder = r.noder.split(",").map((p) => p.split(" ").map(Number));
    return `<p>${r.not} Följ linjen runt. Punkterna är spawnplatser, och bara en del har malm samtidigt. Linjen går rakt mellan punkterna, så gå runt berg och vatten.</p>${karta(r.zon, r.zonNamn, { linje: noder, stang: true, noder, nalar: [{ x: noder[0][0], y: noder[0][1], nr: "S", text: "Start", url: zonbild(r.zon) }] })}`;
  }
  let nr = 0;
  return `<p>${r.not}</p>` + r.ben.map((b) => {
    const steg = b.stopp.map(([id, gor]) => ({ p: PLATSER[id], gor, nr: ++nr }));
    return karta(b.zon, b.zonNamn, { linje: steg.map((s) => [s.p.x, s.p.y]), nalar: steg.map((s) => ({ x: s.p.x, y: s.p.y, nr: s.nr, text: `${s.nr}: ${s.p.namn}`, url: platsUrl(s.p) })) })
      + `<ol class="steg" start="${steg[0].nr}">${steg.map((s) => `<li><a href="${platsUrl(s.p)}" rel="noopener"><strong>${s.p.namn}</strong></a> (${String(s.p.x).replace(".", ",")}, ${String(s.p.y).replace(".", ",")}): ${s.gor}</li>`).join("")}</ol>`;
  }).join("");
};
const platsHtml = (id) => {
  const p = PLATSER[id] ?? GIVARE[id] ?? FLYG[id];
  return `<h4>${id in FLYG ? "Flygmästare " : ""}${p.namn}</h4><p>${p.zonNamn} ${String(p.x).replace(".", ",")}, ${String(p.y).replace(".", ",")}. Skriv <code>/way ${p.x} ${p.y}</code> med TomTom. <a href="${platsUrl(p)}" rel="noopener">Öppna på Wowhead</a></p>${karta(p.zon, p.zonNamn, { nalar: [{ x: p.x, y: p.y, nr: 1, text: p.namn, url: platsUrl(p) }] })}`;
};
const dialog = $("#kartruta");
const visaIDialog = (html) => { $("#kartinnehall").innerHTML = html; mynt($("#kartinnehall")); dialog.showModal(); };
$("#kartstang").addEventListener("click", () => dialog.close());
// Tryck utanför rutan stänger den, som man väntar sig på mobil. Klick på rutans egen kant räknas inte.
dialog.addEventListener("click", (e) => {
  if (e.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
});
document.addEventListener("click", (e) => {
  const b = e.target.closest?.("[data-plats], [data-rutt]");
  if (!b) return;
  e.preventDefault();
  visaIDialog(b.dataset.plats ? platsHtml(b.dataset.plats) : ruttHtml(RUTTER.find((r) => r.id === b.dataset.rutt)));
});

// Huvudtabellen: en samlingscell per nivå
const typKlass = { "Köp": "kop", "Samla": "samla", "Spara": "spara", "Sälj": "salj" };
const lankar = (t) => t.replace(/\[(plats|rutt):(\w+)\]/g, (_, typ, id) => knapp(typ, id, typ === "plats" ? PLATSER[id].namn : RUTTER.find((r) => r.id === id).namn));
const varCell = (r) => r.plats ? knapp("plats", r.plats, PLATSER[r.plats].namn) : r.rutt ? knapp("rutt", r.rutt, `Rutt: ${RUTTER.find((x) => x.id === r.rutt).zonNamn}`) : r.var ?? "";
// Under namnet och inte i kolumnen När: den ligger utanför skärmen på mobil.
const slutText = (r) => {
  const spara = r.typ === "Spara", p = r.nar && (passerad(r.vad, idag) || (spara && kopSlut(r.vad, idag)));
  return p ? `<br><small>${spara ? "<strong>Köp inte.</strong> " : ""}${p}</small>` : "";
};
$("#plan tbody").innerHTML = PLAN.map((f, n) => {
  const kapital = f.rader.filter((r) => r.typ === "Spara" && r.kop && !kopSlut(r.vad, idag)).reduce((a, r) => a + r.antal * r.kop, 0);
  const cell = `<th class="plan-fas" scope="rowgroup" rowspan="${f.rader.length + 1}"><div><b>${f.fas}</b><small>${f.tid}</small>
    ${f.budget ? `<small>${f.budget}</small>` : ""}${kapital ? `<small>Spara för högst ${pris(kapital)}</small>` : ""}</div></th>`;
  return `<tr class="plan-start" id="handel-plan-${n}">${cell}<td colspan="9" class="plan-gor">${f.gor.map((t, i) => box(nyId(`plang${n}-${i}`, bockId("plang", t)), lankar(t))).join("")}</td></tr>`
    + f.rader.map((r, i) => `<tr>
    <td class="kryss"><label class="bock"><input type="checkbox" data-id="${nyId(`plan${n}-${i}`, bockId("plan", `${r.typ} ${r.vad}`))}" aria-label="Klart: ${r.vad}"></label></td>
    <td><span class="typ ${typKlass[r.typ]}">${r.typ}</span></td>
    <td>${r.id ? `<a href="${wh("item", r.id)}" rel="noopener"${r.namn ? ` data-namn="${r.namn}"` : ""}><strong>${r.vad}</strong></a>` : r.vad}${slutText(r)}</td>
    <td>${r.antal ?? ""}</td><td>${r.kop ? pris(r.kop) : r.kopText ?? ""}</td>
    <td>${r.salj ? pris(r.salj) : r.saljText ?? ""}</td><td>${r.kop && r.salj ? pris(r.salj - r.kop) : ""}</td>
    <td>${varCell(r)}</td><td>${r.nar ?? ""}</td></tr>`).join("");
}).join("");

// Mage 53 till 60
const lank = (id, namn, typ = "item") => `<a href="${wh(typ, id)}" rel="noopener"><strong>${namn}</strong></a>`;
$("#grindsteg").innerHTML = GRINDSTEG.map((t) => box(bockId("grind", t), lankar(t))).join("");
$("#grindplatser").innerHTML = GRIND.map((g) => {
  const noder = g.noder.split(",").map((p) => p.split(" ").map(Number));
  return `<section class="grindplats"><h3 id="grind-${g.id}">${g.rubrik}</h3><dl class="grindfakta">${g.fakta.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
    <div class="grinddel"><ol>${g.gor.map((t) => `<li>${lankar(t)}</li>`).join("")}</ol>
    ${karta(g.zon, `${g.zonNamn}. ${g.bildtext} Små punkter är malm, linjen är ordningen. Gå runt berg och vatten.`, { linje: noder, stang: true, noder, ruta: g.ruta, nalar: g.nalar.map((id, i) => ({ x: PLATSER[id].x, y: PLATSER[id].y, nr: i + 1, text: PLATSER[id].namn, url: platsUrl(PLATSER[id]) })) })}</div></section>`;
}).join("");
const ihopProcent = (t) => t.replace(/ %/g, "\u00a0%");
// Köplistan: en rad per köp, gratisdel eller enchant, numrerad i ordning. Ett föremåls enchant pekar på sin egen rad.
const SORT = { bast: "Behåll", hall: "Räcker till 60", snart: "Tillfällig" };
const ettTal = (x, d) => x.toFixed(d).replace(".", ",");
const alla = LISTA.flatMap(([, , rader]) => rader);
const arEnchant = (r) => typeof r[0] === "string";
const enchantCell = ([, id, , , , , e, grupp, byts]) => {
  if (e === "vanta") return `<strong>Vänta.</strong> Lägg det på ${byts[1]}`;
  if (!ENCHANTS[e]) return grupp === "snart" ? "<strong>Nej</strong>, du byter snart" : "<strong>Nej</strong>";
  const nr = alla.findIndex((r) => r[0] === e && r[2][0] === id) + 1;
  return `<strong>Ja:</strong> ${ENCHANTS[e].namn}, ${nr ? `nr ${nr}` : pris(ENCHANTS[e].kostnad)}`;
};
const bytsCell = (b, grupp) => `<strong class="sort-${grupp}">${SORT[grupp]}</strong>${typeof b === "string" ? `<br><small>${ihopProcent(b)}</small>` : `<details><summary>Byts mot ${b[1]}</summary>${lank(b[0], b[1])}, från nivå ${b[2]}<br>${lankar(b[3])}<br><small>${b[4]}: ${ihopProcent(b[5])}</small></details>`}`;
const listrad = (r) => {
  const notis = r[3] ? `<br><small class="notis">${r[3]}</small>` : "", e = arEnchant(r) ? ENCHANTS[r[0]] : null, b = e ? null : BEHALL.find((x) => x[1] === r[0]);
  const kostnad = e ? e.kostnad : r[2], niva = e ? BEHALL.find((x) => x[1] === r[2][0])?.[3] ?? 56 : b[3];
  const vad = e ? `${lank(e.id, e.namn, e.typ)}<br>Sätt på ${lank(...r[2])}<br><small>${e.ger}</small><details><summary>Material</summary><small>${e.mat}${e.krav ? `. Kräver Enchanting ${e.krav}` : ""}</small></details>` : `${lank(b[1], b[2])} <small>${b[0]}</small><br><small>${ihopProcent(b[4])}</small><br>${lankar(ihopProcent(b[5]))}`;
  const varde = kostnad ? perGuld(r[1], kostnad) : 0;
  // Sorteringen läser bara heltal och decimalkomma, så talen skickas som heltal.
  return `<tr><td>${alla.indexOf(r) + 1}</td><td>${vad}${notis}</td><td data-etikett="Enchant">${e ? "" : enchantCell(b)}</td><td data-etikett="Sedan">${e ? "" : bytsCell(b[8], b[7])}</td><td data-etikett="Nivå">${niva}</td><td data-etikett="Pris" data-sort-value="${kostnad}">${kostnad ? pris(kostnad) : "Gratis"}</td><td data-etikett="Poäng" data-sort-value="${Math.round(r[1] * 10)}">${ettTal(r[1], 0)}</td><td data-etikett="Per guld" data-sort-value="${kostnad ? Math.round(varde * 1000) : ""}">${kostnad ? `<strong>${ettTal(varde, varde < 1 ? 2 : 1)}</strong>` : ""}</td></tr>`;
};
$("#koplista").innerHTML = LISTA.map(([rubrik, text, rader]) => `<tr data-sort-divider><th colspan="8" scope="rowgroup">${rubrik}<small>${text}</small></th></tr>${rader.map(listrad).join("")}`).join("");
$("#forbrukning").innerHTML = FORBRUKNING.map((r) => `<tr><td>${r[0]}</td><td>${lank(r[1], r[2])}<br><small>${r[4]}</small><br>${r[7]}</td><td data-etikett="Pris" data-sort-value="${r[5] || ""}">${r[5] ? pris(r[5]) : "Gör själv"}${r[6] && r[6] !== 60 ? `<br><small>${pris(perTimme(r))} per timme</small>` : ""}</td><td data-etikett="Nivå">${r[3] || ""}</td></tr>`).join("");
$("#grindsumma").innerHTML = `Kör alla fyra under Alltid på. Det kostar ${pris(FORBRUKNING.filter((r) => r[0] === "Alltid på").reduce((a, r) => a + perTimme(r), 0))} i timmen. Priserna är från den ${GRINDDAG}.`;
document.querySelectorAll(".grinddag").forEach((s) => { s.textContent = GRINDDAG; });

// Rutterna
chips($("#val-rutt"), "rutt", RUTTER.map((r) => [r.id, r.namn]), "dagens");
const renderRutt = () => { $("#rutt").innerHTML = ruttHtml(RUTTER.find((r) => r.id === $("[name=rutt]:checked").value)); };
renderRutt();

// Dyra BoE
$("#boe tbody").innerHTML = BOE.map((b) => `<tr><td><a href="${wh("item", b.id)}" rel="noopener"><strong>${b.vad}</strong></a></td><td>${b.typ}</td><td>${b.krav}</td>
  <td data-sort-value="${golv(b)}">${pris(golv(b))}</td><td data-sort-value="${b.ah ?? ""}">${b.ah ? pris(b.ah) : ""}</td><td data-sort-value="${b.beta ?? ""}">${b.beta ? pris(b.beta) : ""}</td><td>${b.var}</td></tr>`).join("");

// Perktabellen
$("#perkar tbody").innerHTML = Object.entries(PERKS).map(([name, p]) => `<tr>
  <td>${TREES[p.tree]}</td><td><strong>${name}</strong></td><td data-sort-value="${p.ranks}">${p.ranks}</td>
  <td>${p.effect}</td><td data-sort-value="${p.gate ?? ""}">${[p.gate ? `${p.gate} i trädet` : "", p.needs ? `${p.needs} full` : ""].filter(Boolean).join(", ") || "Inget"}</td></tr>`).join("");

// Byggväljaren
chips($("#val-klass"), "klass", CLASSES.map((c) => [c.name, c.name]), "Mage");
chips($("#val-mal"), "mal", Object.entries(GOALS).map(([k, g]) => [k, g.label]), "crafta");

function renderBuild() {
  const cls = CLASSES.find((c) => c.name === $("[name=klass]:checked").value);
  const goal = $("[name=mal]:checked").value;
  const build = buildFor(goal, cls);
  const g = GOALS[goal];
  $("#bygge").innerHTML = `<h3>${cls.name}, ${g.label.toLowerCase()}</h3>
  <ol class="pips">${stegFor(build).map((s) => `<li><span><b>Poäng ${s.fran === s.till ? s.fran : `${s.fran} till ${s.till}`}:</b> ${s.perk}</span><span class="pip" role="img" aria-label="${s.rang} av ${s.max}">${"<i class=on></i>".repeat(s.rang)}${"<i></i>".repeat(s.max - s.rang)}</span><small>${TREES[PERKS[s.perk].tree]}. ${PERKS[s.perk].effect}</small></li>`).join("")}</ol>
  <p>${g.note}</p><p><strong>${cls.name}:</strong> ${cls.note}</p>`;
}
renderBuild();

// Legacy-listan
const legacyBox = (id, label) => `<label class="bock"><input type="checkbox" data-id="${id}" data-legacy><span>${label}</span></label>`;
$("#utmaningar").innerHTML = CHALLENGES.map((c) => `<fieldset><legend>${c.group} <small>${c.points} poäng</small></legend>${c.grid
  ? `<div class="matris" style="--cols:${c.grid.cols.length}">${c.grid.rows.map((r) => `<span class="rad">${r}</span>${c.grid.cols.map((col) => legacyBox(`${r} ${col}`, col)).join("")}`).join("")}</div>`
  : c.items.map((i) => legacyBox(i, i)).join("")}</fieldset>`).join("");

function count() {
  const n = document.querySelectorAll("[data-legacy]:checked").length;
  const next = REWARDS.find((r) => r.at > n);
  $("#poang").textContent = `${n} av 65 poäng. ${Math.min(n, 16)} av 16 går att spendera per karaktär.`;
  $("#nasta").textContent = next ? `Nästa belöning: ${next.name} vid ${next.at} poäng.` : "Alla belöningar upplåsta.";
}

// Här är du nu: bara det som gäller den valda karaktären på dess nivå.
let jag = lasJag();
// Hittat något?: indexet byggs längst ner, när alla tabeller är ritade och rubrikerna har fått sina id:n.
let foremal = [], texter = [];
const lankTill = (l) => l ? ` <a href="${l.href}">${l.text}</a>` : "";
const ritaHittat = () => {
  const text = $("#hittat").value.trim(), { traffar, antal } = sokForemal(foremal, text), sokt = sokNyckel(text).length > 1;
  const namns = antal ? [] : [...new Map(namnsI(texter, text).map(({ el }) => avsnitt(el)).map((l) => [l.href, l])).values()].slice(0, 5);
  $("#hittatsvar").innerHTML = traffar.map((p) => {
    const { rubrik, skal } = dom(p, jag.niva, { pris, golv, passerad, kopSlut, idag, ahDag: AHDAG });
    return `<article class="fynd"><p>${p.id ? `<a href="${wh("item", p.id)}" rel="noopener"><strong>${p.namn}</strong></a>` : `<strong>${p.namn}</strong>`}</p>
      <p class="domen">${rubrik}</p><ul>${skal.map(([t, l]) => `<li>${t}${/^Står i$|[.!?]$/.test(t) ? "" : "."}${lankTill(l)}</li>`).join("")}</ul></article>`;
  }).join("") + (antal > 5 ? `<p>${antal - 5} till. Skriv mer av namnet.</p>` : "")
    + (namns.length ? `<ul>${namns.map((l) => `<li>Står i${lankTill(l)}</li>`).join("")}</ul>` : "")
    + (sokt && !antal ? `<p class="vidare"><a href="https://wow.gg/auction-house/forever?q=${encodeURIComponent(text)}&region=eu&faction=alliance" rel="noopener">Se priset på wow.gg</a></p>` : "");
  mynt($("#hittatsvar"));
  const status = !sokt ? "" : antal ? `${antal} ${antal === 1 ? "träff" : "träffar"}` : namns.length ? "Har inget eget kort, men nämns på sidan. Läs det innan du säljer." : "Finns inte i våra listor. Det säger inget om värdet: kolla AH innan du säljer.";
  if ($("#hittatstatus").textContent !== status) $("#hittatstatus").textContent = status; // samma text igen läses annars upp vid varje tecken
};
$("#hittat").addEventListener("input", () => { valj("hittat", $("#hittat").value); ritaHittat(); });
const jagNiva = $("#jagniva");
const vemVal = [...document.querySelectorAll("[name=vem]")], medVal = [...document.querySelectorAll("[name=med]")];
const medNiva = $("#medniva");
// Warriorns föremål står som HTML: läses en gång, innan någon sorterat tabellen.
const JAGGEAR = {
  mage: GEAR.map(([, plats, id, namn, krav, , kalla]) => ({ plats, lank: `<a href="${wh("item", id)}" rel="noopener">${namn}</a>`, krav, kalla })),
  warrior: [...$("table[data-sort-key=gear-warrior] tbody").rows].map(({ cells: c }) => ({ plats: c[1].textContent, lank: c[2].innerHTML, krav: bareFran(Number(c[3].textContent), c[5].textContent), kalla: c[5].textContent })),
  hunter: HUNTERGEAR.map(([plats, id, namn, krav, stats, kalla, dungeon]) => {
    const d = DUNGEONKARTA.find((x) => x.namn === dungeon);
    return { plats, lank: `<a href="${wh("item", id)}" rel="noopener">${namn}</a>`, krav, stats, boss: kalla, dungeon, lo: d?.lo, hi: d?.hi, kalla: dungeon ? `${kalla}, ${dungeon}` : kalla };
  }),
};
const DROPPKOLUMN = { mage: 3, rogue: 4 };
const hunterDroppar = (namn) => JAGGEAR.hunter.filter((r) => r.dungeon === namn).map((r) => `${r.lank} (${r.plats.split(",")[0].toLowerCase()}, nivå ${r.krav}, ${r.stats}, ${r.boss.replace("Quest:", "quest")})`);
// Warriorns källa slutar med dungeonen. Säger den bara komplexet (Scarlet Monastery, Dire Maul) står raden på varje flygel, efter flygelns egna. Tvåhandsvapen sist: alten bär sköld från 14.
const warriorDroppar = (d) => JAGGEAR.warrior.map((r) => ({ ...r, plats: r.plats.toLowerCase(), delar: r.kalla.split(", ") })).filter((r) => [d.namn, d.delas].includes(r.delar.at(-1)))
  .sort((a, b) => (a.plats === "tvåhand") - (b.plats === "tvåhand") || (a.delar.at(-1) !== d.namn) - (b.delar.at(-1) !== d.namn))
  .map((r) => `${r.lank.replace(/<\/?strong>/g, "")} (${[r.plats, `nivå ${r.krav}`, ...r.delar.slice(0, -1).map((x) => x.replace("Quest:", "quest")), r.delar.at(-1) !== d.namn && "flygel ej angiven"].filter(Boolean).join(", ")})`);
const allaDroppar = (d, vem) => vem === "hunter" ? hunterDroppar(d.namn) : vem === "warrior" ? warriorDroppar(d) : vem in DROPPKOLUMN ? [...$("table[data-sort-key=dungeons] tbody").rows].find((r) => r.cells[1].querySelector("strong").textContent === d.namn).cells[DROPPKOLUMN[vem]].innerHTML.split("<br>") : [];
// Mage och Rogue har redan ett urval i tabellen, de andra visar de tre första.
const korta = (rader, vem) => (vem in DROPPKOLUMN ? rader : rader.slice(0, 3)).join("<br>");
const droppar = (d, vem) => vem === "warrior" ? "" : korta(allaDroppar(d, vem), vem);
const vidare = (href, text) => `<p class="vidare"><a href="${href}">${text}</a></p>`;
const medSmall = (t) => t && `<small>${t}</small>`;
const lista = (rader) => `<ul>${rader.map((r) => `<li>${r}</li>`).join("")}</ul>`;
const NIVA = { mage: "Magens nivå", warlock: "Warlockens nivå", rogue: "Roguens nivå", warrior: "Warriorns nivå", hunter: "Hunterns nivå" };
const dungeonRad = (d) => `<a href="${wh("zone", d.wz)}" rel="noopener"><strong>${d.namn}</strong></a>, ${d.lo} till ${d.hi}, ${d.zon}. ${d.alliance} quests ${d.delas ? "i hela komplexet" : "för Alliance"}`;
// Kortet för två: spelare är [karaktär, nivå] för mig och den andra.
const ihopSvar = (spelare) => {
  const [[jagVem, a], [medVem, b]] = spelare, vem = jagVem === "hunter" ? medVem : jagVem, niva = Object.fromEntries(spelare);
  const rader = ihopDungeons(DUNGEONKARTA, a, b).map((d) => ({ d, drop: spelare.map(([v]) => allaDroppar(d, v)) }));
  const bada = (r) => r.drop.every((x) => x.some((t) => LANK.test(t)));
  const visas = [...rader.filter(bada), ...rader.filter((r) => !bada(r))].slice(0, 4);
  const nasta = nastaIhop(DUNGEONKARTA, a, b), grans = xpGrans(DUNGEONKARTA, a, b), [lag, hog] = a < b ? [jagVem, medVem] : [medVem, jagVem];
  return `<div class="ihop"><h3>Ihop: ${spelare.map(([v, n]) => `${stor(v)} ${n}`).join(" och ")}</h3>
    <h4>Dungeons för er båda</h4>
    ${visas.length ? `<p>En dungeon är byggd för fem. ${vem === "warrior" ? "Warriorn tankar, så ta med healer" : "Ta med tank och healer"} från gruppen.${vem === "warlock" ? " Warlock har ingen föremålslista än." : ""}</p>
    <ul class="par">${visas.map(({ d, drop }) => { const krock = delade(...drop); return `<li><div>${dungeonRad(d)}</div>${spelare.map(([v], i) => v === "warlock" ? "" : `<div><strong>${stor(v)}</strong><small>${korta(drop[i], v) || "Inget i våra listor"}</small></div>`).join("")}${krock.length ? `<p class="krock"><strong>Ni vill båda ha:</strong> ${krock.join(" och ")}. Bestäm innan ni går in.</p>` : ""}</li>`; }).join("")}</ul>
    ${vidare("#dungeonlista", rader.length > 4 ? `${rader.length - 4} till passar er båda: se alla dungeons` : "Alla dungeons efter nivå")}`
    : `<p>Ingen dungeon passar er båda än. ${nasta.lo > Math.max(a, b) ? `Den första är ${nasta.namn} från nivå ${nasta.lo}, när ni båda är där.` : `När ${stor(lag)} når ${nasta.lo} kan ni köra ${nasta.namn} (${nasta.lo} till ${nasta.hi}), så länge ${stor(hog)} inte har gått över ${nasta.hi}.`}</p>`}
    <h4>Så spelar ni ihop</h4>
    ${lista([...ihopTips(IHOP, vem, niva[vem], niva.hunter).map((t) => t.text), ...(grans ? [`I en dungeon ger fiender mer än 12 nivåer under den högsta av er ingen kill-XP till någon. Med nivå ${Math.max(a, b)} gäller det fiender under nivå ${grans}`] : [])])}
    <p><small>Råden är mina, inte provade.</small></p></div>`;
};
// Kvällens dungeon: vad som ska hämtas innan ni går in. Listan ritas om för sig (ritaKvall), så att dungeonvalet behåller fokus och plats.
const kvallSvar = (vem, n, ihop, med) => {
  const val = ihop.filter((d) => d.namn in DUNGEONQUESTS);
  return val.length ? `<div class="kvall"><h3>Kvällens dungeon</h3>
    <div class="chips" role="radiogroup" aria-label="Kvällens dungeon">${chipHtml("kvall", val.map((d) => [d.namn, d.namn]), kvallsval(val, jag.kvall[vem]).namn)}</div>
    <p id="kvallstatus" aria-live="polite"></p>${med ? `<p>Bockarna gäller ${stor(vem)}. Går questen att dela räcker det att en av er hämtar den, om den andra har nivån och har gjort det som står efter Först.</p>` : ""}
    <div id="kvallista"></div>
    <p><small>Quests från Warcraft Tavern och Wowhead, lästa 29 december.</small></p></div>` : "";
};
const kvallsrad = (q) => `<div class="hamta">${box(kvallsbock(jag.vem, q.id), q.namn)}
  <span>${q.hos in GIVARE ? `hos ${knapp("plats", q.hos, GIVARE[q.hos].namn)}` : q.hos}</span> <a href="${wh("quest", q.id)}" rel="noopener" aria-label="${q.namn} på Wowhead">Wowhead</a>
  ${q.dela || q.not ? `<small>${[q.dela && "Går att dela.", q.not].filter(Boolean).join(" ")}</small>` : ""}</div>`;
// Dungeons att nöta på 53 till 60: samma quests som Kvällens dungeon, utan bockar, så att en quest inte får två.
$("#dungeonplan").innerHTML = DUNGEONPLAN.map(([niva, namn, korn, delar, slut]) => {
  const { grupper, inne } = kvallsquests(DUNGEONQUESTS[namn], GIVARE, "mage", 60), antal = grupper.reduce((s, [, r]) => s + r.length, 0);
  return `<article><h3>Nivå ${niva}: ${namn}</h3><p><strong>${korn}.</strong> ${slut}</p>
    ${lista(delar.map(([id, del, hur]) => `${lank(id, del)}<small>${ihopProcent(hur)}</small>`))}
    <details><summary>Första gången: hämta ${antal} ${antal === 1 ? "quest" : "quests"} innan${inne.length ? `, ${inne.length} till inne` : ""}</summary>${grupper.map(([ort, rader]) => `<h4>${ort}</h4>${lista(rader.map((q) => `<a href="${wh("quest", q.id)}" rel="noopener">${q.namn}</a> ${q.hos in GIVARE ? `hos ${knapp("plats", q.hos, GIVARE[q.hos].namn)}` : q.hos}<small>${[q.niva && `Från nivå ${q.niva}.`, q.not].filter(Boolean).join(" ")}</small>`))}`).join("")}
    ${inne.length ? `<h4>Får du inne</h4>${lista(inne.map((q) => `<a href="${wh("quest", q.id)}" rel="noopener">${q.namn}</a><small>${stor(q.hos)}.${q.niva ? ` Från nivå ${q.niva}.` : ""}</small>`))}` : ""}</details></article>`;
}).join("");
const ritaKvall = () => {
  const vald = $("[name=kvall]:checked");
  if (!vald) return;
  const d = DUNGEONKARTA.find((x) => x.namn === vald.value), { grupper, inne, senare } = kvallsquests(DUNGEONQUESTS[d.namn], GIVARE, jag.vem, Number(jagNiva.value));
  $("#kvallista").innerHTML = `${grupper.map(([ort, rader]) => `<section><h4>${ort}</h4>${rader.map(kvallsrad).join("")}</section>`).join("")}
    ${senare.length ? `<section><h4>Går att hämta senare</h4>${lista(senare.map((q) => `${q.namn}, från nivå ${q.niva}, hos ${GIVARE[q.hos].namn}${medSmall(q.not ?? "")}`))}</section>` : ""}
    ${inne.length ? `<section><h4>Får du inne</h4>${lista(inne.map((q) => `<a href="${wh("quest", q.id)}" rel="noopener">${q.namn}</a><small>${stor(q.hos)}.${q.dela ? " Går att dela." : ""}</small>`))}</section>` : ""}
    ${vidare(`#dropp-${DUNGEONKARTA.indexOf(d)}`, `Droppar och kedjor: ${d.namn}`)}`;
  kvallStatus();
};
const kvallStatus = (tillagg = "") => {
  const rutor = [...document.querySelectorAll("#kvallista input")], vald = $("[name=kvall]:checked");
  if (vald) $("#kvallstatus").textContent = kvallsstatus(rutor.filter((r) => r.checked).length, rutor.length, DUNGEONKARTA.find((d) => d.namn === vald.value).zon) + tillagg;
};
// Här levlar du: ritas om för sig (ritaZoner) vid varje bock, också dungeon-questernas: det som är hämtat ska inte stå kvar under Hämta också.
const zonlank = (z) => `<a href="${wh("zone", z.id)}" rel="noopener"><strong>${z.namn}</strong></a>`;
const zonrad = (z, forst, quests) => `<li><div>${zonlank(z)}${forst && !z.start ? ' <b class="bast">Bäst nu</b>' : ""}</div>
  <div>Nivå ${z.lo} till ${z.hi}${z.quests ? `, ${z.quests} quests för Alliance` : ""}</div>
  <div>${z.flyg ? `Landa i ${knapp("plats", z.flyg, z.nav)}` : `${z.start ? `Startzon för ${z.start}.` : "Ingen flygplats för Alliance."} Utgå från ${z.nav}`}</div>
  ${quests.length ? `<div class="hamtazon"><strong>Hämta också här</strong><ul>${quests.slice(0, 3).map((q) => `<li>${q.namn} till ${q.till}, <div>hos ${knapp("plats", q.hos, GIVARE[q.hos].namn)}</div>${medSmall(q.not ?? "")}</li>`).join("")}</ul>${quests.length > 3 ? `<p>och ${quests.length - 3} till i Kvällens dungeon</p>` : ""}</div>` : ""}
  ${box(zonbock(jag.vem, z.id), `Klar med ${z.namn}`)}</li>`;
const zonSvar = (vem, n, med, m) => {
  const niva = med ? [n, m] : [n], klaraFor = (v) => ZONER.filter((z) => saved[zonbock(v, z.id)]).map((z) => z.id), klara = klaraFor(vem);
  const alla = zonerPa(ZONER, niva, klara), kvar = alla.filter((z) => !klara.includes(z.id)), klart = alla.filter((z) => klara.includes(z.id));
  const ihop = med ? ihopDungeons(DUNGEONKARTA, n, m) : [], dungeons = ihop.length ? ihop : dungeonsPa(DUNGEONKARTA, n);
  const quests = (z) => zonquests(z.id, dungeons, DUNGEONQUESTS, GIVARE, vem, n).filter((q) => !saved[kvallsbock(vem, q.id)]);
  const enskild = ([v, x]) => { const z = zonerPa(ZONER, [x], klaraFor(v))[0]; return x === 60 ? `${stor(v)} är på 60` : `${stor(v)} levlar i ${z.start ? "sin startzon" : zonlank(z)}`; };
  const sedan = nastaZon(ZONER, Math.min(...niva), Math.max(...niva));
  return `<h3>Här levlar ${med ? "ni" : "du"}</h3>
    ${alla.length ? "" : `<p>Ingen zon passar er båda. ${[[vem, n], [med, m]].map(enskild).join(", ")}.</p>`}
    ${alla.length && !kvar.length ? "<p>Alla zoner på nivån är avbockade.</p>" : ""}
    ${kvar.length ? `<ul class="zoner">${kvar.slice(0, 3).map((z, i) => zonrad(z, i === 0, quests(z))).join("")}</ul>` : ""}
    ${kvar.length > 3 ? `<p>${kvar.length - 3} ${kvar.length === 4 ? "zon" : "zoner"} till passar. Bocka av en, så visas nästa.</p>` : ""}
    ${klart.length ? `<div class="klara"><h4>Avbockade</h4>${klart.map((z) => box(zonbock(vem, z.id), `Klar med ${z.namn}`)).join("")}</div>` : ""}
    ${sedan ? `<p>Sedan: ${zonlank(sedan)} från nivå ${sedan.lo}${med ? ", när ni båda är där" : ""}.</p>` : ""}
    ${kvar.slice(0, 3).some((z) => z.flyg) ? `<p>Flyga till en ort går först när ${med ? "ni båda" : "du"} har pratat med flygmästaren där.</p>` : ""}
    <p><small>${med && alla.length ? `Bockarna gäller ${stor(vem)}. ` : ""}Ordningen är vår egen: först zoner ${med ? "ni" : "du"} är mitt i, sedan flest quests. Nivåer och antal från <a href="https://metabot.gg/en/wow-forever/leveling/alliance" rel="noopener">MetaBot</a>, flygplatser från Wowhead, lästa ${LASTZON}.</small></p>`;
};
const ritaZoner = () => {
  const ruta = $("#zoner");
  if (!ruta) return;
  const med = jag.med[jag.vem], m = Number(medNiva.value), html = zonSvar(jag.vem, Number(jagNiva.value), arNiva(m) ? med : null, m);
  if (ruta.ritat === html) return; // oförändrat: låt fokus vara
  const fokus = ruta.contains(document.activeElement) && document.activeElement.dataset.id, tangent = fokus && document.activeElement.matches(":focus-visible");
  ruta.innerHTML = ruta.ritat = html;
  if (fokus) ruta.querySelector(`[data-id="${fokus}"]`)?.focus({ preventScroll: !tangent }); // raden flyttas ner: tangentbordet följer med, fingret står kvar
};
// Hos tränaren: ritas om för sig (ritaTranare), så att fokus och plats blir kvar efter knapparna.
const tranarrad = (r) => `<li><span><a href="${wh("spell", r.id)}" rel="noopener">${r.namn}</a>${r.rank ? `, rank ${r.rank}` : ""}</span><small>nivå ${r.niva}</small><b>${pris(r.koppar)}</b>${r.kravsFor ? `<em>Krävs för ranken på nivå ${r.kravsFor}</em>` : ""}</li>`;
const tranarlista = (rader) => `<ul class="prislista">${rader.map(tranarrad).join("")}</ul>`;
const ritaTranare = (tillagg = "") => {
  const ruta = $("#tranare");
  if (!ruta) return;
  const vem = jag.vem, n = Number(jagNiva.value), tranad = jag.tranat[vem], t = traning(TRANING[vem], n, tranad), nytt = t.kop.length || t.hoppa.length || t.talang.length;
  ruta.innerHTML = `<div><h3>Hos tränaren</h3>
    <p class="domen" id="tranardom">${traningsrad(t, n, pris)}</p>
    ${tranad ? "" : `<p>Visar bara nivå ${t.senaste}. Tryck Jag har tränat när du varit där, så räknar listan därifrån.${t.senaste > 1 ? " Var du senast där på en lägre nivå? Skriv den som din nivå, tryck Jag har tränat och skriv sedan din nivå igen." : ""}</p>`}
    ${t.kop.length ? tranarlista(t.kop) : ""}</div>
    <div>${t.hoppa.length ? `<details><summary>Hoppa över (${t.hoppa.length})</summary>${tranarlista(t.hoppa)}</details>` : ""}
    ${t.talang.length ? `<h4>Bara om du har talangen</h4>${tranarlista(t.talang)}` : ""}
    ${tranad ? `<p id="tranatstatus">Tränat till nivå ${tranad}.${!t.nasta || nytt ? "" : ` Nästa: nivå ${t.nasta.niva}, ${t.nasta.antal} ${t.nasta.antal === 1 ? "förmåga" : "förmågor"} för ${pris(t.nasta.summa)}.`}</p>` : ""}
    <p class="knappar">${nytt ? '<button type="button" class="knapp" data-trana="klar" aria-describedby="tranardom tranatfel">Jag har tränat</button>' : ""}${tranad ? '<button type="button" class="knapp" data-trana="angra" aria-describedby="tranatstatus tranatfel">Ångra</button>' : ""}</p>
    <p id="tranatfel">${tillagg.trim()}</p>
    ${t.till40?.allt ? `<p>Kvar till nivå 40: ${pris(t.till40.behov)} för det du behöver, ${pris(t.till40.allt)} för allt.</p>` : ""}
    <p><small>Urval: <a href="https://www.method.gg/wow-forever/all-class-spells/${vem}" rel="noopener">Method</a>, och det sidan själv råder till. Priser: Method och <a href="https://github.com/fusionpit/WhatsTraining" rel="noopener">What's Training?</a>, lästa ${LAST}. Behöver du något av det i en grupp: köp det.</small></p></div>`;
  mynt(ruta);
};
const trana = (typ) => {
  const vem = jag.vem, fore = jag.tranat[vem];
  if (typ === "klar") {
    jag.tranat[vem] = Number(jagNiva.value);
    if (fore) jag.tranatFore[vem] = fore; else delete jag.tranatFore[vem];
  } else {
    if (jag.tranatFore[vem]) jag.tranat[vem] = jag.tranatFore[vem]; else delete jag.tranat[vem];
    delete jag.tranatFore[vem];
  }
  ritaTranare(sparaJag(jag) ? "" : OSPARAT);
  // Knappen som trycktes finns inte kvar: fokus går till den som ersätter den.
  ($(`[data-trana=${typ === "klar" ? "angra" : "klar"}]`) ?? $("[data-trana]"))?.focus();
};
// Kortet krymper efter trycket: andra halvan av ett dubbeltryck träffade Ångra, eller en länk.
let senastTryck = -Infinity;
$("#jagsvar").addEventListener("click", (e) => {
  if (e.detail && e.timeStamp - senastTryck < 500) return e.preventDefault();
  const b = e.target.closest("[data-trana]");
  if (b) { senastTryck = e.timeStamp; trana(b.dataset.trana); }
});
const jagSvar = (vem, n, med, m) => {
  const mage = vem === "mage", faser = pa(PHASES, n), dungeons = dungeonsPa(DUNGEONKARTA, n), ihop = med ? ihopDungeons(DUNGEONKARTA, n, m) : [], forsta = forstaDungeon(DUNGEONKARTA);
  // Tvåhandsvapnen är för Warriorn före Revenge på nivå 14.
  const gear = (mage && n >= 53 ? BEHALL.map(([plats, id, namn, krav, , var_]) => ({ plats, lank: lank(id, namn), krav, kalla: lankar(var_) })) : JAGGEAR[vem] ?? []).filter((r) => !r.plats.startsWith("Avstånd") && (r.plats !== "Tvåhand" || (n < 14 && r.krav < 14))), nu = gearNu(gear, n), snart = gearSnart(gear, n);
  const foremal = (rader) => lista(rader.map((r) => `${r.plats}: ${r.lank}, nivå ${r.krav}<small>${r.kalla}</small>`));
  // Hunterns skada sitter i avståndsvapnet: det får ett eget kort överst, så att det syns utan att scrolla på mobil.
  const skott = vem === "hunter" ? vapen(JAGGEAR.hunter, n) : null;
  const ettVapen = (rubrik, r) => r ? `<h4>${rubrik}</h4>${lista([`${r.lank}, nivå ${r.krav}, ${r.stats}<small>${r.kalla}${r.lo ? ` (nivå ${r.lo} till ${r.hi})` : ""}</small>`])}` : "";
  const steg = nastaSteg([...STEG, ...(TIPS[vem] ?? []).map((t) => ({ niva: t.fran, text: t.text }))], vem, n);
  const zonkort = n === 60 && (!med || m === 60) ? "" : '<div class="zonkort" id="zoner"></div>';
  const nytt = oppnat(STEG, vem, n).filter((s) => !mage || !s.iFas);
  return `${med ? zonkort : ""}${med ? ihopSvar([[vem, n], [med, m]]) : ""}${skott ? `<div class="vapen"><h3>Ditt vapen</h3>${ettVapen("Nu", skott.nu)}${ettVapen("Nästa", skott.nasta)}</div>` : ""}${med ? "" : zonkort}<div class="tranare" id="tranare"></div>${kvallSvar(vem, n, ihop.length ? ihop : dungeons, med)}<div><h3>Gör nu</h3>
    ${mage ? `${faser.map((f) => fasBockar.get(f)).join("")}<h4 class="inte">Gör inte</h4>${lista(faser.flatMap((f) => f.inte))}` : lista(pa(TIPS[vem], n).map((t) => t.text))}
    ${nytt.length ? `<h4>Nyligen öppnat</h4>${lista(nytt.map((s) => `Nivå ${s.niva}: ${s.text}`))}` : ""}
    ${mage && n >= 53 ? vidare("#grind", "Grind, föremål och förbrukning för nivå 53 till 60") : ""}
    ${vem === "warlock" || vem === "rogue" ? vidare("#roadmap-main-och-alts", "Main och alts: jobb och yrken") : ""}
    ${vidare(`#handel-plan-${PLAN.indexOf(pa(PLAN, n)[0])}`, mage || vem === "warlock" ? "Köp och sälj på din nivå" : "Handel på din nivå (main och bank-alt)")}</div>
  ${ihop.length ? "" : `<div><h3>Dungeons för nivå ${n}</h3>
    ${dungeons.length ? lista(dungeons.slice(0, 4).map((d) => `${dungeonRad(d)}${medSmall(droppar(d, vem))}`))
      : `<p>Inga dungeons med Alliance-quests på nivå ${n}. Den första är ${forsta.namn} från nivå ${forsta.lo}.</p>`}
    ${vidare("#dungeonlista", dungeons.length > 4 ? `${dungeons.length - 4} till passar: se alla dungeons` : "Alla dungeons efter nivå")}</div>`}
  ${nu.length || snart.length ? `<div><h3>Utrustning</h3>
    ${nu.length ? `<h4>Kan bäras nu</h4>${foremal(nu)}` : ""}${snart.length ? `<h4>Snart</h4>${foremal(snart)}` : ""}
    ${mage && n >= 53 ? vidare("#grind-koplistan", "Köplistan: allt i ordning") : vidare(`#karaktarer-foremal-niva-for-niva-${vem}`, "Alla föremål nivå för nivå")}</div>` : ""}
  ${steg.length || n === 60 ? `<div><h3>Nästa steg</h3>
    ${n === 60 ? vidare(`#fas-${PHASES.length - 1}`, "Raids: Barrow Deeps, Hyjal och Onyxia") : `<dl>${steg.map(([niva, texter]) => `<div><dt>Nivå ${niva}</dt>${texter.map((t) => `<dd>${t}</dd>`).join("")}</div>`).join("")}</dl>`}</div>` : ""}`;
};
const OSPARAT = " Webbläsaren kunde inte spara valet, så det gäller bara det här besöket.";
const VALJ = $("#jagstatus").textContent;
const ritaJag = (sparat = true) => {
  ritaHittat(); // domen beror på nivåerna
  const n = Number(jagNiva.value), visas = jag.vem && arNiva(n);
  const med = jag.med[jag.vem], m = Number(medNiva.value), ihop = visas && med && arNiva(m);
  const fel = (falt) => falt.validity.badInput || (falt.value && !arNiva(Number(falt.value)));
  const medText = !med ? "" : ihop ? `, ihop med ${stor(med)}, nivå ${m}` : fel(medNiva) ? "" : `. Skriv ${NIVA[med]}, så visas vad som passar er båda`;
  $("#jagsvar").innerHTML = visas ? jagSvar(jag.vem, n, ihop ? med : null, m) : "";
  ritaKvall();
  ritaTranare();
  mynt($("#jagsvar"));
  $("#jagstatus").textContent = visas && !(med && fel(medNiva)) ? `Visar ${stor(jag.vem)}, nivå ${n}${medText}.${sparat ? "" : OSPARAT}`
    : fel(jagNiva) || visas ? "Nivån ska vara ett heltal från 1 till 60." : VALJ;
  // Tidslinjen är mainens. På 60 gäller två faser: den sista är den som pågår.
  document.querySelector(".har")?.classList.remove("har");
  document.querySelector(".harmarke")?.remove();
  if (!visas || jag.vem !== "mage") return;
  const li = $(`#fas-${PHASES.indexOf(pa(PHASES, n).at(-1))}`);
  li.classList.add("har");
  li.querySelector(".tid").insertAdjacentHTML("beforeend", '<strong class="harmarke">Du är här</strong>');
};
// Raden Ihop med följer den valda karaktären: bara de som kan spela med den, och den andras sparade nivå.
const visaMed = () => {
  const med = jag.med[jag.vem];
  $("#ihop").hidden = !jag.vem;
  for (const r of medVal) { r.checked = r.value === (med ?? ""); r.parentElement.hidden = r.value !== "" && !kanIhop(jag.vem, r.value); }
  $("#medrad").hidden = !med;
  $("#medrad label").textContent = NIVA[med] ?? "";
  medNiva.value = jag.niva[med] ?? "";
};
const visaJag = () => {
  visaMed();
  for (const r of vemVal) r.checked = r.value === jag.vem;
  jagNiva.value = jag.niva[jag.vem] ?? "";
  ritaJag();
};
visaJag();
const andraJag = () => {
  const n = Number(jagNiva.value), med = jag.med[jag.vem], m = Number(medNiva.value);
  // Tomt eller ogiltigt fält rör inte den sparade nivån.
  if (jag.vem && arNiva(n)) jag.niva[jag.vem] = n;
  if (med && arNiva(m)) jag.niva[med] = m;
  ritaJag(sparaJag(jag));
  visaBockar();
};
jagNiva.addEventListener("input", andraJag);
medNiva.addEventListener("input", andraJag);
const bytVem = (vem) => {
  // Skrevs nivån före första valet av karaktär gäller den för den valda.
  if (jag.vem || !jagNiva.value) jagNiva.value = jag.niva[vem] ?? "";
  jag.vem = vem;
  visaMed();
  andraJag();
};
const bytMed = (med) => {
  if (med) jag.med[jag.vem] = med; else delete jag.med[jag.vem];
  visaMed();
  andraJag();
};
const bytKvall = (namn) => {
  jag.kvall[jag.vem] = namn;
  const sparat = sparaJag(jag);
  ritaKvall();
  visaBockar();
  if (!sparat) kvallStatus(OSPARAT);
};

saved = flyttaGamla(saved);
const visaBockar = () => { ritaZoner(); document.querySelectorAll("input[data-id]").forEach((i) => { i.checked = !!saved[i.dataset.id]; }); count(); kvallStatus(); };
visaBockar();
// En bock i en annan flik syns direkt här.
const lasOm = () => { saved = load(); visaBockar(); };
addEventListener("storage", (e) => {
  if (e.key === JAG) { jag = lasJag(); visaJag(); }
  if (e.key === KEY || e.key === JAG) lasOm();
});
// Bakåt i Chrome återställer rutorna som de såg ut när man lämnade sidan, efter att bockarna ritats: ändringar från en annan flik syntes inte.
// Karaktär och nivå läses om bara när sidan kommer ur bakåtcachen: annars har skriptet nyss läst dem.
addEventListener("pageshow", (e) => { if (e.persisted) { jag = lasJag(); visaJag(); } });
addEventListener("pageshow", lasOm);

document.addEventListener("change", (e) => {
  if (e.target.name === "vem") return bytVem(e.target.value); // sparas mellan dagarna, inte bara i fliken
  if (e.target.name === "med") return bytMed(e.target.value);
  if (e.target.name === "kvall") return bytKvall(e.target.value);
  if (e.target.type === "radio") valj(e.target.name, e.target.value);
  if (e.target.name === "klass" || e.target.name === "mal") return renderBuild();
  if (e.target.name === "rutt") { renderRutt(); mynt($("#rutt")); return; }
  if (e.target.type !== "checkbox" || !e.target.dataset.id) return;
  if (e.target.dataset.id.startsWith("zon-")) senastTryck = e.timeStamp; // raden flyttas: andra halvan av ett dubbeltryck bockade av nästa zon
  saved = save(e.target.dataset.id, e.target.checked);
  $("#sparfel").hidden = alltSparat();
  visaBockar(); // samma bock kan stå både i tidslinjen och i Här är du nu
});

// En sida i taget. Länkar på formen #handel går att dela.
// Rubrikerna i varje vy får id:n (#mal-fishing-var-vad-...) så att undermenyn och delade länkar kan peka på dem.
const rubriker = (s) => [...s.querySelectorAll(":scope > h3, :scope > h2.mellan, :scope > h2.del")];
document.querySelectorAll(".vy").forEach((s) => rubriker(s).forEach((h) => {
  h.id ||= `${s.id}-${h.textContent.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
}));
const tillbaka = () => scrollTo({ top: history.state?.y, behavior: "instant" });
function visa() {
  dialog.close(); // Bakåt bytte annars vy bakom den öppna kartrutan
  // En avkapad länk ("#mal%") får decodeURIComponent att kasta: då blir det Roadmap i stället för halvritad meny.
  let id = location.hash.slice(1);
  try { id = decodeURIComponent(id); } catch {}
  const mal = document.getElementById(id);
  const sektion = mal?.closest(".vy") ?? $("#roadmap");
  const vy = sektion.id;
  // Ny vy visas direkt på rätt plats: mjuk scroll drog annars förbi hela den nya vyn.
  const behavior = sektion.hidden ? "instant" : "auto";
  document.querySelectorAll(".vy").forEach((s) => { s.hidden = s !== sektion; });
  document.querySelectorAll("nav > a").forEach((a) => {
    if (a.hash === `#${vy}`) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  const nav = $("nav"), aktiv = nav.querySelector("[aria-current]");
  // Undermeny med den aktiva vyns rubriker, direkt under dess länk.
  nav.querySelector(".under")?.remove();
  const under = Object.assign(document.createElement("div"), { className: "under" });
  under.append(...rubriker(sektion).map((h) => Object.assign(document.createElement("a"), { href: `#${h.id}`, textContent: h.textContent })));
  if (under.childElementCount) aktiv?.after(under);
  // Under 920 px döljs undermenyn, så samma länkar står överst i vyn: Köp och sälj är annars 39 000 px att scrolla förbi.
  document.querySelector(".hopp")?.remove();
  if (under.childElementCount) {
    const hopp = Object.assign(document.createElement("div"), { className: "hopp" });
    hopp.setAttribute("role", "navigation");
    hopp.setAttribute("aria-label", "På den här sidan");
    hopp.append(...[...under.children].map((a) => a.cloneNode(true)));
    sektion.querySelector(":scope > .vyrubrik, :scope > .jag").after(hopp);
  }
  // På mobil scrollar menyn i sidled: håll den aktiva länken synlig, annars syns inte var man är.
  if (aktiv && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = aktiv.offsetLeft - (nav.clientWidth - aktiv.offsetWidth) / 2;
  if (history.state) tillbaka();
  else if (mal && mal !== sektion) mal.scrollIntoView({ behavior });
  else scrollTo({ top: 0, behavior });
}
addEventListener("hashchange", visa);
// Läget sparas i historikposten: webbläsaren återställer det innan raderna är ritade, så omladdning och Bakåt tappade platsen.
history.scrollRestoration = "manual";
// Safari scrollar till vyns länk medan sidan laddar om, även med "manual". Tills load sparas därför inget, om inte läsaren själv rört sig.
let laddar = !!history.state;
for (const h of ["wheel", "pointerdown", "keydown", "hashchange"]) addEventListener(h, () => { laddar = false; }, { once: true, passive: true });
let vila;
addEventListener("scroll", () => { clearTimeout(vila); vila = setTimeout(() => { if (!laddar) history.replaceState({ y: scrollY }, ""); }, 200); }, { passive: true });

for (const id of ["handel", "roadmap", "mal", "missa", "grind"]) mynt(document.getElementById(id));
initSortable();
$("#gear-hunter tbody").innerHTML = HUNTERGEAR.map(([plats, id, namn, krav, stats, kalla, dungeon]) => `<tr><td>${krav < 10 ? "1 till 9" : krav < 50 ? `${krav - krav % 10} till ${krav - krav % 10 + 9}` : "50 till 60"}</td><td>${plats}</td><td><a href="${wh("item", id)}" rel="noopener"><strong>${namn}</strong></a></td><td>${krav}</td><td>${stats}</td><td>${dungeon ? `${kalla}, ${dungeon}` : kalla}</td></tr>`).join("");
// Hunterkolumnen i Droppar och quests, sist av karaktärerna: DROPPKOLUMN räknar kolumnerna före den.
// Raden får ett id, dit länken i Kvällens dungeon går.
for (const r of $("table[data-sort-key=dungeons] tbody").rows) {
  const namn = r.cells[1].querySelector("strong").textContent;
  r.id = `dropp-${DUNGEONKARTA.findIndex((d) => d.namn === namn)}`;
  r.cells[4].insertAdjacentHTML("afterend", `<td>${hunterDroppar(namn).join("<br>")}</td>`);
}
$("#gear tbody").innerHTML = GEAR.map(([niva, plats, id, namn, krav, int, kalla]) => `<tr><td>${niva}</td><td>${plats}</td><td><a href="${wh("item", id)}" rel="noopener"><strong>${namn}</strong></a></td><td>${krav}</td><td>${int}</td><td>${kalla}</td></tr>`).join("");
// Dungeonkartan: en markör per ingång. Instanser inom 2 % av varandra (Scarlet Monastery, Blackrock, Dire Maul) delar markör.
const dgrupper = [];
DUNGEONKARTA.forEach((d, i) => {
  d.i = String(i);
  const g = dgrupper.find((g) => g.kont === d.kont && Math.hypot(g.x - d.x, (g.y - d.y) / 1.5) < 2);
  if (g) g.d.push(d); else dgrupper.push({ kont: d.kont, x: d.x, y: d.y, d: [d] });
});
const dnamn = (d) => `${d.namn}, nivå ${d.lo} till ${d.hi}`;
$("#dkartor").innerHTML = [["ek", -3, "Eastern Kingdoms"], ["ka", -6, "Kalimdor"]].map(([k, id, namn]) => `<figure class="karta"><div class="kbild">
  <img src="${zonbild(id)}" width="772" height="515" alt="Karta över ${namn}" loading="lazy">
  ${dgrupper.filter((g) => g.kont === k).map((g) => {
    const lo = Math.min(...g.d.map((d) => d.lo));
    return `<button type="button" class="dpin${g.d.some((d) => d.ungefar) ? " ungefar" : ""}" data-d="${g.d.map((d) => d.i).join(" ")}" style="left:${g.x}%;top:${g.y}%;--f:${farg(lo)}" title="${g.d.map(dnamn).join("&#10;")}" aria-label="${g.d.map(dnamn).join("; ")}">${lo}</button>`;
  }).join("")}
</div><figcaption>${namn}</figcaption></figure><p class="dvald" aria-live="polite"></p>`).join("");
$("#dlista tbody").innerHTML = [...DUNGEONKARTA].sort((a, b) => b.lo - a.lo || b.hi - a.hi).map((d) => `<tr data-d="${d.i}">
  <td data-sort-value="${d.lo}">${d.lo} till ${d.hi}</td><td><button type="button" class="plats" data-d="${d.i}">${d.namn}</button>${d.delas ? ` <small>${d.delas}</small>` : ""}</td><td>${d.zon}</td>
  ${d.quests ? `<td>${d.alliance}</td><td>${d.quests}</td>` : `<td data-sort-value="">inte listat</td><td data-sort-value="">inte listat</td>`}</tr>`).join("");
const dvalj = (pins) => {
  document.querySelectorAll("#dungeons .vald").forEach((e) => e.classList.remove("vald"));
  const ids = pins.flatMap((p) => { p.classList.add("vald"); return p.dataset.d.split(" "); });
  for (const i of ids) document.querySelector(`#dlista tr[data-d="${i}"]`).classList.add("vald");
  // Svaret står under kartan man tryckte på: under båda kartorna låg det utanför fönstret.
  document.querySelectorAll(".dvald").forEach((e) => { e.textContent = ""; });
  pins[0].closest(".karta").nextElementSibling.innerHTML = ids.map((i) => DUNGEONKARTA[i]).map((d) => `<a href="${wh("zone", d.wz)}" rel="noopener"><strong>${d.namn}</strong></a> ${d.lo} till ${d.hi}, ${d.zon}`).join("<br>");
};
// På smal skärm täcker markörer varandra (Razorfen Kraul och Downs 8 px isär i 390 px) och den undre går inte att trycka på.
// Ett tryck visar därför alla markörer som överlappar den man träffade.
const mitt = (e) => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; };
$("#dkartor").addEventListener("click", (e) => {
  const p = e.target.closest(".dpin");
  if (!p) return;
  const [x, y] = mitt(p);
  dvalj([...document.querySelectorAll(".dpin")].filter((q) => { const [qx, qy] = mitt(q); return q === p || Math.hypot(qx - x, qy - y) < p.offsetWidth; }));
});
$("#dlista").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-d]");
  if (!b) return;
  const pin = [...document.querySelectorAll(".dpin")].find((p) => p.dataset.d.split(" ").includes(b.dataset.d));
  dvalj([pin]);
  pin.scrollIntoView({ block: "center" }); // utan behavior: stil.css bestämmer, så att reducerad rörelse gäller
});
const tona = () => {
  const n = Number($("#dniva").value);
  const passar = (ids) => ids.split(" ").some((i) => DUNGEONKARTA[i].lo <= n && n <= DUNGEONKARTA[i].hi);
  document.querySelectorAll(".dpin, #dlista tr[data-d]").forEach((el) => el.classList.toggle("dov", n > 0 && !passar(el.dataset.d)));
};
$("#dniva").value = valt("niva", "");
tona();
$("#dniva").addEventListener("input", (e) => { valj("niva", e.target.value); tona(); });
document.querySelectorAll("table[data-sort-key]").forEach(sortable);
// Får tabellen plats behöver ramen inte scrolla i sidled, och då kan rubrikraden följa med ner (stil.css). En dold vy är 0 px bred och säger inget.
// Tabellen mäts också: sorteringspilen gör en kolumn bredare utan att ramen ändras.
const ryms = new ResizeObserver((rutor) => { for (const { target } of rutor) { const t = target.closest(".tabell"); if (t.clientWidth) t.classList.toggle("ryms", t.scrollWidth <= t.clientWidth); } });
document.querySelectorAll(".tabell, .tabell > table").forEach((t) => ryms.observe(t));
// Indexet till Hittat något? läses ur samma tabeller och listor som sidan visar, innan någon hunnit sortera dem.
const avsnitt = (el) => {
  const vy = el.closest(".vy"), h = rubriker(vy).filter((x) => x.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING).at(-1);
  return h ? { href: `#${h.id}`, text: h.textContent } : { href: `#${vy.id}`, text: document.querySelector(`nav > a[href="#${vy.id}"]`).textContent };
};
const utanTaggar = (html) => Object.assign(document.createElement("template"), { innerHTML: html }).content.textContent;
const cellText = (tr) => [...tr.cells].map((c) => c.textContent);
const yrkestabeller = [...document.querySelectorAll("#mal table")].map((t) => ({ t, rubrik: t.tHead.rows[0].cells, lank: avsnitt(t) }))
  .map((x) => ({ ...x, yrke: x.lank.text.match(/Engineering|Tailoring|Enchanting|Blacksmithing|Alchemy/)?.[0], rader: [...x.t.tBodies[0].rows].map(cellText) }));
const itemId = (html) => Number(html.match(/item=(\d+)/)[1]);
foremal = foremalsindex({
  recept: RECEPT.map((r) => ({ ...r, lank: avsnitt($("#recept")) })),
  boe: BOE.map((b) => ({ ...b, lank: { ...avsnitt($("#boe")), text: "Dyra föremål" } })),
  gear: [
    ...Object.entries(JAGGEAR).flatMap(([vem, rader]) => rader.map((r) => ({ ...r, vem, namn: utanTaggar(r.lank), id: itemId(r.lank), lank: { href: `#karaktarer-foremal-niva-for-niva-${vem}`, text: `${stor(vem)}s föremål` } }))),
    ...["mage", "rogue"].flatMap((vem) => DUNGEONKARTA.flatMap((d, i) => allaDroppar(d, vem).filter((t) => LANK.test(t)).map((t) => ({
      vem, namn: utanTaggar(t.match(LANK)[0]), id: itemId(t), plats: `${d.namn}, nivå ${d.lo} till ${d.hi}`, hi: d.hi, kalla: utanTaggar(t.replace(LANK, "")).trim().replace(/^\((.*)\)$/, "$1"), lank: { href: `#dropp-${i}`, text: "Droppar och quests" } })))),
  ],
  ...planrader(PLAN),
  material: materialrader(yrkestabeller.filter((x) => x.rubrik[2].textContent === "Material per styck")),
  inkop: yrkestabeller.filter((x) => x.rubrik[0].textContent === "Material").flatMap(({ yrke, lank, rader }) => rader.map(([namn, antal]) => ({ namn, antal, yrke, lank }))),
  // Resten av föremålen på sidan (Drakefire Amulet, brynstenar): inget råd att ge, men de står här. Annars påstår rutan att de inte finns.
  namnda: [...document.querySelectorAll('.vy a[href*="/item="]')].filter((a) => !a.closest("#jagsvar")).map((a) => ({ namn: a.dataset.namn ?? a.textContent, id: itemId(a.href), lank: avsnitt(a) })),
});
texter = [...document.querySelectorAll(".vy :is(p, li, td)")].filter((el) => !el.closest(".huvud, .jag")).map((el) => ({ el, nyckel: sokNyckel(el.textContent) }));
$("#hittat").value ||= valt("hittat", ""); // det som skrevs medan sidan laddade går före
ritaHittat();
// Sist, när allt är renderat: annars hamnar en direktlänk till en rubrik fel när innehållet ovanför växer.
visa();
// Gå tillbaka en gång till efter Safaris scroll, men dra inte tillbaka en läsare som redan scrollar.
addEventListener("load", () => requestAnimationFrame(() => { if (laddar) tillbaka(); laddar = false; }), { once: true });
$("#laddfel").remove();
