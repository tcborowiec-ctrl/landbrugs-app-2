// Nyheder på forsiden. Overskrifterne kommer fra data/nyheder.js, som opdateres automatisk hver morgen.
(function () {
  const ANTAL = 4;       // så mange vises, før man trykker "Vis flere"
  const MAKS_ALDER = 3;  // dage uden opdatering, før siden siger det
  const DAG = 24 * 60 * 60 * 1000;
  const boks = document.querySelector('[data-nyheder]');
  const data = (window.LANDBRUGSDATA || {}).nyheder;
  if (!boks) return;

  function lav(tag, klasse, tekst) {
    const el = document.createElement(tag);
    if (klasse) el.className = klasse;
    if (tekst) el.textContent = tekst;
    return el;
  }
  // Regn i UTC, så sommertid ikke flytter antallet af dage
  const tal = (d) => { const [a, m, dag] = d.slice(0, 10).split('-'); return Date.UTC(a, m - 1, dag); };
  const nu = new Date();
  const iDag = Date.UTC(nu.getFullYear(), nu.getMonth(), nu.getDate());
  const datoNavn = (d) => new Date(tal(d)).toLocaleDateString('da-DK', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const alder = (d) => Math.round((iDag - tal(d)) / DAG);

  function lavPunkt(p) {
    const dage = alder(p.dato);
    const li = lav('li', dage === 0 ? 'nyhed ny' : 'nyhed');
    const link = lav('a', '', p.titel);
    link.href = p.url;
    li.append(lav('p', 'nyhed-tid', dage === 0 ? 'I dag' : dage === 1 ? 'I går' : datoNavn(p.dato)));
    const indhold = lav('div');
    const titel = lav('h3');
    titel.append(link);
    indhold.append(titel, lav('p', 'nyhed-kilde', p.kilde));
    li.append(indhold);
    return li;
  }

  if (!data || !data.punkter.length) {
    boks.replaceChildren(lav('p', '', data ? 'Der er ingen nye nyheder om markbrug lige nu.' : 'Nyhederne kunne ikke indlæses.'));
    return;
  }

  boks.replaceChildren();
  if (alder(data.hentet) > MAKS_ALDER) {
    boks.append(lav('p', 'frist-advarsel', 'Nyhederne er ikke opdateret siden ' + datoNavn(data.hentet) + '.'));
  }
  const punkter = data.punkter.map(lavPunkt);
  const rest = punkter.slice(ANTAL);
  const liste = lav('ul', 'nyhedsliste');
  liste.append(...punkter);
  boks.append(liste);
  if (rest.length) {
    const knap = lav('button', 'knap');
    knap.type = 'button';
    const vis = (aaben) => {
      rest.forEach((li) => { li.hidden = !aaben; });
      knap.setAttribute('aria-expanded', String(aaben));
      knap.textContent = aaben ? 'Vis færre' : 'Vis ' + rest.length + ' flere nyheder';
    };
    knap.addEventListener('click', () => vis(knap.getAttribute('aria-expanded') !== 'true'));
    vis(false);
    boks.append(knap);
  }
  boks.append(lav('p', 'nyhed-hentet', 'Hentet ' + datoNavn(data.hentet) + ' fra myndighedernes egne nyheder og udvalgt efter ord om markbrug.'));
})();
