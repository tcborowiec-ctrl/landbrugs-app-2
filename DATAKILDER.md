# Datakilder

Undersøgt 29. december 2026 (opgave 1.1). "Testet" betyder, at vi har hentet rigtige tal fra kilden. Tallene hentes med `vaerktoejer/opdater.ps1`.

## Overblik

| Emne | Kilde | Opdateres | Må vi bruge tallene? | Testet |
|------|-------|-----------|----------------------|--------|
| Korn, måned | Danmarks Statistik, LPRIS10 | Månedligt, ca. 1½ måned bagud | Ja, med kildeangivelse | Ja |
| Korn ab gård, måned | Danmarks Statistik, LPRIS11 | Månedligt, ca. 1½ måned bagud | Ja, med kildeangivelse | Ja |
| Korn og NPK, dagligt | **Ingen fri kilde fundet** | - | - | - |
| Korn, uge | EU's Agri-food Data Portal | Ugentligt, ca. 1-2 uger bagud | Ja, med kildeangivelse | Ja |
| Såsæd | Danmarks Statistik, LPRIS38 | Årligt, i april | Ja, med kildeangivelse | Ja |
| Gødning, Danmark | Danmarks Statistik, LPRIS38 og LPRIS22 | Årligt (pris) og kvartalsvis (indeks) | Ja, med kildeangivelse | Ja |
| Gødning, EU | EU's Agri-food Data Portal | Månedligt | Ja, med kildeangivelse | Ja |
| Brugte maskiner | **Ingen fri kilde til rigtige priser fundet** | - | Mascus: nej. Klaravik: spørg først | - |
| Maskiner, prisudvikling | Danmarks Statistik, LPRIS22 (indeks) | Kvartalsvis | Ja, med kildeangivelse | Ja |
| Grøn trepart, tal | MARS (statens system) | Løbende | Offentligt tilgængeligt, men vilkår ikke fundet | Ja |
| Grøn trepart, tekst | mgtp.dk og aftaleteksterne | Ved nyheder | Skriv selv, og link til kilden | Læst |

## Korn

### Danmarks Statistik, LPRIS10 (hovedkilde)
- Tabel: https://www.statistikbanken.dk/lpris10
- API: `POST https://api.statbank.dk/v1/data` (ingen nøgle). Siden kan hente direkte fra browseren.
- Periode: januar 2005 til oktober 2026. Oktober blev offentliggjort 15. december 2026.
- Enhed: kr. pr. 100 kg. Brug `ENHED` = `320` (løbende priser).
- Koder i `PRODUKT`: 1000 hvede, 1005 rug, 1010 byg, 1011 maltbyg, 1015 havre, 1020 triticale, 1025 raps.
- Eksempel, oktober 2026: hvede 151, byg 146, raps 378.
- Pas på: `..` betyder, at tallet mangler. Maltbyg står som 0 i 2005-2021, men det betyder også "intet tal". Rigtige tal for maltbyg starter i januar 2025. Triticale mangler i mange måneder efter 2021.
- De seneste måneder er foreløbige. Hent derfor hele serien igen ved hver opdatering, ikke kun den nyeste måned.
- Ekstra: KAPIT1 har kapitelstakster for byg og hvede pr. landsdel, årligt fra 1985.

### Danmarks Statistik, LPRIS11 (salgspris ab gård, opgave 4.1)
- Tabel: https://www.statistikbanken.dk/lpris11. Samme API som LPRIS10, `ENHED` = `320`, kr. pr. 100 kg. Tal fra januar 2025.
- Koder i `PRODUKT` (konventionel): 1036 hvede, 1042 rug, 1046 byg, 1052 maltbyg, 1122 raps.
- "Ab gård" står hos Farmtal Online (SEGES), som viser de samme tal afrundet og henviser til LPRIS11: https://farmtalonline.dlbr.dk
- Raps mangler i flere måneder. Tabellen skelner ikke mellem vinter- og vårafgrøder.
- Tallene afviger lidt fra LPRIS10, fx rug i oktober 2026: 129,5 mod 134. Vi har ikke fundet en forklaring fra Danmarks Statistik.

