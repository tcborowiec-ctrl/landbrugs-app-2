# Overdrevsgården

Appen hed tidligere Landbrugs app 2. Projektet på GitHub og linket til siden har stadig det gamle navn, så links og installerede apps bliver ved med at virke.

En hjemmeside, der giver hurtigt indblik i:

- priser på korn
- priser på gødning
- priser på brugte maskiner
- grøn trepart

Siden skal vise tallene med grafer og billeder, og man vælger emne i dropdown-menuer.

**Se siden:** https://tcborowiec-ctrl.github.io/landbrugs-app-2/

**Status:** Forside, menu, graf og dropdowns virker. Alle fire emner har rigtige tal. Maskintallene er et prisindeks, ikke brugtpriser. Nyheder, EU's priser på korn og gødning og tal for grøn trepart hentes automatisk hver morgen. Tal fra Danmarks Statistik hentes af din egen pc, automatisk eller med et dobbeltklik, se "Opdater tallene".

## Teknik

Almindelig HTML, CSS og JavaScript uden byggetrin. Graferne laves med Chart.js 4.6.4, som hentes fra jsDelivr første gang, siden åbnes. Åbnes `index.html` direkte fra mappen uden internet, vises tallene i en tabel i stedet for grafer. Der skal ikke installeres andet end en browser.

Alt på siden kan ses af dem, der åbner den. Læg derfor aldrig nøgler eller adgangskoder i koden.

## Sådan starter du projektet

Dobbeltklik på `index.html`. Siden åbner i din browser og kræver ingen installation.

## Mapper og filer

Findes nu:

| Fil | Indhold |
|-----|---------|
| `README.md` | Beskrivelse af projektet |
| `AGENTS.md` | Regler for alle AI-modeller |
| `CLAUDE.md` | Henviser Claude Code til `AGENTS.md` |
| `ROADMAP.md` | Opgaver og status |
| `DATAKILDER.md` | Hvor tallene kommer fra, og hvordan de må bruges |
| `AI-opsaetning.md` | Den oprindelige startprompt. Reglerne i `AGENTS.md` er de gældende |
| `.gitignore` | Filer, der ikke må komme på GitHub |
| `index.html` | Hele siden: forside og de fire emner |
| `css/style.css` | Farver, skrift og layout |
| `js/menu.js` | Dropdown-menuen, og hvilket emne der vises |
| `js/graf.js` | Fælles graf med dropdowns, nøgletal og tabel til alle emner |
| `js/tilbud.js` | Felt til egne tilbud på korn og NPK. Gemmes kun i brugerens browser |
| `js/frister.js` | Huskelisten på forsiden |
| `js/nyheder.js` | Nyhederne på forsiden |
| `js/app.js` | Installation og deling af appen, og besked når internettet mangler |
| `sw.js` | Gemmer siden på telefonen, så appen virker uden internet |
| `app.webmanifest` | Appens navn, ikon og farver |
| `data/nyheder.js` | Overskrifter, dato og link. Skrives af scriptet, ret den ikke i hånden |
| `data/frister.js` | Frister og forbud til huskelisten, med kilde til hver |
| `js/beregner.js` | Beregner til afregning. Tallene gemmes kun i brugerens browser |
| `data/afregning.js` | Satser hos DLG, Lantmännen Agro og DLF for høst 2026 |
| `data/korn-uge.js` | Danske ugepriser på korn fra EU, omregnet til kroner |
| `data/korn-gaard.js` | Salgspris på korn og raps ab gård fra Danmarks Statistik, månedligt fra januar 2025 |
| `data/korn.js` | Kornpriser fra Danmarks Statistik, januar 2005 til oktober 2026 |
| `data/saasaed.js` | Såsædspriser fra Danmarks Statistik, årligt 2020-2025 |
| `data/goedning-eu.js` | Gødningspriser i EU, månedligt fra januar 2019 |
| `data/goedning-dk.js` | Dansk prisindeks for gødning, kvartalsvist fra 2020 |
| `data/maskiner.js` | Prisindeks for maskiner fra Danmarks Statistik, kvartalsvist fra 2020 |
| `data/trepart.js` | Antal projekter i grøn trepart fra MARS. Mål, hektar og datoer står direkte i `index.html` |
| `.github/workflows/daglig-opdatering.yml` | Kører scriptet på GitHub hver morgen |
| `Opdater tal.cmd` | Dobbeltklik for at hente nye tal på din egen pc |
| `Automatisk hentning.cmd` | Dobbeltklik for at slå daglig hentning fra Danmarks Statistik til eller fra på din egen pc |
| `vaerktoejer/opdater.ps1` | Scriptet, som henter og kontrollerer tallene |
| `vaerktoejer/automatisk-hentning.ps1` | Henter tal fra Danmarks Statistik og lægger dem på GitHub |
| `billeder/` | Egne tegninger (SVG) og appens ikoner (PNG), som vi frit må bruge |

## Opdater tallene

GitHub henter nyheder, EU's ugepriser på korn, EU's gødningspriser og tal for grøn trepart hver morgen omkring kl. 5-6 og lægger dem på siden. Din pc behøver ikke være tændt.

Tal fra Danmarks Statistik (korn, såsæd, dansk gødningsindeks og maskiner) kan ikke hentes fra GitHub. De skal hentes på din egen pc, se nedenfor.

