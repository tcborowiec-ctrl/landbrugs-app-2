# Roadmap

Status:

- ⬜ ikke startet
- 🔨 i gang
- 👀 klar til test (AI'en er færdig, og ejeren skal prøve det)
- ✅ færdig (kun når ejeren har godkendt)
- ⛔ blokeret (skriv hvorfor i noten)

| Nr. | Opgave | Færdig når | Status | Model | Branch | Note |
|-----|--------|------------|--------|-------|--------|------|
| 1.1 | Find datakilder til alle fire emner | Hvert emne har en kilde, og det er noteret, om vi må bruge tallene, og hvor tit de opdateres | ✅ færdig | Claude Code | main | Se `DATAKILDER.md`. Ingen fri kilde til rigtige brugtpriser, kun prisindeks |
| 1.2 | Byg forsiden med menu og design | Siden åbner i browseren og ser godt ud på mobil og computer | ✅ færdig | Claude Code | main | Hvert emne har en boks med klassen `graf-plads` i `index.html`, hvor graf og dropdown skal ind |
| 1.3 | Lav fælles graf og dropdown med testdata | Grafen skifter, når man vælger noget andet, og testdata er tydeligt mærket | ✅ færdig | Claude Code | main | Grafen er i `js/graf.js`. Se "Sådan tilføjer du en ny graf" i `README.md` |
| 2.1 | Kornpriser | Man kan vælge kornsort og periode og se rigtige priser med kilde og dato | ✅ færdig | Claude Code | main | Tallene er i `data/korn.js` |
| 2.2 | Gødningspriser | Man kan vælge gødningstype og se rigtige priser med kilde og dato | ✅ færdig | Claude Code | main | EU-priser i `data/goedning-eu.js`, dansk indeks i `data/goedning-dk.js`. Nyt felt `brud` i `js/graf.js` viser metodeskift |
| 2.3 | Brugte maskiner | Man kan vælge maskintype og se prisindeks med kilde og dato, et billede, som vi må bruge, og links til Mascus og Klaravik. Det står tydeligt, at indekset ikke er brugtpriser | ✅ færdig | Claude Code | main | Indekset er i `data/maskiner.js`. `data/testdata.js` er slettet, og dataformatet står nu øverst i `js/graf.js`. Mascus må ikke kopieres |
| 2.4 | Grøn trepart | Siden forklarer kort aftalen, vigtige datoer og tal med links til kilder | ✅ færdig | Claude Code | main | Projekttal er i `data/trepart.js`. Mål og hektar står i `index.html` og opdateres af scriptet fra 3.1. Datoerne skal rettes i hånden. Regnemåden står i `DATAKILDER.md` |
| 2.5 | Såsæd | Man kan vælge afgrøde og se rigtige priser på såsæd med kilde og dato på kornsiden | ✅ færdig | Claude Code | main | Tallene er i `data/saasaed.js`. Nye årstal kommer i april |
| 3.1 | Gør det nemt at opdatere tallene | Nye tal kan lægges ind efter en kort vejledning eller hentes automatisk | ✅ færdig | Claude Code | main | Dobbeltklik på `Opdater tal.cmd`. Scriptet er `vaerktoejer/opdater.ps1`. Se "Opdater tallene" i `README.md` |
| 3.2 | Læg siden på nettet | Siden kan åbnes på telefonen via et link, og ejeren har godkendt, hvem der kan se den | ✅ færdig | Claude Code | main | https://tcborowiec-ctrl.github.io/landbrugs-app-2/ Ejeren har valgt, at alle må se siden og koden. Push til main udgiver automatisk |
| 4.1 | Kornpriser ab gård | Man kan se, hvad landmanden får for hvede, rug, raps, foderbyg og maltbyg, med kilde og dato | ✅ færdig | Claude Code | main | Danmarks Statistik, LPRIS11 (månedlig, ikke daglig). Ligger i `data/korn-gaard.js` og opdateres af `opdater.ps1` |
| 4.2 | Daglige priser på korn og NPK | Siden viser dagens pris fra en kilde, vi må bruge, eller ejerens egne tilbud | ✅ færdig | Claude Code | main | Felt til egne tilbud i `js/tilbud.js`, gemmes kun i browseren. Vi fandt ingen fri daglig kilde. Se `DATAKILDER.md` |
| 4.3 | Dagens nyheder på forsiden | Forsiden viser de nyeste vigtige nyheder for landmænd med dato og link | ✅ færdig | Claude Code | main | Officielle nyheder fra SGAV og to ministerier i `data/nyheder.js`. Ordene, der udvælger dem, står i `opdater.ps1`. LandbrugsAvisen må ikke bruges |
| 4.4 | Husk-liste med regler og frister | Forsiden viser de næste frister, hver med kilde til den gældende regel | ✅ færdig | Claude Code | main | Fristerne står i `data/frister.js`. Datoerne for Fællesskema 2027 er fra et udkast og skal tjekkes, når bekendtgørelsen er fundet. Se `DATAKILDER.md` |
| 4.5 | Maskinbladet og traktorsøgning | Man kan åbne Maskinbladet og en færdig traktorsøgning med ejerens kriterier | ✅ færdig | Claude Code | main | Kun links, ingen kopierede annoncer. Timer kan ikke filtreres, så det står som en huskenote |
| 4.6 | Automatisk daglig opdatering | Tal og nyheder hentes hver dag, uden at nogen skal gøre noget | ✅ færdig | Claude Code | main | `.github/workflows/daglig-opdatering.yml`. Danmarks Statistik svarer ikke fra GitHub, så korn, såsæd, dansk gødningsindeks og maskiner hentes stadig med `Opdater tal.cmd` |
| 4.7 | EU's ugepriser på korn | Man kan se de nyeste danske ugepriser på hvede, rug, foderbyg og maltbyg med kilde og dato, og de hentes automatisk | ✅ færdig | Claude Code | main | `data/korn-uge.js`, levering til havn i København. `js/graf.js` kan nu vise uger |
| 4.8 | Beregner til afregning | Man kan se sin pris efter vand, tørring, kvalitet, lager og fragt hos DLG, Lantmännen Agro og DLF, med satser tjekket mod betingelserne for 2026 | ✅ færdig | Claude Code | main | `js/beregner.js` og `data/afregning.js`. Fejl i den gamle beregner er rettet. Satserne skal gennemgås før høst 2027 |
| 4.9 | Siden som app | Man kan installere siden på telefonen, dele den med et link og åbne den uden internet | ✅ færdig | Claude Code | main | Webapp uden appbutik: `sw.js`, `app.webmanifest` og `js/app.js`. Ikke prøvet på en rigtig telefon |
| 4.10 | Nyt navn | Appen hedder Overdrevsgården under ikonet, øverst på siden og ved deling | ✅ færdig | Claude Code | main | Linket, projektets navn og nøglerne i browserens lager er uændrede, så gemte tilbud ikke forsvinder |

## Idéer og fejl

- **I1** 👀 klar til test (Claude Code, main): Tal fra Danmarks Statistik hentes ikke automatisk (se 4.6). De kan evt. hentes af en planlagt opgave på ejerens pc. Note: Ejeren slår det til med `Automatisk hentning.cmd`. Scriptet er `vaerktoejer/automatisk-hentning.ps1`, som kører `opdater.ps1 -KunDst` i en midlertidig kopi og pusher til main. Test mod en lokal kopi med `-Projekt <mappe>` og `-Log <fil>`. Selve den planlagte opgave i Windows er ikke prøvet endnu.
