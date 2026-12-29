// Huskelisten på forsiden. Viser de næste frister fra data/frister.js og skjuler dem, der er forbi.
(function () {
  const ANTAL = 4;            // så mange vises, før man trykker "Vis alle"
  const MAKS_ALDER = 90;      // dage, før siden advarer om, at listen skal gennemgås igen
  const DAG = 24 * 60 * 60 * 1000;
  const boks = document.querySelector('[data-frister]');
  const data = (window.LANDBRUGSDATA || {}).frister;
  if (!boks) return;

  function lav(tag, klasse, tekst) {
    const el = document.createElement(tag);
    if (klasse) el.className = klasse;
    if (tekst) el.textContent = tekst;
    return el;
  }
  // Regn i UTC, så sommertid ikke flytter antallet af dage
  const tal = (d) => { const [a, m, dag] = d.split('-'); return Date.UTC(a, m - 1, dag); };
  const nu = new Date();
  const iDag = Date.UTC(nu.getFullYear(), nu.getMonth(), nu.getDate());
  const datoNavn = (d) => new Date(tal(d)).toLocaleDateString('da-DK', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

  function hvornaar(p) {
    const dage = Math.round((tal(p.dato) - iDag) / DAG);
    if (p.slut && dage <= 0) return 'Gælder nu';
    if (dage === 0) return 'I dag';
    if (dage === 1) return 'I morgen';
    return 'Om ' + dage + ' dage';
  }
  function datoTekst(p) {
    if (p.slut) return tal(p.dato) <= iDag ? 'Til og med ' + datoNavn(p.slut) : datoNavn(p.dato) + ' til ' + datoNavn(p.slut);
    return (p.type === 'fra' ? 'Fra ' : 'Senest ') + datoNavn(p.dato);
  }

  function lavPunkt(p) {
    const li = lav('li', 'frist');
    const tid = lav('p', 'frist-tid');
    tid.append(lav('strong', '', hvornaar(p)), lav('span', '', datoTekst(p)));
    const indhold = lav('div');
    indhold.append(lav('h3', '', p.titel), lav('p', '', p.tekst));
    if (p.note) indhold.append(lav('p', 'frist-note', p.note));
    const kilde = lav('p', 'frist-kilde', p.emne + '. Kilde: ');
    const link = lav('a', '', p.kilde.navn);
    link.href = p.kilde.url;
    kilde.append(link);
    indhold.append(kilde);
    li.append(tid, indhold);
    return li;
  }

  if (!data) {
    boks.replaceChildren(lav('p', '', 'Fristerne kunne ikke indlæses.'));
    return;
  }

  // Kommende frister først efter dato. Forbud, der allerede gælder, vises for sig selv.
  const aktive = data.punkter.filter((p) => tal(p.slut || p.dato) >= iDag);
  const gaelderNu = aktive.filter((p) => p.slut && tal(p.dato) <= iDag).sort((a, b) => tal(a.slut) - tal(b.slut));
  const kommer = aktive.filter((p) => !gaelderNu.includes(p)).sort((a, b) => tal(a.dato) - tal(b.dato));

  boks.replaceChildren();
  if ((iDag - tal(data.tjekket)) / DAG > MAKS_ALDER || !kommer.length) {
    boks.append(lav('p', 'frist-advarsel', 'Listen er ikke gennemgået siden ' + datoNavn(data.tjekket) + '. Tjek datoerne, før du regner med dem.'));
  }
  if (kommer.length) {
    const liste = lav('ul', 'frister');
    const rest = kommer.slice(ANTAL).map(lavPunkt);
    rest.forEach((li) => { li.hidden = true; });
    liste.append(...kommer.slice(0, ANTAL).map(lavPunkt), ...rest);
    boks.append(liste);
    if (rest.length) {
      const knap = lav('button', 'knap');
      knap.type = 'button';
      const vis = (aaben) => {
        rest.forEach((li) => { li.hidden = !aaben; });
        knap.setAttribute('aria-expanded', String(aaben));
        knap.textContent = aaben ? 'Vis færre' : 'Vis alle ' + kommer.length + ' frister';
      };
      knap.addEventListener('click', () => vis(knap.getAttribute('aria-expanded') !== 'true'));
      vis(false);
      boks.append(knap);
    }
  }
  if (gaelderNu.length) {
    const nuListe = lav('ul', 'frister');
    nuListe.append(...gaelderNu.map(lavPunkt));
    boks.append(lav('p', 'frist-overskrift', 'Det gælder lige nu'), nuListe);
  }
  boks.append(lav('p', 'frist-forbehold', 'Datoerne er tjekket ' + datoNavn(data.tjekket) +
    '. Listen er et overblik og har ikke alle regler eller undtagelser med. Spørg din konsulent, hvis du er i tvivl.'));
})();