Vil du starte den selv: Åbn projektet på GitHub, vælg fanen Actions, "Daglig opdatering" og "Run workflow". Et rødt kryds betyder, at mindst én kilde ikke kunne hentes. De gamle tal fra den kilde bliver så stående, og resten opdateres stadig.

### Automatisk på din egen pc

Dobbeltklik på `Automatisk hentning.cmd`, og skriv TIL. Så henter pc'en tal fra Danmarks Statistik hver dag kl. 12 og lægger nye tal på hjemmesiden. Var pc'en slukket, sker det, når den er tændt igen, og du er logget ind. Dobbeltklik igen for at slå det fra.

- Projektmappen bliver ikke ændret. Tallene hentes i en midlertidig kopi og pushes direkte til main.
- Ser et tal usædvanligt ud, bliver det ikke lagt på siden.
- Resultatet står i `vaerktoejer/automatisk-hentning.log`. Er der ikke hentet tal i over en uge, viser pc'en en besked.
- Flytter du projektmappen, så dobbeltklik på filen igen, og tryk Enter.

### Med et dobbeltklik

Er den automatiske hentning slået fra, så gør det én gang om måneden for at få nye tal fra Danmarks Statistik.

1. Dobbeltklik på `Opdater tal.cmd`. Den kræver internet og tager normalt under et minut.
2. Læs, hvad der står i vinduet. Grønt betyder, at tallene er hentet og kontrolleret. Rødt betyder, at de gamle tal er beholdt.
3. Åbn siden, eller tryk F5.
4. Bed en AI-model om at "gemme de nye tal på GitHub". Startfilen gemmer kun på din egen pc. Når tallene er på GitHub, kommer de på hjemmesiden efter et par minutter.

Kornpriser og EU's gødningspriser kommer hver måned, de danske indeks for gødning og maskiner hvert kvartal, og såsæd i april.

Det her skal rettes i hånden, fordi det ikke er tal fra en database:

- huskelisten på forsiden (`data/frister.js`). Gennemgå den mindst hver tredje måned, og ret datoen `tjekket`. Ellers viser siden en advarsel
- satserne i beregneren (`data/afregning.js`). Gennemgå dem hver sommer, når de nye høstbetingelser kommer. Efter 30. juni 2027 viser siden en advarsel
- datoerne under grøn trepart, og om CO2e-afgiften på husdyr er blevet vedtaget
- links til Maskinbladet, Mascus og Klaravik
- traktorsøgningen (mærker, pris og årgang står i linkene i `index.html`)

Til AI-modeller: Scriptet er `vaerktoejer/opdater.ps1`. En ny vare skal tilføjes både i datafilen og i scriptets liste med koder. Test på en kopi med `-Rod <mappe>`. Den daglige kørsel pusher til main, så hent altid ændringer med `git pull --ff-only`, før du starter. Ordene, der udvælger nyheder, står i trinnet "Nyheder".

## Siden som app

Send linket til siden. Modtageren åbner det på telefonen og finder "Få siden som app" nederst på forsiden. På Android er der en knap til at installere, hvis browseren understøtter det. På iPhone vælger man "Føj til hjemmeskærm" i Safari.

Appen henter de nyeste tal, når den åbnes. Uden internet viser den de tal, der sidst blev hentet. Tilbud, man har gemt i Safari, følger ikke med over i appen på iPhone.

Til AI-modeller: `sw.js` finder selv filerne i `index.html`, så nye filer kræver ikke andet. Det kan kun testes via en server eller den rigtige side, ikke ved at dobbeltklikke på `index.html`.

## Dine egne tilbud

Øverst under Korn og Gødning kan du skrive de tilbud, du får. Siden viser det nyeste tilbud, og om prisen er steget eller faldet siden det forrige.

Tilbuddene gemmes kun i den browser, du bruger. De kommer ikke på GitHub, og de følger ikke med fra telefon til computer. De forsvinder, hvis du rydder browserens data.

## Beregneren

Under Korn kan du regne ud, hvad du får efter vand, tørring, rensning, kvalitet, lager og fragt. Prisen er udfyldt med dit nyeste tilbud. Har du ikke skrevet et, bruges EU's ugepris, og for raps gennemsnittet ab gård. Beregningen er vejledende.

## Sådan tilføjer du en ny graf

1. Lav en fil pr. emne. Brug `data/korn.js` som eksempel. Formatet er beskrevet øverst i `js/graf.js`. Husk kilde og datoer. Er tallene opdigtede, så skriv `test: true`, så siden viser en advarsel og et vandmærke.
2. Indlæs filen i `index.html`. Rækkefølgen er Chart.js, data, `js/menu.js` og til sidst `js/graf.js`.
3. Sæt grafen ind i `index.html` med `<div class="graf" data-graf="korn"></div>`, hvor `korn` er navnet på dine data.

Tallene gemmes som JavaScript-filer, så siden kan åbnes uden en server.

## Siden på nettet

Siden ligger på GitHub Pages og kan ses af alle. Alt, der pushes til main, kommer automatisk på nettet efter et par minutter, så test først.

Projektet på GitHub er også offentligt. Alle kan læse koden, roadmappen og historikken. Skriv derfor aldrig private oplysninger i filer eller commit-tekster.

Sådan tages siden af nettet: Åbn projektet på GitHub, vælg Settings og derefter Pages, og vælg "Unpublish site". Projektet gøres privat igen under Settings, General, "Change visibility".

## Samarbejde

- Regler for AI-modeller: [AGENTS.md](AGENTS.md)
- Opgaver: [ROADMAP.md](ROADMAP.md)
