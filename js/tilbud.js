// Egne tilbud. <div class="tilbud" data-tilbud="korn"></div> i index.html bliver til et felt,
// hvor brugeren selv skriver tilbud på korn eller NPK.
// Tilbuddene gemmes kun i brugerens egen browser (localStorage) og sendes ingen steder hen.
(function () {
  const OPSAETNING = {
    korn: {
      valgNavn: 'Afgrøde',
      varer: ['Vinterhvede', 'Vinterrug', 'Vinterraps', 'Vårbyg til foder', 'Vårbyg til malt'],
      hvem: 'Hvem gav tilbuddet?'
    },
    // Uden varer skriver brugeren selv typen. Så sammenlignes kun ens NPK-typer.
    npk: { valgNavn: 'NPK-type, fx 21-3-10', varer: null, hvem: 'Hvem gav tilbuddet?' }
  };
  // Kr. pr. 100 kg. Tal udenfor er næsten altid prisen pr. kg eller pr. ton.
  const MIN_PRIS = 20;
  const MAKS_PRIS = 1000;
  const pris = new Intl.NumberFormat('da-DK', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const datoNavn = (d) => new Date(d + 'T12:00').toLocaleDateString('da-DK', { day: 'numeric', month: 'long', year: 'numeric' });

  function lav(tag, klasse, tekst) {
    const el = document.createElement(tag);
    if (klasse) el.className = klasse;
    if (tekst) el.textContent = tekst;
    return el;
  }

  function iDag() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  // Forstår både 149,50 og 149.50 og 1.250,00
  function laesPris(tekst) {
    let t = tekst.replace(/\s|kr\.?/gi, '');
    if (t.includes(',') || /^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '').replace(',', '.');
    return /^\d+(\.\d+)?$/.test(t) ? Math.round(Number(t) * 100) / 100 : NaN;
  }

  const gyldig = (t) => t && typeof t.vare === 'string' && typeof t.pris === 'number' &&
    /^\d{4}-\d{2}-\d{2}$/.test(t.dato) && typeof t.id === 'number';

  function lavTilbud(boks) {
    const navn = boks.dataset.tilbud;
    const ops = OPSAETNING[navn];
    const noegle = 'landbrugsapp2.tilbud.' + navn;

    function hent() {
      const raa = JSON.parse(localStorage.getItem(noegle) || '[]');
      return Array.isArray(raa) ? raa.filter(gyldig) : [];
    }
    const gem = (liste) => localStorage.setItem(noegle, JSON.stringify(liste));

    function felt(tekst, el, id) {
      const ramme = lav('div', 'felt');
      const label = lav('label', '', tekst);
      el.id = label.htmlFor = 'tilbud-' + navn + '-' + id;
      ramme.append(label, el);
      return ramme;
    }

    const form = lav('form', 'tilbud-form');
    form.noValidate = true;
    let vare;
    if (ops.varer) {
      vare = lav('select');
      ops.varer.forEach((v) => vare.add(new Option(v, v)));
    } else {
      vare = lav('input');
      vare.maxLength = 30;
      vare.autocomplete = 'off';
    }
    const beloeb = lav('input');
    beloeb.inputMode = 'decimal';
    beloeb.autocomplete = 'off';
    const dato = lav('input');
    dato.type = 'date';
    dato.value = iDag();
    const hvem = lav('input');
    hvem.maxLength = 40;
    hvem.autocomplete = 'off';
    const knap = lav('button', 'knap', 'Gem tilbud');
    form.append(
      felt(ops.valgNavn, vare, 'vare'),
      felt('Pris i kr. pr. 100 kg, uden moms', beloeb, 'pris'),
      felt('Dato', dato, 'dato'),
      felt(ops.hvem + ' (valgfrit)', hvem, 'hvem'),
      knap
    );

    const besked = lav('p', 'tilbud-besked');
    besked.setAttribute('role', 'status');
    const liste = lav('div', 'tilbud-liste');
    const note = lav('p', 'tilbud-note', 'Tilbuddene gemmes kun i denne browser. Andre kan ikke se dem, og de følger ikke med til en anden telefon eller computer. De forsvinder, hvis du rydder browserens data.');
    boks.replaceChildren(form, besked, liste, note);

    function fejl(el, tekst) {
      besked.textContent = tekst;
      besked.classList.add('fejl');
      el.setAttribute('aria-invalid', 'true');
      el.focus();
    }
    function sig(...dele) {
      besked.classList.remove('fejl');
      besked.replaceChildren(...dele);
    }

    // Returnerer false, hvis browseren ikke vil gemme
    function proev(handling) {
      try {
        handling();
        return true;
      } catch (_e) {
        besked.textContent = 'Browseren kunne ikke gemme. Privat browsing eller fuld lagerplads kan være årsagen.';
        besked.classList.add('fejl');
        return false;
      }
    }

    function slet(tilbud) {
      if (!proev(() => gem(hent().filter((t) => t.id !== tilbud.id)))) return;
      const fortryd = lav('button', 'knap-lille', 'Fortryd');
      fortryd.type = 'button';
      fortryd.addEventListener('click', () => {
        if (!proev(() => gem([...hent().filter((t) => t.id !== tilbud.id), tilbud]))) return;
        sig('Tilbuddet er tilbage.');
        vis();
      });
      sig('Tilbuddet er slettet. ', fortryd);
      vis();
      fortryd.focus();
    }

    function vis() {
      document.dispatchEvent(new Event('tilbud-aendret')); // js/beregner.js lytter
      const aabne = new Set([...liste.querySelectorAll('details[open]')].map((d) => d.dataset.vare));
      let alle = [];
      try { alle = hent(); } catch (_e) { /* ulæselige data vises som ingen tilbud */ }
      // Nyeste først. Samme dato: det sidst indtastede først.
      alle.sort((a, b) => b.dato.localeCompare(a.dato) || b.id - a.id);
      const grupper = new Map();
      alle.forEach((t) => {
        const n = t.vare.toLowerCase();
        if (!grupper.has(n)) grupper.set(n, []);
        grupper.get(n).push(t);
      });
      if (!grupper.size) {
        liste.replaceChildren(lav('p', '', 'Du har ingen gemte tilbud endnu.'));
        return;
      }
      const raekkefoelge = [...grupper.entries()];
      if (ops.varer) {
        const plads = (g) => ops.varer.indexOf(g[1][0].vare);
        raekkefoelge.sort((a, b) => plads(a) - plads(b));
      }
      liste.replaceChildren(...raekkefoelge.map(([n, tilbud]) => {
        const [ny, foer] = tilbud;
        const del = lav('section', 'tilbud-vare');
        const tal = lav('p', 'tilbud-pris');
        tal.append(lav('strong', '', pris.format(ny.pris)), ' kr. pr. 100 kg');
        del.append(lav('h4', '', ny.vare), tal, lav('p', '', datoNavn(ny.dato) + (ny.hvem ? ', ' + ny.hvem : '')));
        if (foer) {
          const forskel = Math.round((ny.pris - foer.pris) * 100) / 100;
          del.append(lav('p', 'tilbud-retning', forskel === 0
            ? 'Samme pris som ' + datoNavn(foer.dato)
            : (forskel > 0 ? '▲ Steget ' : '▼ Faldet ') + pris.format(Math.abs(forskel)) + ' kr. siden ' + datoNavn(foer.dato)));
        }
        const detaljer = lav('details');
        detaljer.dataset.vare = n;
        detaljer.open = aabne.has(n);
        const ul = lav('ul');
        tilbud.forEach((t) => {
          const li = lav('li');
          const sletKnap = lav('button', 'knap-lille', 'Slet');
          sletKnap.type = 'button';
          sletKnap.setAttribute('aria-label', 'Slet ' + t.vare + ', ' + pris.format(t.pris) + ' kr., ' + datoNavn(t.dato));
          sletKnap.addEventListener('click', () => slet(t));
          li.append(lav('span', '', pris.format(t.pris) + ' kr., ' + datoNavn(t.dato) + (t.hvem ? ', ' + t.hvem : '')), sletKnap);
          ul.append(li);
        });
        detaljer.append(lav('summary', '', 'Se eller slet tilbud (' + tilbud.length + ')'), ul);
        del.append(detaljer);
        return del;
      }));
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
      const v = vare.value.trim().replace(/\s+/g, ' ').replace(/^npk\s*/i, '');
      const p = laesPris(beloeb.value);
      if (!v) return fejl(vare, 'Skriv NPK-typen, fx 21-3-10.');
      if (!(p > 0)) return fejl(beloeb, 'Skriv prisen som et tal, fx 149,50.');
      if (p < MIN_PRIS) return fejl(beloeb, 'Prisen er meget lav. Er det prisen pr. kg? Så gang den med 100.');
      if (p > MAKS_PRIS) return fejl(beloeb, 'Prisen er meget høj. Er det prisen pr. ton? Så del den med 10.');
      if (!dato.value) return fejl(dato, 'Vælg en dato.');
      if (dato.value > iDag()) return fejl(dato, 'Datoen kan ikke ligge i fremtiden.');
      const nyt = { id: Date.now(), vare: ops.varer ? v : 'NPK ' + v, pris: p, dato: dato.value, hvem: hvem.value.trim() };
      if (!proev(() => gem([...hent(), nyt]))) return;
      beloeb.value = '';
      sig('Gemt: ' + nyt.vare + ', ' + pris.format(p) + ' kr.');
      vis();
    });

    // Hold flere åbne faner ens
    window.addEventListener('storage', (e) => { if (e.key === noegle || e.key === null) vis(); });
    vis();
  }

  document.querySelectorAll('[data-tilbud]').forEach(lavTilbud);
})();