### Daglige priser (opgave 4.2)
- Vi fandt ingen fri, daglig kilde til den pris, landmanden får, eller til NPK. Undersøgt 29. december 2026.
- **Beslutning (ejeren, 29. december 2026):** Ejeren skriver selv sine tilbud i et felt på siden.
- DLG viser børspriser (MATIF) på hvede og raps på https://www.dlg.dk/Marken/afgroeder. Det er ikke afregningspriser, og vi har ikke undersøgt, om de må gengives.

### Afregningsbetingelser (opgave 4.8)
- DLG, Høsten 2026: https://ipaper.ipapercms.dk/DLG/dlg/hoest/hoestbetingelser/
- Lantmännen Agro 2026: https://www.lantmannenagro.dk/siteassets/media/afregningsbetingelser-2026---lantmannen-agro.pdf
- DLF, raps 2026: https://dlf.com/Files/Files/_Websites/DLF.dk/Raps-og-proteinafgr%C3%B8der/DLF-H%C3%B8stinformation-2026.pdf
- Læst 30. december 2026. Kun satserne er brugt, teksterne er ikke kopieret. Vores tolkninger står på siden under "Sådan er der regnet".

### EU, ugepriser (opgave 4.7)
- Vises på siden og hentes hver dag. Omregnes med Den Europæiske Centralbanks månedskurs: https://data-api.ecb.europa.eu/service/data/EXR/M.DKK.EUR.SP00.A
- API'et giver altid omkring fem år, uanset årstallet. Scriptet beholder de uger, der falder ud. Enkelte uger findes to gange, og så bruges den nyeste.
- API: `https://api.tech.ec.europa.eu/agrifood/api/cereal/prices?memberStateCodes=DK&years=2026` (ingen nøgle)
- Enhed: euro pr. ton. Skal omregnes, hvis tallene vises sammen med LPRIS10.
- Vælg ét prisled (`stageName`), fx "Rendu Port - Delivered". Bland dem ikke.
- Pas på: prisen er tekst med komma (`€211,30`), og `€,00` skal behandles som manglende tal. Svaret havde flere uger, end ét år kan indeholde, så filtrér selv på dato.
- Browseren må ikke hente direkte (ingen CORS). Tallene skal hentes med et script og gemmes i `data/`.

## Såsæd

- Tabel: https://www.statistikbanken.dk/lpris38. Samme API som LPRIS10, `ENHED` = `320`.
- Årlige priser 2020-2025 i kr. pr. 100 kg. De seneste to år er foreløbige. Der findes ingen månedspriser i tabellen.
- Koder i `PRODUKT`: 1380 vinterhvede, 1385 vårhvede, 1390 vinterrug, 1392 hybridrug, 1395 vinterbyg, 1400 vårbyg, 1405 havre, 1410 majs, 1420 ærter, 1425 raps.
- Ikke vist på siden: 1430-1445 kløver og græsfrø, og 1450 roefrø (kr. pr. unit, en anden enhed).

## Gødning

### Danmarks Statistik
- LPRIS38: årlige priser i kr. Nye produktgrupper fra 2025, så 2025 kan ikke sammenlignes direkte med tidligere år. Koder fra 2025: 1486 N, 1488 NS 27 %, 1492 NS 24-26 %, 1494 flydende, 1496 P, 1498 K, 1506 NPK. Enheden står ikke på de nye grupper (de gamle er kr. pr. 100 kg). Tjek det i opgave 2.2.
- LPRIS22: kvartalsvist prisindeks fra 2020 (2020 = 100). Koder: 0375 gødning i alt, 0385 kvælstof, 0395 kalium, 0415 NPK. Gødning i alt lå på 174 i 3. kvartal 2026. **Databrud:** ny metode fra 1. januar 2025, så tal fra 2025 og frem kan ikke sammenlignes direkte med tidligere år. Det skal fremgå af siden.

