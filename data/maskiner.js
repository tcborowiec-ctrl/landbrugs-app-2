// Rigtigt prisindeks for maskiner fra Danmarks Statistik, tabel LPRIS22 (TAL 178).
// Hentet med POST til https://api.statbank.dk/v1/data. Koderne står i DATAKILDER.md.
// Det er ikke brugtpriser. Kopiér aldrig priser fra Mascus: deres vilkår forbyder det.
window.LANDBRUGSDATA = window.LANDBRUGSDATA || {};
window.LANDBRUGSDATA.maskiner = {
  enhed: 'indeks, 2020 = 100',
  valgNavn: 'Maskintype',
  kilde: { navn: 'Danmarks Statistik, statistikbanken.dk/lpris22', url: 'https://www.statistikbanken.dk/lpris22' },
  offentliggjort: '2026-11-17',
  hentet: '2026-12-30',
  note: 'Indekset viser, hvor meget prisen har ændret sig siden 2020. Det er ikke priser på brugte maskiner. De seneste kvartaler er foreløbige. Ændringen på et år har vi selv regnet ud.',
  varer: [
    {
      id: 'traktorer',
      navn: 'Traktorer',
      note: 'Tallet for 2. kvartal 2025 (132) skiller sig ud fra kvartalerne omkring det. Det står sådan hos Danmarks Statistik, og vi har ikke ændret det.',
      punkter: [
        ['2020K1', 98], ['2020K2', 101], ['2020K3', 101], ['2020K4', 100],
        ['2021K1', 98], ['2021K2', 96], ['2021K3', 97], ['2021K4', 100],
        ['2022K1', 103], ['2022K2', 107], ['2022K3', 109], ['2022K4', 113],
        ['2023K1', 117], ['2023K2', 118], ['2023K3', 119], ['2023K4', 118],
        ['2024K1', 120], ['2024K2', 118], ['2024K3', 118], ['2024K4', 118],
        ['2025K1', 119], ['2025K2', 132], ['2025K3', 120], ['2025K4', 120],
        ['2026K1', 117], ['2026K2', 118], ['2026K3', 118]
      ]
    },
    {
      id: 'markmaskiner',
      navn: 'Markmaskiner og andet udstyr',
      punkter: [
        ['2020K1', 97], ['2020K2', 102], ['2020K3', 102], ['2020K4', 99],
        ['2021K1', 99], ['2021K2', 100], ['2021K3', 102], ['2021K4', 104],
        ['2022K1', 108], ['2022K2', 110], ['2022K3', 112], ['2022K4', 115],
        ['2023K1', 118], ['2023K2', 118], ['2023K3', 119], ['2023K4', 120],
        ['2024K1', 121], ['2024K2', 122], ['2024K3', 122], ['2024K4', 124],
        ['2025K1', 124], ['2025K2', 124], ['2025K3', 126], ['2025K4', 127],
        ['2026K1', 127], ['2026K2', 127], ['2026K3', 128]
      ]
    },
    {
      id: 'jordbehandling',
      navn: 'Maskiner til jordbehandling',
      punkter: [
        ['2020K1', 100], ['2020K2', 100], ['2020K3', 100], ['2020K4', 101],
        ['2021K1', 101], ['2021K2', 103], ['2021K3', 107], ['2021K4', 110],
        ['2022K1', 114], ['2022K2', 118], ['2022K3', 121], ['2022K4', 124],
        ['2023K1', 131], ['2023K2', 131], ['2023K3', 133], ['2023K4', 133],
        ['2024K1', 136], ['2024K2', 137], ['2024K3', 137], ['2024K4', 138],
        ['2025K1', 139], ['2025K2', 139], ['2025K3', 140], ['2025K4', 141],
        ['2026K1', 143], ['2026K2', 143], ['2026K3', 144]
      ]
    },
    {
      id: 'hoest',
      navn: 'Maskiner til høst',
      punkter: [
        ['2020K1', 91], ['2020K2', 109], ['2020K3', 109], ['2020K4', 92],
        ['2021K1', 92], ['2021K2', 92], ['2021K3', 90], ['2021K4', 92],
        ['2022K1', 96], ['2022K2', 96], ['2022K3', 96], ['2022K4', 97],
        ['2023K1', 97], ['2023K2', 99], ['2023K3', 99], ['2023K4', 97],
        ['2024K1', 99], ['2024K2', 99], ['2024K3', 100], ['2024K4', 101],
        ['2025K1', 100], ['2025K2', 102], ['2025K3', 101], ['2025K4', 102],
        ['2026K1', 101], ['2026K2', 101], ['2026K3', 101]
      ]
    }
  ]
};
