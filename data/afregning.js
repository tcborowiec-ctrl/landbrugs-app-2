// Satser til beregneren (js/beregner.js) for høst 2026. Tjekket mod firmaernes egne betingelser 30-12-2026.
// Skal gennemgås hvert år, når de nye høstbetingelser kommer. Kr. pr. 100 kg uden moms.
//   toerring: takst pr. påbegyndt 0,5 procentpoint vand over basis (foder 15, malt 14, raps 9)
//   rensning: [urenheder til og med %, takst]. "videre" er tillægget pr. 0,1 % over sidste trin, op til "maks"
//   lager: [lagerleje, svind i %] for hver måned i "maaneder". null betyder, at det ikke kan lade sig gøre
window.LANDBRUGSDATA = window.LANDBRUGSDATA || {};
window.LANDBRUGSDATA.afregning = {
  hoest: 2026,
  tjekket: '2026-12-30',
  udloeber: '2027-06-30',
  maaneder: ['Straks i høsten', 'Oktober', 'November', 'December', 'Januar', 'Februar', 'Marts', 'April', 'Maj', 'Juni'],
  koebere: {
    dlg: {
      navn: 'DLG',
      url: 'https://ipaper.ipapercms.dk/DLG/dlg/hoest/hoestbetingelser/',
      toerring: {
        foder: [3, 4.55, 5.4, 6.2, 7.85, 9.5, 11, 12.65, 14.3, 15.1],
        malt: [5.4, 6.2, 7.4, 8.15, 9.5, 10.25, 11.35, 13.45, 13.75, 14.3, 15.1, 15.85],
        raps: [9.6, 11.55, 13.2, 14.3, 15.4, 16.5, 17.05, 17.6, 18.05, 18.95, 19.95, 20.8]
      },
      rensning: {
        foder: { trin: [[1, 0], [1.1, 2.25]], videre: 0.25, maks: 3.5 },
        malt: { trin: [[0.3, 0], [0.5, 1], [0.9, 1.75]], videre: 0.25, maks: 3.5 },
        raps: { trin: [[1, 0], [2, 3], [3, 6], [100, 8]] }
      },
      friUrenhed: 0,
      analysePrLaes: { foder: 80, malt: 135, raps: 300 },
      hoestgebyr: true,
      lager: [[0, 0], [4, 1], [4, 1], [4, 1], [5.5, 1.3], [7, 1.6], [8.5, 1.9], [10, 2.2], [11.5, 2.5], [11.5, 2.5]]
    },
    lantmannen: {
      navn: 'Lantmännen Agro',
      url: 'https://www.lantmannenagro.dk/siteassets/media/afregningsbetingelser-2026---lantmannen-agro.pdf',
      toerring: {
        foder: [3.5, 5, 5.8, 6.8, 8, 9.4, 11.3, 13.1, 14.9, 16.1],
        malt: [5.1, 6.3, 7.7, 8.9, 9.8, 10.8, 11.6, 13, 14.2, 15.2, 16.2, 17],
        raps: [9.8, 12.1, 13.8, 15, 16.3, 17.5, 18.3, 19.2, 20, 20.8, 21.7, 22.5]
      },
      rensning: {
        foder: { trin: [[2, 0], [100, 2.5]] },
        malt: { trin: [[0.5, 0], [0.9, 1.5]], videre: 0.25, maks: 2.75 },
        raps: { trin: [[0.3, 0], [2, 2], [3, 6], [100, 7.9]] }
      },
      friUrenhed: 2, // foderkorn: intet svind til og med 2 %
      maltKrav: { proteinMin: 8.5, proteinMaks: 12, sorteringMin: 70 },
      lager: [[0, 0], [3.5, 1], [5.25, 1], [7, 1], [8.75, 2], [10.5, 2], [12.25, 2], [14, 2], [15.75, 2], [17.5, 2]]
    },
    dlf: {
      navn: 'DLF',
      url: 'https://dlf.com/Files/Files/_Websites/DLF.dk/Raps-og-proteinafgr%C3%B8der/DLF-H%C3%B8stinformation-2026.pdf',
      toerring: { raps: [10.25, 12.1, 13.5, 14, 15.25, 16.5, 17.3, 17.8, 18.4, 19, 19.8, 20.8, 22, 22] },
      rensning: { raps: { trin: [[0.4, 0], [1.4, 5], [3, 7.5], [7, 8.5], [11.9, 10], [100, 12]] } },
      friUrenhed: 0,
      rensGrundgebyr: 350,
      analyse: { pris: 400, ton: 80 },
      lager: [[0, 0], [0, 0], [0, 0], [0, 0], null, null, null, null, null, null]
    }
  }
};
