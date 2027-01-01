# WoW Forever-ritningen

## Syfte

Privat samlingssida för oss som börjar spela WoW: Forever (släpp 5 november 2026 kl. 00:00 svensk tid). Live på `https://buildapp.se/wow/`, med `noindex, nofollow`, utan länk från buildapp.se och utan rad i dess sitemap. Ingen inloggning: sidan är olistad, inte hemlig.

## Innehåll

Nio vyer, en i taget via länkar med `#`: Roadmap ("Här är du nu", tidslinje, main och alts), Mage 53 till 60 (grindplatser, föremål, enchants, förbrukning; data i `site/grind.js`), Missa inte, Köp och sälj (tabell per nivå, tillverkning, malm, Gantt-schema, arbitrage), Mål, Karaktärer, Dungeons, Legacy, Addons. "Här är du nu" visar för vald karaktär och nivå vad som gäller nu, dungeons, utrustning (Mage, Warrior och Hunter har listor), det som öppnats de senaste fem nivåerna och nästa steg. Med "Ihop med" (Hunter och en av Patriks karaktärer, båda nivåerna) visas överst ett kort för två: dungeons som passar båda, vad var och en kan få där, föremål som står i bådas listor och råd för paret. Kortet ersätter då dungeonlistan för en, utom när ingen dungeon passar båda. Överst på Roadmap ligger "Hittat något?": skriv ett föremål, så står det vad ni gör med det (behåll åt vem, lägsta pris, material till vilket yrke). Rutan läser bara det som redan står på sidan (`BOE`, `PLAN`, `RECEPT`, utrustningslistorna, dungeontabellen, yrkestabellerna i Mål och övriga föremålslänkar); indexet och domarna finns i `site/logik.js` (`foremalsindex`, `dom`), och nivåerna kommer från "Här är du nu". Saknas ett kort letar den i sidans texter och länkar dit (`namnsI`). Det skrivna ligger i `sessionStorage` som de andra valen. Kortet "Kvällens dungeon" visar vad som ska hämtas innan ni går in, grupperat efter stad eller zon, med en bock per quest och karaktär; questerna och givarna står bara i `site/quests.js`, och en dungeon som saknas där får inget val. Kortet "Hos tränaren" säger vad som ska köpas hos klasstränaren på nivån, vad det kostar och vad som går att hoppa över, och minns per karaktär vilken nivå man tränat till; förmågorna och priserna står bara i `site/traning.js` (`TRANING`, undantagen från Methods urval i `ANDA`), och budgetraderna i `PLAN` är samma summor för Magen (testet fäller om de skiljer sig). Kortet "Här levlar du" visar högst tre zoner för nivån, var man landar, vilka dungeon-quests som går att hämta i samma zon och vilken zon som öppnas sedan; "Klar med" sparas per karaktär och flyttar zonen till Avbockade. Zonerna och flygmästarna står bara i `site/zoner.js`. Ordningen (`zonerPa` i `site/logik.js`) är vår egen regel, inte mätt XP: först zoner där ingen är på första eller två sista nivåerna, sedan flest quests för Alliance. Startzonerna kommer efter alla andra (syns på nivå 10). Startzonerna får aldrig "Bäst nu", eftersom rasen avgör var man börjar. Råden för paret står bara i `IHOP` i `site/plan.js`, med källa per rad. Den läser `PHASES`, `PLAN`, `DUNGEONKARTA`, `GEAR`, `HUNTERGEAR` och tabellerna i `index.html`; `HUNTERGEAR` (`site/hunter.js`) är enda källan för Hunterns föremål: kortet "Ditt vapen", tabellen i Karaktärer och Hunter-kolumnen i Dungeons ritas ur den; råden till de andra karaktärerna (`TIPS`) och det som öppnas per nivå (`STEG`) står i `site/plan.js` och upprepar fakta från `index.html`: ändra båda. Text i `site/index.html`, tidslinje och handelslista i `site/plan.js`, Legacy-data och byggen i `site/data.js`, bockarnas sparning i `site/logik.js` (utan DOM, så att testet kan importera den).

## Gruppen

