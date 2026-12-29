// Rigtige priser på såsæd fra Danmarks Statistik, tabel LPRIS38 (løbende priser, ENHED 320).
// Hentet med POST til https://api.statbank.dk/v1/data. Koderne står i DATAKILDER.md.
window.LANDBRUGSDATA = window.LANDBRUGSDATA || {};
window.LANDBRUGSDATA.saasaed = {
  enhed: 'kr. pr. 100 kg',
  valgNavn: 'Såsæd',
  kilde: { navn: 'Danmarks Statistik, statistikbanken.dk/lpris38', url: 'https://www.statistikbanken.dk/lpris38' },
  offentliggjort: '2026-04-17',
  hentet: '2026-12-29',
  note: 'Tallene er årlige. De seneste to år er foreløbige og kan blive ændret. Ændringen på et år har vi selv regnet ud.',
  varer: [
    { id: 'vinterhvede', navn: 'Vinterhvede', punkter: [['2020', 307], ['2021', 356], ['2022', 416], ['2023', 401], ['2024', 375], ['2025', 360]] },
    { id: 'vaarhvede', navn: 'Vårhvede', punkter: [['2020', 400], ['2021', 373], ['2022', 433], ['2023', 438], ['2024', 430], ['2025', 410]] },
    { id: 'vinterbyg', navn: 'Vinterbyg', punkter: [['2020', 304], ['2021', 356], ['2022', 412], ['2023', 385], ['2024', 375], ['2025', 375]] },
    { id: 'vaarbyg', navn: 'Vårbyg', punkter: [['2020', 301], ['2021', 327], ['2022', 396], ['2023', 402], ['2024', 413], ['2025', 367]] },
    { id: 'vinterrug', navn: 'Vinterrug', punkter: [['2020', 309], ['2021', 418], ['2022', 627], ['2023', 537], ['2024', 503], ['2025', 416]] },
    { id: 'hybridrug', navn: 'Hybridrug', punkter: [['2020', 972], ['2021', 1040], ['2022', 810], ['2023', 1132], ['2024', 1120], ['2025', 1158]] },
    { id: 'havre', navn: 'Havre', punkter: [['2020', 312], ['2021', 315], ['2022', 398], ['2023', 408], ['2024', 415], ['2025', 382]] },
    { id: 'raps', navn: 'Raps', punkter: [['2020', 16000], ['2021', 16000], ['2022', 22000], ['2023', 23000], ['2024', 22500], ['2025', 21500]] },
    { id: 'majs', navn: 'Majs', punkter: [['2020', 4973], ['2021', 4816], ['2022', 5095], ['2023', 5659], ['2024', 6179], ['2025', 6598]] },
    { id: 'aerter', navn: 'Ærter', punkter: [['2020', 419], ['2021', 425], ['2022', 508], ['2023', 544], ['2024', 479], ['2025', 470]] }
  ]
};
