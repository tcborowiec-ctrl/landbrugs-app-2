// Fælles graf til alle emner.
// <div class="graf" data-graf="korn"></div> i index.html bliver til dropdowns, nøgletal,
// graf og tabel med tallene fra window.LANDBRUGSDATA.korn.
//
// Sådan ser data for én graf ud:
//   window.LANDBRUGSDATA.korn = {
//     enhed: 'kr. pr. 100 kg',
//     valgNavn: 'Afgrøde',             // teksten over den første dropdown
//     kilde: { navn: '...', url: 'https://...' },
//     offentliggjort: '2026-12-15',    // udelades, hvis kilden ikke oplyser den
//     hentet: '2026-12-29',
//     brud: '2025K1',                  // valgfri: første periode med ny metode
//     note: '...',                     // valgfri tekst om alle tal
//     test: true,                      // kun til opdigtede tal: viser advarsel og vandmærke
//     varer: [
//       { id: 'hvede', navn: 'Hvede', punkter: [['2026-09', 142], ['2026-10', 151]] }   // og evt. note: '...'
//     ]
//   };
// Perioder skrives '2026-12-07' (uge, mandagens dato), '2026-10' (måned), '2026K3' (kvartal) eller '2026' (år), ældste først.
// En manglende værdi skrives null. Så får linjen et hul.
(function () {
  const PERIODER = [
    { navn: 'Seneste år', aar: 1 },
    { navn: 'Seneste 3 år', aar: 3 },
    { navn: 'Seneste 5 år', aar: 5 },
    { navn: 'Seneste 10 år', aar: 10 },
    { navn: 'Alle år', aar: null }
  ];
  const STANDARD_AAR = 3;
  const MD_KORT = ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  const MD_LANG = ['januar', 'februar', 'marts', 'april', 'maj', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'december'];
  const talformat = new Intl.NumberFormat('da-DK', { maximumFractionDigits: 1 });
  const css = (el, navn) => getComputedStyle(el).getPropertyValue(navn).trim();

  function periodeNavn(periode, lang) {
    const uge = /^(\d{4})-(\d{2})-(\d{2})$/.exec(periode);
    if (uge) return (lang ? 'ugen fra ' : '') + Number(uge[3]) + '. ' + (lang ? MD_LANG : MD_KORT)[uge[2] - 1] + ' ' + uge[1];
    const md = /^(\d{4})-(\d{2})$/.exec(periode);
    if (md) return (lang ? MD_LANG : MD_KORT)[md[2] - 1] + ' ' + md[1];
    const kv = /^(\d{4})K(\d)$/.exec(periode);
    if (kv) return kv[2] + (lang ? '. kvartal ' : '. kv. ') + kv[1];
    return periode;
  }
  // '2026-12-15' bliver '15. december 2026'
  const datoNavn = (dato) => Number(dato.slice(8)) + '. ' + periodeNavn(dato.slice(0, 7), true);
  // '2026-10' minus 1 år bliver '2025-10'
  const traekAarFra = (periode, aar) => (Number(periode.slice(0, 4)) - aar) + periode.slice(4);
  // Samme periode året før. For uger er det mandagen 52 uger tidligere.
  const aaretFoer = (periode) => (periode.length === 10
    ? new Date(Date.parse(periode) - 364 * 864e5).toISOString().slice(0, 10)
    : traekAarFra(periode, 1));

  function lav(tag, klasse, tekst) {
    const el = document.createElement(tag);
    if (klasse) el.className = klasse;
    if (tekst) el.textContent = tekst;
    return el;
  }

  function lavDropdown(raekke, id, navn, valg, valgt) {
    const felt = lav('div', 'graf-valg');
    const label = lav('label', '', navn);
    const select = lav('select');
    select.id = id;
    label.htmlFor = id;
    valg.forEach((tekst, i) => select.add(new Option(tekst, i, i === valgt, i === valgt)));
    felt.append(label, select);
    raekke.append(felt);
    return select;
  }

  // Lodret streg ved det punkt, man peger på
  const sigtelinje = {
    id: 'sigtelinje',
    beforeDatasetsDraw(chart) {
      const aktiv = chart.tooltip && chart.tooltip.getActiveElements()[0];
      if (!aktiv) return;
      const { ctx, chartArea } = chart;
      ctx.save();
      ctx.strokeStyle = 'rgba(20, 36, 29, .45)';
      ctx.beginPath();
      ctx.moveTo(aktiv.element.x, chartArea.top);
      ctx.lineTo(aktiv.element.x, chartArea.bottom);
      ctx.stroke();
      ctx.restore();
    }
  };

  // Vandmærke, så testtal også kan kendes på et skærmbillede
  const vandmaerke = {
    id: 'vandmaerke',
    beforeDatasetsDraw(chart, _args, indstilling) {
      if (!indstilling.vis) return;
      const { ctx, chartArea: a } = chart;
      ctx.save();
      ctx.fillStyle = 'rgba(20, 36, 29, .13)';
      ctx.font = '700 ' + Math.min(110, (a.right - a.left) / 5) + 'px ' + css(document.documentElement, '--skrift');
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('TESTTAL', (a.left + a.right) / 2, (a.top + a.bottom) / 2);
      ctx.restore();
    }
  };

  // Stiplet streg, hvor kilden har skiftet metode
  const metodebrud = {
    id: 'metodebrud',
    beforeDatasetsDraw(chart, _args, indstilling) {
      const i = indstilling.indeks;
      if (!(i > 0)) return;
      const { ctx, chartArea: a, scales } = chart;
      const x = (scales.x.getPixelForValue(i - 1) + scales.x.getPixelForValue(i)) / 2;
      ctx.save();
      ctx.strokeStyle = 'rgba(20, 36, 29, .6)';
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(x, a.top);
      ctx.lineTo(x, a.bottom);
      ctx.stroke();
      ctx.fillStyle = css(document.documentElement, '--blaek');
      ctx.font = '14px ' + css(document.documentElement, '--broed');
      ctx.textBaseline = 'top';
      const tilHoejre = x + 90 < a.right;
      ctx.textAlign = tilHoejre ? 'left' : 'right';
      ctx.fillText('Ny metode', x + (tilHoejre ? 8 : -8), a.top + 2);
      ctx.restore();
    }
  };

  function lavGraf(boks) {
    const noegle = boks.dataset.graf;
    const data = (window.LANDBRUGSDATA || {})[noegle];
    boks.replaceChildren();
    if (!data || !data.varer.length) {
      boks.append(lav('p', 'graf-besked', 'Tallene kunne ikke indlæses.'));
      return;
    }

    if (data.test) {
      const advarsel = lav('p', 'graf-test');
      advarsel.append(lav('strong', '', 'Testtal.'), ' Tallene er opdigtede og kommer ikke fra kilden nedenfor.');
      boks.append(advarsel);
    }

    // Vis kun perioder, der er kortere end tallene. Årlige tal vises i fuld længde fra start.
    const allePerioder = data.varer.flatMap((v) => v.punkter.map(([p]) => p)).sort();
    const antalAar = allePerioder[allePerioder.length - 1].slice(0, 4) - allePerioder[0].slice(0, 4);
    const aarlig = allePerioder[0].length === 4;
    const perioder = PERIODER.filter((p) => !p.aar || (p.aar < antalAar && !(aarlig && p.aar === 1)));
    const standard = perioder.findIndex((p) => p.aar === (aarlig ? null : STANDARD_AAR));

    const valg = lav('div', 'graf-valgraekke');
    const vareValg = lavDropdown(valg, noegle + '-vare', data.valgNavn, data.varer.map((v) => v.navn), 0);
    const periodeValg = lavDropdown(valg, noegle + '-periode', 'Periode', perioder.map((p) => p.navn), Math.max(0, standard));

    const tal = lav('div', 'graf-tal');
    tal.setAttribute('aria-live', 'polite');
    const seneste = lav('p', 'graf-seneste');
    const aendring = lav('p', 'graf-aendring');
    tal.append(seneste, aendring);

    const enhed = lav('p', 'graf-enhed', data.enhed);
    const ramme = lav('div', 'graf-ramme');
    const laerred = lav('canvas');
    laerred.setAttribute('role', 'img');
    ramme.append(laerred);

    const detaljer = lav('details', 'graf-tabel');
    const tabelRamme = lav('div', 'graf-tabelramme');
    tabelRamme.tabIndex = 0;
    tabelRamme.setAttribute('role', 'region');
    tabelRamme.setAttribute('aria-label', 'Tabel med tallene i grafen');
    const tabel = lav('table');
    const titel = lav('caption');
    const hoved = lav('thead');
    const krop = lav('tbody');
    const hovedRaekke = lav('tr');
    ['Periode', data.enhed].forEach((tekst) => {
      const th = lav('th', '', tekst);
      th.scope = 'col';
      hovedRaekke.append(th);
    });
    hoved.append(hovedRaekke);
    tabel.append(titel, hoved, krop);
    tabelRamme.append(tabel);
    detaljer.append(lav('summary', '', 'Se tallene i en tabel'), tabelRamme);

    const vareNote = lav('p', 'graf-note');
    boks.append(valg, tal, enhed, ramme, vareNote, detaljer);

    if (data.kilde) {
      const kilde = lav('p', 'graf-note');
      const link = lav('a', '', data.kilde.navn);
      link.href = data.kilde.url;
      kilde.append('Kilde: ', link, '. ' + (data.offentliggjort ? 'Offentliggjort ' + datoNavn(data.offentliggjort) + ', hentet ' : 'Hentet ') +
        datoNavn(data.hentet) + '. ' + (data.note || ''));
      boks.append(kilde);
    }

    let chart = null;
    if (window.Chart) {
      const farve = css(boks, '--linje');
      const blaek = css(boks, '--blaek');
      const hvid = css(boks, '--hvid');
      const skrift = { family: css(boks, '--broed'), size: 14 };
      // Vis en prik ved det seneste tal og ved tal uden naboer, som ellers ikke ville kunne ses
      const prik = (c) => {
        const tal = c.dataset.data;
        const i = c.dataIndex;
        const mangler = (n) => tal[n] === null || tal[n] === undefined;
        if (mangler(i)) return 0;
        if (tal.slice(i + 1).every((v) => v === null)) return 5;
        return mangler(i - 1) && mangler(i + 1) ? 4 : 0;
      };
      chart = new Chart(laerred, {
        type: 'line',
        data: {
          labels: [],
          datasets: [{
            data: [],
            borderColor: farve,
            borderWidth: 2.5,
            borderJoinStyle: 'round',
            // Forbind ikke tal på tværs af et metodeskift
            segment: {
              borderColor: (s) => (s.p1DataIndex === s.chart.options.plugins.metodebrud.indeks ? 'transparent' : undefined)
            },
            borderCapStyle: 'round',
            pointRadius: prik,
            pointHoverRadius: 6,
            pointHitRadius: 20,
            pointBackgroundColor: farve,
            pointBorderColor: hvid,
            pointBorderWidth: 2,
            pointHoverBackgroundColor: farve,
            pointHoverBorderColor: hvid,
            pointHoverBorderWidth: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: false,
          locale: 'da-DK',
          layout: { padding: { top: 10, right: 10 } },
          interaction: { mode: 'index', intersect: false },
          scales: {
            x: {
              grid: { display: false },
              border: { color: 'rgba(20, 36, 29, .4)' },
              ticks: { color: blaek, font: skrift, maxRotation: 0, autoSkipPadding: 28 }
            },
            y: {
              grace: '8%',
              grid: { color: 'rgba(20, 36, 29, .12)' },
              border: { display: false },
              ticks: { color: blaek, font: skrift, maxTicksLimit: 6, precision: 0, padding: 8 }
            }
          },
          plugins: {
            legend: { display: false },
            vandmaerke: { vis: Boolean(data.test) },
            metodebrud: { indeks: -1 },
            tooltip: {
              displayColors: false,
              backgroundColor: css(boks, '--hegn'),
              padding: 12,
              cornerRadius: 6,
              titleFont: { family: skrift.family, size: 14, weight: 'normal' },
              bodyFont: { family: skrift.family, size: 16, weight: 'bold' }
            }
          }
        },
        plugins: [sigtelinje, vandmaerke, metodebrud]
      });
      // Grafen har ingen størrelse, mens emnet er skjult. Mål igen, når der skiftes emne.
      // menu.js skal indlæses før denne fil, så emnet er synligt, når der måles.
      window.addEventListener('hashchange', () => {
        if (boks.offsetWidth) chart.resize();
      });
    } else {
      // Uden internet mangler Chart.js. Tabellen virker stadig.
      ramme.replaceChildren(lav('p', 'graf-besked', 'Grafen kræver internet. Du kan se tallene i tabellen herunder.'));
      ramme.classList.add('tom');
      detaljer.open = true;
    }

    function opdater() {
      const vare = data.varer[vareValg.value];
      const periode = perioder[periodeValg.value];
      const slut = vare.punkter[vare.punkter.length - 1][0];
      const fra = periode.aar ? traekAarFra(slut, periode.aar) : '';
      const punkter = vare.punkter.filter(([p]) => p >= fra);

      const medTal = vare.punkter.filter(([, v]) => v !== null);
      const [nyPeriode, nyVaerdi] = medTal[medTal.length - 1];
      seneste.replaceChildren(
        lav('strong', '', talformat.format(nyVaerdi)),
        ' ' + data.enhed + ', ' + periodeNavn(nyPeriode, true)
      );
      const foer = medTal.find(([p]) => p === aaretFoer(nyPeriode));
      const overBrud = foer && data.brud && foer[0] < data.brud && nyPeriode >= data.brud;
      if (foer && foer[1] !== 0 && !overBrud) {
        const pct = Math.round((nyVaerdi / foer[1] - 1) * 1000) / 10;
        const retning = pct > 0 ? 'Steget ' : 'Faldet ';
        aendring.textContent = (pct === 0 ? 'Uændret' : retning + talformat.format(Math.abs(pct)) + ' %') + ' på et år';
      } else {
        aendring.textContent = '';
      }

      vareNote.textContent = vare.note || '';
      vareNote.hidden = !vare.note;

      titel.textContent = vare.navn + ', ' + periode.navn.toLowerCase();
      krop.replaceChildren(...punkter.slice().reverse().map(([p, v]) => {
        const tr = lav('tr');
        const th = lav('th', '', periodeNavn(p, true));
        th.scope = 'row';
        tr.append(th, lav('td', '', v === null ? 'mangler' : talformat.format(v)));
        return tr;
      }));

      if (chart) {
        chart.options.plugins.metodebrud.indeks = data.brud ? punkter.findIndex(([p]) => p === data.brud) : -1;
        chart.data.labels = punkter.map(([p]) => periodeNavn(p, false));
        chart.data.datasets[0].data = punkter.map(([, v]) => v);
        chart.options.plugins.tooltip.callbacks = {
          title: (t) => (t.length ? periodeNavn(punkter[t[0].dataIndex][0], true) : ''),
          label: (t) => talformat.format(t.parsed.y) + ' ' + data.enhed
        };
        chart.update();
        laerred.setAttribute('aria-label', 'Graf over ' + vare.navn + ', ' + periode.navn.toLowerCase() +
          '. Alle tal står i tabellen under grafen.');
      }
    }

    vareValg.addEventListener('change', opdater);
    periodeValg.addEventListener('change', opdater);
    opdater();
  }

  document.querySelectorAll('[data-graf]').forEach(lavGraf);
})();