Patrik spelar Gnome Mage med Mining och Engineering, plus bank-alt med Tailoring och Enchanting (hans egna val) och, från 21 november, en Warrior-alt med Mining och Blacksmithing (Patriks besked 26 november; han tänker byta ett yrke senare, Alchemy är på tal). Sambon spelar Hunter med Skinning och Leatherworking. Övriga: Protection Warrior, Priest, Druid och en Warrior som spelar mer sällan. Patrik har också en Rogue-alt med Skinning och Herbalism (11 november). Altplanen under Roadmap visar de fyra som finns i spelordning, sedan förslagen Paladin (fyller den roll som saknas) och Hunter. Legacy räknas per konto, så andras yrken ger inte Patrik poäng.

## Regler för innehållet

Patriks beslut 2026-11-02, ersätter säkerhetsmärkningen och faktakollen i första versionen:

- Sidan säger vad man ska göra. Inga texter om vad någon källa påstått eller vad som inte gick att belägga. Det som inte går att agera på utelämnas.
- Forever är inte Classic. Classic-uppgifter får vara med när de är relevanta och Forever saknar data, märkta "i Classic" (Patriks beslut 2026-11-05). Annars inget Classic-minne utan kontroll mot Forever.
- Tabellen per nivå (`PLAN` i `site/plan.js`) är enda källan för vad som ska göras, köpas och säljas. Typkolumnen har bara Köp, Samla, Spara och Sälj. Den sorteras inte, eftersom nivåordningen är innehållet. Den har antal, maxpris och riktpris. Riktpriset är AH-medianen på wow.gg (EU Alliance PvE) de senaste sju dygnen i `MEDIAN` i `site/plan.js`, maxpriset hälften avrundat nedåt; tidslinjen läser samma tabell. Tillverkning (`RECEPT`), Affärer och Engineering-tabellen räknas på lägsta utköp och ska ha samma dag (sedan 2027-01-02 mittvärdet av dygnets timskanningar, högst sjudygnsmedianen, så att en topp inte blir facit). `kostnad` i `RECEPT` är ett tak när materialen till dagspris kostar mer än AH ger (Mithril Casing, Gyrochronatom, Free Action Potion): Affärer och Engineering-tabellen är HTML, så byts priserna i `RECEPT` måste de räknas om också (testet fäller Bronze Tube och Framework om de skiljer sig).
- Att Mister Graphed säljer mer än Gift of Galloping kommer från tredjepartsguider, inte Wowheads databas. Hela takmodellen vilar på det, så sidan säger åt läsaren att kolla i spelet innan större köp.
- Listan över dyra föremål visar AH-pris (wow.gg EU Alliance PvE, sju dygns median till 2 jan), betapris och var föremålet droppar. Gränsen är halva AH-priset om minst tre är ute (`FA` i `site/plan.js` listar de med färre), annars halva betapriset. Patrik tog bort Classic Era-kolumnen 2026-11-02: den tillförde inget. Gränsen är min egen regel. Föremål ska finnas i Wowheads Forever-databas för att komma med.
- Riktpriser utan betapris är egna uppskattningar: fire-materialen, väskorna och maxpriserna under Graphed-taket.

## Teknik