### EU, månedspriser
- API: `https://api.tech.ec.europa.eu/agrifood/api/fertiliser/prices?years=2026` (ingen nøgle, ingen CORS)
- Periode: 2019 til november 2026. Kun kvælstof (N), fosfor (P) og kalium (K), og kun for EU samlet, ikke Danmark.
- Enhed: euro pr. ton. Prisen er pr. ton vare, ikke pr. ton rent næringsstof. EU beskriver tallene som priser på almindelige gødningsprodukter, samlet efter næringsstof (https://agridata.ec.europa.eu/extensions/API_Documentation/fertiliser.html), men skriver ikke direkte "pr. ton vare". Vi har konkluderet det ved at sammenligne med EU's produktpriser for september-november 2023: urea 439, DAP 618 og MOP 417 euro pr. ton mod API'ets N 375, P 548-598 og K 405-418.

**Vist på siden (opgave 2.2):** Begge dele i hver sin graf. LPRIS38 er ikke vist, fordi de nye gødningsgrupper kun har ét år.

**Oprindeligt forslag:** Vis EU's månedspriser som graf og det danske indeks ved siden af. Skriv tydeligt, hvad der er EU, og hvad der er Danmark.

## Brugte maskiner

Vi fandt ingen fri kilde med rigtige priser på brugte maskiner i Danmark.

- **Mascus: må ikke bruges.** Vilkårene forbyder automatisk indsamling og nævner direkte brug af annoncedata i prisværktøjer og dashboards. Se https://www.mascus.com/general-terms
- **Klaravik: uafklaret.** Købsvilkårene nævner ikke genbrug af priser. Det er ikke en tilladelse, så spørg dem først (info@klaravik.dk).
- **Maskinbladet: kun links.** Vi har ikke fundet vilkår, der giver lov til at kopiere annoncer.
- **Danmarks Statistik, LPRIS22: må bruges.** Prisindeks pr. kvartal: 0615 traktorer, 0580 markmaskiner, 0585 jordbehandling, 0590 høstmaskiner. Metodeskiftet i 2025 gælder kun gødning, ikke maskiner. Traktorer står til 132 i 2. kvartal 2025 mod 119 og 120 i kvartalerne omkring. Tallet er vist uændret med en note. Det viser prisudvikling, ikke hvad en bestemt maskine koster, og må ikke kaldes brugtpriser.

**Beslutning (ejeren, 29. december 2026):** Vis indekset som graf, og link til Mascus og Klaravik. Det er lavet i opgave 2.3. Maskinbladet kom til i opgave 4.5.

**Traktorsøgning (opgave 4.5):** Filtrene står i selve linkene i `index.html`: mærke, pris og årgang. Hverken Maskinbladet eller Mascus har et filter på timer. Maskinbladet har både "Case" og "Case IH" som mærke.

Fravalgt indtil videre: at spørge Klaravik om lov til at vise auktionspriser, og at ejeren selv indtaster priser.

Billeder: brug egne billeder eller billeder med fri licens. Tag dem ikke fra annoncer.

## Grøn trepart

### Tal: MARS
- Side: https://mars.sgav.dk (Styrelsen for Grøn Arealomlægning og Vandmiljø)
- Mål: `https://mars.sgav.dk/api/status/metadata`
- Status pr. kommune: `https://mars.sgav.dk/api/status/municipality` (ca. 4 MB, hent med script)
- Udvikling: `https://mars.sgav.dk/api/status/projects/history?fromYear=2025&fromQuarter=1&toYear=2026&toQuarter=4`. Tal findes fra 3. kvartal 2025.
- Nationale mål: 250.000 ha ny skov, 140.000 ha lavbund mv. og 12.776 ton mindre kvælstof.
- Eksempel, 4. kvartal 2026 (ikke afsluttet): 155 projekter er anlagt.
- Tallene under "Så langt er vi" er regnet ud fra `municipality`: læg `nitrogenReductionT`, `extractionEffortHa` og `afforestationEffortHa` sammen for alle projekter i alle kommuner, delt efter `projectStatus` (6 = forundersøgelse, 10 = etablering, 15 = anlagt). 29. december 2026: skov 0 / 2.927 / 776 ha, lavbund 87.114 / 28.278 / 735 ha, kvælstof 7.247 / 739 / 35 ton. Antal projekter pr. status passer med `history` (1.067 / 906 / 155). Permanent ekstensivering (ca. 52 ton kvælstof) er ikke talt med.
- Pas på: vi fandt hverken dokumentation eller vilkår for API'et. Det kan ændre sig uden varsel. Ejeren har 29. december 2026 valgt at vise tallene med kilde, selv om vilkårene er uklare. Siger styrelsen nej, skal tallene fjernes.

### Tekst
- Ministeriet hedder nu Ministeriet for Natur og Dyrevelfærd. Overblik: https://www.mndv.dk/groent-danmark/om-den-groenne-trepart
- Aftalen, juni 2024: https://www.mndv.dk/Media/638785917985994718/aftale-om-et-groent-danmark.pdf
- Implementering, november 2024: https://www.mndv.dk/Media/638785917786254152/aftale_om_implementering_af_et_groent_danmark_endelig.pdf
- CO2e-afgift på husdyr ifølge aftalen: 300 kr. pr. ton i 2030, stigende til 750 kr. i 2035. Med 60 % bundfradrag svarer det til 120 og 300 kr. (2022-priser).
- Afgiften er **aftalt, men vi fandt ingen vedtaget lov**. Ifølge https://gransk.nu/landbrug/ var der intet lovforslag pr. 28. oktober 2026. Tjekket igen 29. december 2026 i Folketingets åbne data (https://oda.ft.dk): intet lovforslag i 2026-27 med husdyrafgiften i titlen.
- Gødskningsloven (L 5) blev vedtaget 3. september 2026 og er lov nr. 759 af 8. september 2026. Den træder i kraft 1. januar 2027 (§ 57), men gælder ikke for planperioden 2026-2027. Se https://www.retsinformation.dk/eli/lta/2026/759

## Frister og regler (opgave 4.4)

- Lovteksten kan læses som XML ved at sætte `/xml` efter adressen, fx https://www.retsinformation.dk/eli/lta/2026/1405/xml. Lav kun få opslag ad gangen, ellers afviser siden dem.
- Læst 29. december 2026: BEK 1405/2026 (gødning og jordbearbejdning 2027), BEK 1231/2026 (markregulering 2027), BEK 1232/2026 (udlednings- og gødningsregnskab 2027), BEK 1234/2026 med ændring i 1474/2026 (konditionalitet 2027), BEK 673/2026 (efterafgrøder 2026/27), BEK 654/2026 og 1018/2025 (gødningsregnskab) og BEK 1616/2025 (sprøjtejournal).
- **Mangler:** Den endelige bekendtgørelse om ansøgninger i Tast selv for 2027. Datoerne for Fællesskema 2027 er fra styrelsens nyhed om udkastet 22. oktober 2026, og det står på siden.
- I 2027 er fristen for at indberette forårsgødskning 1. oktober. Styrelsen forventer 10. september i 2028.
- Listen dækker det, der er relevant for korn, raps og husdyrgødning. Regler for majs, kartofler og roer er udeladt.

## Nyheder (opgave 4.3)

- **sgav.dk:** https://www.sgav.dk/alle-nyheder har dato, emne ("Landbrug") og link. RSS-feedet er https://www.sgav.dk/handlers/DynamicRss.ashx. Det har alle slags sider med, så vi tager kun links under `/alle-nyheder/nyheder/`. `robots.txt` tillader adgang.
- **Ministeriernes pressemeddelelser:** RSS fra Via Ritzau, `https://via.ritzau.dk/rss/releases/latest?publisherId=` med 13562216 (Natur og Dyrevelfærd) og 13560422 (Miljø). Numrene kan ændre sig, når ministerier skifter navn.
- Vi viser kun overskrift, dato, kilde og link. Nyhederne udvælges efter ord om markbrug i `opdater.ps1`, så en vigtig nyhed kan mangle.
- **LandbrugsAvisen: må ikke bruges.** De accepterer ikke gentagen brug af dybe links. Se https://landbrugsavisen.dk/ophavsret
- **Maskinbladet:** har et RSS-feed på https://www.maskinbladet.dk/rss. Vilkår for genbrug er ikke fundet, så vi linker kun til forsiden. Det samme gør vi med Effektivt Landbrug.

## Sådan angiver vi kilden

- Danmarks Statistik (svarer til CC BY 4.0): "Kilde: Danmarks Statistik, statistikbanken.dk/lpris10". Har vi regnet på tallene, skriver vi "Egne beregninger baseret på tal fra Danmarks Statistik". Logoet må ikke bruges. Se https://www.dst.dk/da/presse/kildeangivelse
- EU (CC BY 4.0, medmindre andet er angivet): "Kilde: Europa-Kommissionen, Agri-food Data Portal". Skriv, hvis tallene er ændret eller omregnet. Se https://commission.europa.eu/legal-notice_en
- MARS: "Kilde: MARS, Styrelsen for Grøn Arealomlægning og Vandmiljø", med dato for hentning.
