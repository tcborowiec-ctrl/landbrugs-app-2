// Rigtige tal for grøn trepart fra MARS (Styrelsen for Grøn Arealomlægning og Vandmiljø).
// Hentet fra https://mars.sgav.dk/api/status/projects/history
// totalApprovedProjects = forundersøgelse, totalAssessedProjects = etablering, totalEstablishedProjects = anlagt.
// Mål og hektar på siden står direkte i index.html. Se DATAKILDER.md.
window.LANDBRUGSDATA = window.LANDBRUGSDATA || {};
window.LANDBRUGSDATA.trepart = {
  enhed: 'projekter',
  valgNavn: 'Hvor langt er projekterne?',
  kilde: { navn: 'MARS, Styrelsen for Grøn Arealomlægning og Vandmiljø', url: 'https://mars.sgav.dk/' },
  hentet: '2027-01-02',
  note: '1. kvartal 2027 var ikke slut, da vi hentede tallene, så tallet kan ændre sig. Ændringen på et år har vi selv regnet ud.',
  varer: [
    {
      id: 'anlagt',
      navn: 'Anlagt (færdige)',
      punkter: [
        ['2025K3', 52], ['2025K4', 59],
        ['2026K1', 80], ['2026K2', 92], ['2026K3', 130], ['2026K4', 155],
        ['2027K1', 155]
      ]
    },
    {
      id: 'etablering',
      navn: 'Godkendt til etablering',
      punkter: [
        ['2025K3', 414], ['2025K4', 429],
        ['2026K1', 617], ['2026K2', 706], ['2026K3', 769], ['2026K4', 906],
        ['2027K1', 906]
      ]
    },
    {
      id: 'forundersoegelse',
      navn: 'Godkendt til forundersøgelse',
      punkter: [
        ['2025K3', 307], ['2025K4', 319],
        ['2026K1', 441], ['2026K2', 609], ['2026K3', 694], ['2026K4', 1067],
        ['2027K1', 1067]
      ]
    }
  ]
};