Statisk sida på GitHub Pages utan byggsteg, förutom att deployen byter `?v=dev` mot commit-id i filadresserna. JS och CSS cachas 4 h och HTML 10 min, så utan versionen möter ny HTML gammal `app.js` och sidan blir tom. Nya filer måste få `?v=dev` där de laddas, och nya moduler en `modulepreload`-rad i `index.html` med samma adress. `node site/test.mjs` (också i Actions) fäller publiceringen om ett Legacy-bygge inte går att köpa enligt grindarna, om summorna inte stämmer, om ett handelspris saknar marginal eller går över Graphed-taket, om `noindex` saknas eller om tankstreck eller Gemini-text smyger sig in. `site/404.html` ersätter GitHub Pages engelska 404 under /wow/ (absoluta adresser, eftersom den visas på alla saknade sökvägar). Testet kör inte `app.js` (den rör DOM:en) men fäller syntaxfel, saknade importer och id:n. Tabellsortering kopierad från `elwyn-dash/public/sortable.js`. Bockar sparas i `localStorage`, per webbläsare, med nyckel efter radens text utan priser och siffror (`bockId` i `site/plan.js`): ändrad formulering tappar bocken, nya priser och nya rader gör det inte. Tar lagringen inte emot en bock säger sidan det. Varor vars säljperiod i `GANTT` är över märks av `passerad` i `site/plan.js`, från dagen efter. Scrolläget sparas i `history.state` av `app.js` (`scrollRestoration` är `manual`), så omladdning och Bakåt behåller platsen. Kvällens bockar har nyckeln `dq-<karaktär>-<quest-id>` (`kvallsbock`), inte `bockId`, och samma quest på flera flyglar är en bock. Zonernas bockar har nyckeln `zon-<karaktär>-<zon-id>` (`zonbock`). Karaktär och nivå i "Här är du nu" ligger i `localStorage` (`wow-forever-jag`, en nivå per karaktär och i `med` vem den spelar ihop med, i `kvall` dess valda dungeon, i `tranat` och `tranatFore` nivån vid senaste och näst senaste besöket hos tränaren, `lasJag` i `site/logik.js`; varje telefon har sina egna) och finns kvar mellan dagarna. Val av rutt, klass, mål och nivå under Dungeons ligger i `sessionStorage` (`valt` i `site/logik.js`) och gäller fliken ut. Laddar inte modulerna visar `stil.css` en ruta om att ladda om efter 6 s. Typsnitten (Barlow, Barlow Condensed, latin) ligger i `site/fonts/` och laddas från `stil.css`, utan preload: preload gjorde FCP 200 ms sämre på Slow 4G.

Kartan använder Wowheads zonbilder direkt från `wow.zamimg.com` (`classicplus/maps/enus/zoom/ID.jpg`), med egna nålar i procent. Slutar bilderna fungera finns koordinaterna kvar i texten. Malmrutterna är förberäknade slingor över Wowheads spawnpunkter (kortaste väg, rak linje): de tar inte hänsyn till terräng.

## Architecture

Statisk sida utan backend; detaljerna står under §Teknik ovan.

```mermaid
graph LR
  USER[Webbläsare]

  subgraph GHA["GitHub Actions vid push till main"]
    TEST[node site/test.mjs]
    VER[?v=dev blir commit-id]
    DEPLOY[Publicera till Pages]
  end

  PAGES[GitHub Pages buildapp.se/wow]

  subgraph SITE["site/"]
    HTML[index.html nio vyer]
    APP[app.js]
    DATA[plan.js, data.js, mage.js, hunter.js, quests.js, traning.js, zoner.js, grind.js och logik.js]
  end

  LS[(localStorage bockar, karaktär och nivå)]
  MAPS[Wowheads zonbilder wow.zamimg.com]

  TEST --> VER
  VER --> DEPLOY
  DEPLOY --> PAGES
  USER --> PAGES
  PAGES --> HTML
  HTML --> APP
  APP --> DATA
  APP --> LS
  APP --> MAPS
```

## Stack

- Frontend: statisk HTML, CSS och vanilla JS, inget ramverk och inget byggsteg
- Kod: JavaScript
- Data: `site/plan.js`, `site/data.js`, `site/quests.js`, `site/traning.js` och `site/zoner.js`, bockar, karaktär och nivå i localStorage, ingen backend
- Tester: `node site/test.mjs`, fäller publiceringen i Actions
- CI: GitHub Actions testar, versionsmärker filadresserna och publicerar vid push till `main`
- Hosting: GitHub Pages, buildapp.se/wow, olistad med noindex

## Audits

