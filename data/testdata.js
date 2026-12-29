// TESTDATA: alle tal i denne fil er opdigtede og beregnet med en formel.
// Filen slettes, når opgave 2.1, 2.2 og 2.3 har lagt rigtige tal ind.
//
// Sådan ser data for ét emne ud (samme format til rigtige tal, men uden "test: true"):
//   window.LANDBRUGSDATA.korn = {
//     test: true,                      // viser advarsel og vandmærke
//     enhed: 'kr. pr. 100 kg',
//     valgNavn: 'Kornsort',            // teksten over den første dropdown
//     varer: [
//       { id: 'hvede', navn: 'Hvede', punkter: [['2026-09', 142], ['2026-10', 151]] }
//     ]
//   };
// Perioder skrives '2026-10' (måned), '2026K3' (kvartal) eller '2026' (år), ældste først.
// En manglende værdi skrives null. Så får linjen et hul.
window.LANDBRUGSDATA = window.LANDBRUGSDATA || {};

(function () {
  function maaneder(fraAar, antal) {
    return Array.from({ length: antal }, (_, i) =>
      (fraAar + Math.floor(i / 12)) + '-' + String((i % 12) + 1).padStart(2, '0'));
  }
  function kvartaler(fraAar, antal) {
    return Array.from({ length: antal }, (_, i) =>
      (fraAar + Math.floor(i / 4)) + 'K' + ((i % 4) + 1));
  }
  // Bløde bølger, så man kan se, at grafen skifter
  function opdigt(perioder, start, udsving, stigning, forskydning) {
    return perioder.map((periode, i) => [
      periode,
      Math.round(start + stigning * i + udsving * Math.sin(i / 7 + forskydning) + udsving * 0.3 * Math.sin(i / 2 + forskydning))
    ]);
  }

  const md = maaneder(2019, 96);
  const kv = kvartaler(2020, 27);

  window.LANDBRUGSDATA.korn = {
    test: true,
    enhed: 'kr. pr. 100 kg',
    valgNavn: 'Kornsort',
    varer: [
      { id: 'hvede', navn: 'Hvede (testtal)', punkter: opdigt(md, 100, 20, 0.2, 0) },
      { id: 'byg', navn: 'Byg (testtal)', punkter: opdigt(md, 90, 15, 0.1, 2) },
      { id: 'raps', navn: 'Raps (testtal)', punkter: opdigt(md, 300, 50, 0.5, 4) }
    ]
  };

  window.LANDBRUGSDATA.goedning = {
    test: true,
    enhed: 'euro pr. ton',
    valgNavn: 'Gødningstype',
    varer: [
      { id: 'n', navn: 'Kvælstof (testtal)', punkter: opdigt(md, 400, 90, 1, 1) },
      { id: 'p', navn: 'Fosfor (testtal)', punkter: opdigt(md, 600, 70, 0.5, 3) },
      { id: 'k', navn: 'Kalium (testtal)', punkter: opdigt(md, 300, 40, 0.8, 5) }
    ]
  };

  window.LANDBRUGSDATA.maskiner = {
    test: true,
    enhed: 'indeks, 2020 = 100',
    valgNavn: 'Maskintype',
    varer: [
      { id: 'traktorer', navn: 'Traktorer (testtal)', punkter: opdigt(kv, 100, 4, 0.8, 0) },
      { id: 'markmaskiner', navn: 'Markmaskiner (testtal)', punkter: opdigt(kv, 100, 6, 1, 2) },
      { id: 'hoestmaskiner', navn: 'Høstmaskiner (testtal)', punkter: opdigt(kv, 100, 3, 0.2, 4) }
    ]
  };
})();
