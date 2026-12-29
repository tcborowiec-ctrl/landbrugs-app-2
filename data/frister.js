// Frister og forbud til huskelisten på forsiden (js/frister.js).
// Hver dato er læst i kilden på den dato, der står i "tjekket". Ret "tjekket", når hele listen er gennemgået igen.
//   dato:    fristen, eller den første dag for et forbud
//   slut:    sidste dag. Kun for perioder. Udelades ved en enkelt frist
//   type:    'senest', 'fra' (noget åbner eller bliver tilladt) eller 'periode'
//   note:    valgfri advarsel, fx når den endelige regel ikke er fundet
// Skriv kun frister ind, som er læst i den gældende bekendtgørelse eller på styrelsens egen side.
window.LANDBRUGSDATA = window.LANDBRUGSDATA || {};
(function () {
  const bek = (nr, aar, par) => ({ navn: 'BEK ' + nr + '/' + aar + ', ' + par, url: 'https://www.retsinformation.dk/eli/lta/' + aar + '/' + nr });
  const FAELLES = { navn: 'SGAV, 22. oktober 2026', url: 'https://www.sgav.dk/alle-nyheder/nyheder/2026/okt/nu-er-bekendtgoerelser-for-flere-tilskudsordninger-sendt-i-hoering' };
  const UDKAST = 'Datoen er fra styrelsens udkast. Tjek den i Tast selv.';

  window.LANDBRUGSDATA.frister = {
    tjekket: '2026-12-29',
    punkter: [
      { dato: '2026-10-01', slut: '2027-02-15', type: 'periode', emne: 'Mark', titel: 'Pløj ikke på erosionsjord',
        tekst: 'Gælder marker i kortet "Jorderosionszone", hvis du får landbrugsstøtte. Økologer er undtaget.', kilde: bek(1234, 2026, '§ 7') },
      { dato: '2027-01-01', slut: '2027-07-31', type: 'periode', emne: 'Trepart', titel: 'To sæt kvælstofregler på samme tid',
        tekst: 'Den nye kvælstofregulering gælder fra 1. januar. De gamle regler for 2026/27 gælder stadig til og med 31. juli.',
        kilde: { navn: 'SGAV om den nye kvælstofregulering', url: 'https://www.sgav.dk/groen-trepart/kvaelstofregulering-og-arealomlaegning/kvaelstofregulering' } },
      { dato: '2027-01-31', type: 'senest', emne: 'Gødning', titel: 'Skriv efterafgrøder ned, hvis de ikke blev til noget',
        tekst: 'Gælder efterafgrøder, du har indberettet for 2026/27. Er der varslet kontrol, er det for sent.', kilde: bek(673, 2026, '§ 30') },
      { dato: '2027-02-01', type: 'fra', emne: 'Gødning', titel: 'Gylle og kunstgødning med kvælstof er tilladt igen',
        tekst: 'Fra samme dag må du køre fast gødning ud på sandjord (JB 1-4).', kilde: bek(1405, 2026, '§§ 35 og 40') },
      { dato: '2027-02-01', type: 'fra', emne: 'Mark', titel: 'Sandjord må bearbejdes før vårsæd',
        tekst: 'Gælder JB 1-4. Fodergræs må også pløjes om fra samme dag.', kilde: bek(1405, 2026, '§§ 8 og 11') },
      { dato: '2027-02-01', type: 'fra', emne: 'Støtte', titel: 'Fællesskema 2027 åbner',
        tekst: 'Du søger i Tast selv.', kilde: FAELLES, note: UDKAST },
      { dato: '2027-03-15', slut: '2027-07-31', type: 'periode', emne: 'Mark', titel: 'Klip ikke hegn, buske og træer',
        tekst: 'Gælder buskads og træer på landbrugsjord, som ikke indgår i produktionen, hvis du får landbrugsstøtte.', kilde: bek(1234, 2026, '§ 15') },
      { dato: '2027-03-17', type: 'senest', emne: 'Trepart', titel: 'Søg tilskud til minivådområde',
        tekst: 'Runden er åben fra 17. december 2026. Arealet skal være udpeget på styrelsens kort.',
        kilde: { navn: 'SGAV, 15. december 2026', url: 'https://www.sgav.dk/alle-nyheder/nyheder/2026/dec/nu-kan-du-soege-om-tilskud-til-minivaadomraader' } },
      { dato: '2027-03-31', type: 'senest', emne: 'Gødning', titel: 'Indberet gødningsregnskab for 2025/26',
        tekst: 'Det er også sidste dag for at rette gødningsplanen for 2025/26.', kilde: bek(1018, 2025, '§§ 15 og 16') },
      { dato: '2027-03-31', type: 'senest', emne: 'Sprøjtning', titel: 'Indberet sprøjtejournal for 2025/26',
        tekst: 'Gælder, hvis du sprøjter og dyrker mindst 10 ha landbrugsafgrøder.', kilde: bek(1616, 2025, '§§ 4 og 5') },
      { dato: '2027-04-20', type: 'senest', emne: 'Støtte', titel: 'Send Fællesskema 2027',
        tekst: 'Sidste dag for at sende til tiden. Ændringsforslag til markkort kan sendes til og med 26. april.', kilde: FAELLES, note: UDKAST },
      { dato: '2027-05-01', slut: '2027-07-31', type: 'periode', emne: 'Mark', titel: 'Slå ikke brak',
        tekst: 'Gælder brak, som du bruger i den nye kvælstofregulering.', kilde: bek(1231, 2026, '§ 25') },
      { dato: '2027-05-18', type: 'senest', emne: 'Støtte', titel: 'Send ændringer til Fællesskema 2027',
        tekst: 'Det er også sidste dag for at sende skemaet for sent.', kilde: FAELLES, note: UDKAST },
      { dato: '2027-05-18', type: 'senest', emne: 'Trepart', titel: 'Indberet marker og hovedafgrøder',
        tekst: 'Første frist i det nye udlednings- og gødningsregnskab.', kilde: bek(1232, 2026, '§ 7') },
      { dato: '2027-06-01', slut: '2028-01-31', type: 'periode', emne: 'Mark', titel: 'Pløj ikke fodergræs om',
        tekst: 'Der er undtagelser, fx for økologer og ved omlægning til vinterraps senest 15. august.', kilde: bek(1405, 2026, '§ 11') },
      { dato: '2027-07-31', type: 'senest', emne: 'Gødning', titel: 'Gør gødningslageret op',
        tekst: 'Skriv ned, hvad der ligger på lager den 31. juli. Det skal bruges i regnskabet for 2026/27.', kilde: bek(654, 2026, '§§ 60 og 63') },
      { dato: '2027-09-10', type: 'senest', emne: 'Gødning', titel: 'Indberet gødningsplan for 2026/27',
        tekst: 'Markkort, afgrøder og jordtype efter de gamle regler.', kilde: bek(654, 2026, '§ 15') },
      { dato: '2027-09-10', type: 'senest', emne: 'Trepart', titel: 'Indberet kvælstofvirkemidler',
        tekst: 'Fx efterafgrøder i det nye udlednings- og gødningsregnskab.', kilde: bek(1232, 2026, '§ 7') },
      { dato: '2027-10-01', type: 'senest', emne: 'Trepart', titel: 'Indberet gødning kørt ud fra januar til juli',
        tekst: 'Gælder gødning, du har tildelt fra 1. januar til 31. juli 2027.', kilde: bek(1232, 2026, '§ 14') },
      { dato: '2027-10-01', slut: '2028-01-31', type: 'periode', emne: 'Gødning', titel: 'Kør ikke gylle eller kunstgødning med kvælstof ud',
        tekst: 'På mange marker gælder forbuddet allerede fra høst. Frøgræs på kontrakt må gødes til og med 14. oktober.', kilde: bek(1405, 2026, '§§ 35-37') },
      { dato: '2027-10-01', slut: '2028-02-15', type: 'periode', emne: 'Mark', titel: 'Pløj ikke på erosionsjord',
        tekst: 'Gælder marker i kortet "Jorderosionszone", hvis du får landbrugsstøtte. Økologer er undtaget.', kilde: bek(1234, 2026, '§ 7') }
    ]
  };
})();