- UX: 2026-11-24, warn, 5 av 7 skriptkontroller gröna (2026-11-02: 5 av 6). Kvar: menyn har 8 vyer (Hick, över 7) och platsknapparna i bockraderna är 32 px (`.bock .plats` i stil.css, avståndet klarar WCAG 2.5.8). Kryssrutornas 22 px täcks av etiketten på 44 px. Ingen horisontell scroll i 390 och 1440 px.
- Mutation: 2026-12-23, pass, Stryker 99,17 % på 357 mutanter (2026-12-02: 99,02 % på 306): site/data.js 100 %, site/logik.js 100 %, site/plan.js 98,32 % (87,18 % före testerna 2 december, med `bockId`, `rikt`, `hogst`, `priser` och `mat` som tillkommit sedan sist), site/sortable.js 99,3 %. De tre överlevande är likvärdiga: `* direction` mot `/ direction` i compareValues, `c <= g` i `avrunda` (samma resultat vid exakt 1 g) och den valfria enheten i `bockId`-regexen (siffror blir streck ändå).
- Fart och tillgänglighet: 2026-11-25, pass, live med Playwright i alla åtta vyer, 390 px (4x CPU, Slow 4G) och 1440 px. axe-core 0 fel i alla 16 (före: 1 per vy, h1 saknades och rubriknivå hoppade). CLS Roadmap 390 px 0,23 till 0,003; Missa inte, Köp och sälj och Mål 0,08 till 0,11 kvar av typsnittsbytet (BACKLOG). LCP 390 px 0,94 till 1,44 s, 1440 px 0,12 till 0,40 s, 179 till 224 KB överfört, inga bilder i första vyn. Render-blockerande: bara `stil.css` (före även Google Fonts-CSS:en).
- Preferenser: 2026-11-25, pass med en P3 kvar, headless Playwright lokalt i alla åtta vyer och 404-sidan. Sidan är bara mörk (`color-scheme: dark`), ingen ljus variant. Reducerad rörelse: mjuk scroll av, inga animationer. 200 % text i 1280 och 390 px och tvingade färger rättade (BACKLOG); kvar: yrkesmatrisen i Legacy, Gantt-axeln i 390 px och två kartnålar vid 200 %.
- WCAG 2.2 AA: 2026-12-23, pass, axe 4.14.0 i alla åtta vyer i 320, 393 och 1280 px plus manuell genomgång: tangentbord (synlig och inte täckt fokus på varje stopp, kartrutan med Enter och Escape), kontrast minst 4,59:1 mot ljusaste rutnätslinjen, reflow i 320 px och textavstånd utan sidscroll (Legacy rättad samma dag). axes enda träff är dungeonkartans täckta markörer (target-size), undantagna eftersom listan under kartan har samma val på 32 px. Kvar vid 200 % text: Gantt-axelns datum och två kartnålar (BACKLOG P3)
- Lighthouse: 2026-12-23, pass, median av tre mobilkörningar live: prestanda 97, tillgänglighet 100, best practices 100. SEO 63 bara för att sidan är `noindex` med flit
- Headers: 2026-12-23, pass, 6 av 6 på buildapp.se/wow, Observatory B+ på buildapp.se. Svarets CSP saknar `script-src`, sidans egen `<meta>`-CSP har den
- TLS: 2026-12-23, pass, SSL Labs A+ på buildapp.se (alla fyra adresserna), HSTS 180 dagar
- internet.nl: 2026-12-23, warn, webb 73 % på buildapp.se: DNSSEC saknas, HSTS under ett år, äldre chiffer och SHA-1 vid nyckelutbyte, CAA saknas. Allt sitter i Cloudflare-zonen, inget i det här repot
- Markup: 2026-12-23, warn, html-validate på svaret och på renderad sida: 20 bockrader har en platsknapp inne i sin `<label>` (BACKLOG P3), inga andra fel, 0 trasiga interna länkar, okänd sökväg ger 404. W3C:s validator kräver en webbläsarkontroll och kördes inte
- npm audit: 2026-12-23, n/a, `package.json` har inga beroenden
- Dependabot: 2026-12-23, pass, 0 öppna larm (larmen påslagna samma dag, de var av)
- Secrets: 2026-12-23, pass, gitleaks 0 fynd i 126 commits och i arbetskopian
- Actions: 2026-12-23, pass, zizmor 0 high, 0 medium, 0 low
- OG image: 2026-12-23, n/a, olistad `noindex`-sida, Open Graph utelämnat med flit (2026-11-25)
- Git history: 2026-12-23, warn, publikt repo, alla 126 commits sökta: inga efternamn, adresser, telefonnummer eller privata e-postadresser (commits har GitHubs noreply). Ägarens förnamn står i dokumenten och "sambon" utan namn
- OWASP Top 10: 2026-12-23, pass, all egen kod läst i sin helhet, ingen live-provning: 0 fynd. Injektion (A03): `innerHTML` får bara repots egen data, `#` i adressen går bara till `getElementById`, sparade bockar läses bara som av eller på. Konfiguration (A05): CSP utan inline-skript, låst av testet. Leveranskedja (A08): alla actions pinnade till SHA, inga beroenden. Inloggning, åtkomst och server finns inte
