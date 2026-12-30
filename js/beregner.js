// Beregner til afregning. <div class="beregner" data-beregner></div> i index.html bliver til felter og resultat.
// Satserne står i data/afregning.js. Tallene gemmes kun i brugerens egen browser.
(function () {
  const NOEGLE = 'landbrugsapp2.beregner';
  const satser = (window.LANDBRUGSDATA || {}).afregning;

  // tilbud = navnet i js/tilbud.js, serie = [data, vare] med den pris, vi foreslår
  const AFGROEDER = {
    hvede: { navn: 'Vinterhvede til foder', type: 'foder', basis: 15, vand: '15', kvalitet: 'Rumvægt, kg pr. hl', kvalitetBasis: 76, kvalitetMin: 72, tilbud: 'Vinterhvede', serie: ['kornUge', 'hvede'] },
    rug: { navn: 'Vinterrug til foder', type: 'foder', basis: 15, vand: '15', kvalitet: 'Rumvægt, kg pr. hl', kvalitetBasis: 72, tilbud: 'Vinterrug', serie: ['kornUge', 'rug'] },
    foderbyg: { navn: 'Vårbyg til foder', type: 'foder', basis: 15, vand: '15', kvalitet: 'Rumvægt, kg pr. hl', kvalitetBasis: 65, tilbud: 'Vårbyg til foder', serie: ['kornUge', 'foderbyg'] },
    maltbyg: { navn: 'Vårbyg til malt', type: 'malt', basis: 14, vand: '14', kvalitet: 'Sortering over 2,5 mm, %', kvalitetBasis: 90, tilbud: 'Vårbyg til malt', serie: ['kornUge', 'maltbyg'] },
    raps: { navn: 'Vinterraps', type: 'raps', basis: 9, vand: '9', kvalitet: 'Olie i tørstof, %', kvalitetBasis: 44, tilbud: 'Vinterraps', serie: ['kornGaard', 'raps'] }
  };

  // ---------- Regnestykket ----------

  const tiendedele = (x) => Math.round(x * 10); // betingelserne regner i 0,1 %
  function rensetakst(r, u10) {
    const trin = r.trin.find(([til]) => u10 <= tiendedele(til));
    if (trin) return trin[1];
    const [til, pris] = r.trin[r.trin.length - 1];
    return Math.min(r.maks, pris + r.videre * (u10 - tiendedele(til)));
  }

  // ind: { pris, foderpris, ton, vand, urenhed, kvalitet, protein, maaned, gebyr, laes, fragt, andet }
  // Giver { fejl } eller { linjer, sum, prHkg, netTon, somFoder }
  function beregn(id, ind, koeberId) {
    const a = AFGROEDER[id];
    const k = satser.koebere[koeberId];
    const { type } = a;
    if (!k.toerring[type]) return { fejl: k.navn + ' har kun betingelser for raps.' };
    const lager = k.lager[ind.maaned];
    if (!lager) return { fejl: k.navn + ' afregner senest ved årets udgang, medmindre du aftaler andet.' };
    const krav = k.maltKrav;
    if (type === 'malt' && krav && (ind.protein > krav.proteinMaks || ind.protein < krav.proteinMin || ind.kvalitet < krav.sorteringMin)) {
      const foder = beregn('foderbyg', { ...ind, pris: Math.min(ind.pris, ind.foderpris), kvalitet: AFGROEDER.foderbyg.kvalitetBasis }, koeberId);
      return foder.fejl ? foder : { ...foder, somFoder: true };
    }
    if (a.kvalitetMin && ind.kvalitet < a.kvalitetMin) return { fejl: 'Ved rumvægt under ' + a.kvalitetMin + ' skal prisen aftales med ' + k.navn + '.' };

    const over = Math.max(0, tiendedele(ind.vand) - a.basis * 10);
    const trin = Math.ceil(over / 5);
    if (trin > k.toerring[type].length) return { fejl: 'Partiet er for vådt til ' + k.navn + 's takster. Prisen skal aftales.' };
    const u10 = tiendedele(ind.urenhed);

    // Svind i %
    const vandSvind = koeberId === 'dlf' ? 0.15 * over : over <= 10 ? 0.75 * trin : 1.5 + 0.15 * (over - 10);
    const renseSvind = type === 'foder' && u10 <= k.friUrenhed * 10 ? 0 : u10 / 10;
    const rest = (p) => 1 - p / 100;
    const hkg = ind.ton * 10;
    const net = hkg * (type === 'raps'
      ? rest(vandSvind) * rest(renseSvind) * rest(lager[1])
      : rest(vandSvind + renseSvind + lager[1]));

    // Kvalitet, kr. pr. 100 kg afregnet vægt
    let kvalitet;
    if (type === 'raps') {
      const faktor = ind.vand >= 9 ? 0.91 : ind.vand <= 6 ? 0.94 : 1 - ind.vand / 100;
      kvalitet = ind.pris * 1.25 * (ind.kvalitet * faktor - 40) / 100;
    } else {
      kvalitet = -Math.max(0, a.kvalitetBasis - ind.kvalitet) * (type === 'malt' ? 0.7 : 0.35);
    }
    if (type === 'malt') {
      const p10 = tiendedele(ind.protein);
      const fradrag = (n) => 0.8 * Math.min(5, n) + 1.5 * Math.max(0, n - 5);
      kvalitet -= fradrag(Math.max(0, p10 - 110)) + fradrag(Math.max(0, 95 - p10));
      // Lantmännen: fradrag for protein og sortering må ikke bringe prisen under foderbyg
      if (krav) kvalitet = Math.max(kvalitet, Math.min(0, ind.foderpris - ind.pris));
    }

    const rens = rensetakst(k.rensning[type], u10);
    const analyse = k.analyse ? k.analyse.pris * Math.ceil(ind.ton / k.analyse.ton)
      : k.analysePrLaes ? k.analysePrLaes[type] * Math.ceil(ind.ton / ind.laes) : 0;
    const linjer = [
      ['Leveret vægt gange pris', hkg * ind.pris],
      ['Svind', -(hkg - net) * ind.pris],
      [type === 'raps' ? 'Olieindhold' : 'Kvalitet', net * kvalitet],
      ['Tørring', trin ? -hkg * k.toerring[type][trin - 1] : 0],
      ['Rensning', -hkg * rens - (rens && k.rensGrundgebyr ? k.rensGrundgebyr : 0)],
      ['Analyse', -analyse],
      ['Høstindlevering', k.hoestgebyr ? -hkg * ind.gebyr : 0],
      ['Lagerleje', -hkg * lager[0]],
      ['Fragt', -hkg * ind.fragt],
      ['Andre fradrag', -hkg * ind.andet]
    ];
    const sum = linjer.reduce((s, l) => s + l[1], 0);
    return { linjer, sum, prHkg: sum / hkg, netTon: net / 10 };
  }

  // ---------- Siden ----------

  const boks = document.querySelector('[data-beregner]');
  if (!boks) return;
  function lav(tag, klasse, tekst) {
    const el = document.createElement(tag);
    if (klasse) el.className = klasse;
    if (tekst) el.textContent = tekst;
    return el;
  }
  if (!satser) {
    boks.replaceChildren(lav('p', '', 'Satserne kunne ikke indlæses.'));
    return;
  }
  const to = new Intl.NumberFormat('da-DK', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const hele = new Intl.NumberFormat('da-DK', { maximumFractionDigits: 0 });
  const tonTal = new Intl.NumberFormat('da-DK', { maximumFractionDigits: 2 });
  const datoNavn = (d) => new Date(d + 'T12:00').toLocaleDateString('da-DK', { day: 'numeric', month: 'long', year: 'numeric' });

  // Forstår både 16,5 og 16.5 og 1.250
  function laesTal(tekst) {
    let t = String(tekst).replace(/\s/g, '');
    if (t.includes(',') || /^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '').replace(',', '.');
    return /^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
  }

  // Brugerens nyeste eget tilbud, ellers den nyeste offentlige pris
  function foreslaaet(id) {
    const a = AFGROEDER[id];
    try {
      const egne = JSON.parse(localStorage.getItem('landbrugsapp2.tilbud.korn') || '[]')
        .filter((t) => t && t.vare === a.tilbud && t.pris > 0 && t.dato)
        .sort((x, y) => y.dato.localeCompare(x.dato) || y.id - x.id);
      if (egne[0]) return { pris: egne[0].pris, tekst: 'Dit nyeste tilbud fra ' + datoNavn(egne[0].dato) + '.' };
    } catch (_e) { /* ingen adgang til gemte tilbud */ }
    const data = window.LANDBRUGSDATA[a.serie[0]];
    const vare = data && data.varer.find((v) => v.id === a.serie[1]);
    const punkt = vare && vare.punkter.filter(([, v]) => v !== null).pop();
    if (!punkt) return null;
    const uge = punkt[0].length === 10;
    return {
      pris: punkt[1],
      tekst: uge ? 'EU\'s pris leveret til havn, ugen fra ' + datoNavn(punkt[0]) + '. Skriv helst køberens tilbud.'
        : 'Gennemsnit ab gård, ' + new Date(punkt[0] + '-15').toLocaleDateString('da-DK', { month: 'long', year: 'numeric' }) + '. Skriv helst køberens tilbud.'
    };
  }

  let gemt = {};
  try {
    const raa = JSON.parse(localStorage.getItem(NOEGLE) || '{}');
    if (raa && typeof raa === 'object' && !Array.isArray(raa)) gemt = raa;
  } catch (_e) { /* start forfra */ }
  const egne = (id) => (gemt.afgroeder && gemt.afgroeder[id]) || {};
  const FAELLES = ['koeber', 'gebyr', 'laes', 'fragt'];
  function saet(felt, vaerdi) {
    if (FAELLES.includes(felt)) gemt[felt] = vaerdi;
    else {
      const id = el.afgroede.value;
      gemt.afgroeder = { ...gemt.afgroeder, [id]: { ...egne(id), [felt]: vaerdi } };
    }
    gem();
  }
  function gem() {
    try { localStorage.setItem(NOEGLE, JSON.stringify(gemt)); } catch (_e) { /* beregneren virker uden at gemme */ }
  }

  const el = {};
  const ramme = {};
  const form = lav('form', 'tilbud-form beregner-form');
  form.noValidate = true;
  function felt(navn, tekst, input) {
    const r = lav('div', 'felt');
    const label = lav('label', '', tekst);
    input.id = label.htmlFor = 'beregner-' + navn;
    r.append(label, input);
    form.append(r);
    el[navn] = input;
    ramme[navn] = r;
  }
  function valg(navn, tekst, punkter) {
    const s = lav('select');
    punkter.forEach(([v, t]) => s.add(new Option(t, v)));
    felt(navn, tekst, s);
  }
  function talfelt(navn, tekst) {
    const i = lav('input');
    i.inputMode = 'decimal';
    i.autocomplete = 'off';
    felt(navn, tekst, i);
  }
  valg('afgroede', 'Afgrøde', Object.entries(AFGROEDER).map(([id, a]) => [id, a.navn]));
  valg('koeber', 'Køber', Object.entries(satser.koebere).map(([id, k]) => [id, k.navn + (k.toerring.foder ? '' : ' (kun raps)')]));
  talfelt('pris', 'Pris, kr. pr. 100 kg uden moms');
  const prisHjaelp = lav('p', 'felt-hjaelp');
  prisHjaelp.id = 'beregner-pris-hjaelp';
  el.pris.setAttribute('aria-describedby', prisHjaelp.id);
  ramme.pris.append(prisHjaelp);
  talfelt('foderpris', 'Pris på foderbyg, kr. pr. 100 kg');
  talfelt('ton', 'Leveret, ton');
  talfelt('vand', 'Vand, %');
  talfelt('urenhed', 'Urenheder, %');
  talfelt('kvalitet', '');
  talfelt('protein', 'Protein, %');
  valg('maaned', 'Hvornår bliver det afregnet?', satser.maaneder.map((m, i) => [i, i ? m + ', efter lager hos køberen' : m]));
  valg('gebyr', 'Høstindlevering hos DLG', [
    ['2', '2 kr., aftalt senest 15. juni'],
    ['5', '5 kr., uden tidlig aftale'],
    ['0', '0 kr., leveret uden for høst']
  ]);
  talfelt('laes', 'Ton pr. læs');
  talfelt('fragt', 'Fragt, kr. pr. 100 kg');
  talfelt('andet', 'Andre fradrag, kr. pr. 100 kg');
  const nulstil = lav('button', 'knap-lille', 'Nulstil afgrøden');
  nulstil.type = 'button';
  form.append(nulstil);

  const resultat = lav('div', 'beregner-resultat');
  const svar = lav('div');
  svar.setAttribute('role', 'status');
  const detaljer = lav('table', 'satser');
  const sammenlign = lav('table', 'satser');
  resultat.append(svar, detaljer, sammenlign);

  const forklaring = lav('details');
  const liste = lav('ul');
  [
    'Satserne er fra købernes betingelser for høst ' + satser.hoest + ', tjekket ' + datoNavn(satser.tjekket) + '. Køberne kan ændre dem.',
    'Lager hos DLG er regnet til slutningen af måneden og for korn leveret i høsten. Leverer du senere, gælder andre satser.',
    'Ikke med: meldrøjer, flyvehavre, spirede, knækkede og grønne kerner, fremmede arter og rent frø i raps. De kan give ekstra fradrag.',
    'Vores tolkning: Tørring, rensning, lagerleje og fragt er regnet af den leverede vægt. Lantmännens svind for urenheder i foderkorn er regnet af hele procenten, når den er over 2. Tillæg for protein og rensning lægges oven i trinnet før. DLF\'s grundgebyr på 350 kr. er kun med, når der skal renses.',
    'Maltbyg, der ikke opfylder Lantmännens krav, er regnet som foderbyg med normal rumvægt. DLG laver i stedet en særskilt afregning, hvis kravene ikke er opfyldt.',
    'Høstindlevering er kun regnet hos DLG. De to andres betingelser nævner ikke sådan et gebyr.',
    'Alle priser er uden moms.'
  ].forEach((t) => liste.append(lav('li', '', t)));
  const kilder = lav('li', '', 'Betingelser: ');
  Object.values(satser.koebere).forEach((k, i) => {
    const link = lav('a', '', k.navn);
    link.href = k.url;
    kilder.append(i ? ', ' : '', link);
  });
  liste.append(kilder);
  forklaring.append(lav('summary', '', 'Sådan er der regnet'), liste);
  boks.replaceChildren();
  if (new Date().toLocaleDateString('sv-SE') > satser.udloeber) {
    boks.append(lav('p', 'frist-advarsel', 'Satserne gælder høst ' + satser.hoest + ' og er ikke opdateret til den nye høst.'));
  }
  boks.append(form, resultat, forklaring, lav('p', 'tilbud-note', 'Beregningen er vejledende. Det er køberens afregning, der gælder. Dine tal gemmes kun i denne browser.'));

  const standard = () => {
    const a = AFGROEDER[el.afgroede.value];
    const p = foreslaaet(el.afgroede.value);
    const f = foreslaaet('foderbyg');
    return {
      pris: p ? to.format(p.pris) : '', foderpris: f ? to.format(f.pris) : '', ton: '100', vand: a.vand, urenhed: '0',
      kvalitet: String(a.kvalitetBasis), protein: '10,5', maaned: '0', andet: '0', koeber: 'dlg', gebyr: '2', laes: '30', fragt: '0'
    };
  };

  function udfyld() {
    const a = AFGROEDER[el.afgroede.value];
    const v = { ...standard(), ...egne(el.afgroede.value) };
    FAELLES.forEach((f) => { if (gemt[f] !== undefined) v[f] = gemt[f]; });
    Object.keys(v).forEach((f) => { if (el[f]) el[f].value = v[f]; });
    ['koeber', 'maaned', 'gebyr'].forEach((f) => { if (el[f].selectedIndex < 0) el[f].selectedIndex = 0; });
    ramme.kvalitet.querySelector('label').textContent = a.kvalitet;
    ramme.protein.hidden = ramme.foderpris.hidden = a.type !== 'malt';
    vis();
  }

  // Finder det første felt med et tal, der ikke kan passe
  function laes() {
    const id = el.afgroede.value;
    const malt = AFGROEDER[id].type === 'malt';
    const ind = { maaned: Number(el.maaned.value), gebyr: Number(el.gebyr.value) };
    const graenser = {
      pris: [20, 1000, 'Prisen skal være i kr. pr. 100 kg, fx 149,50. Har du prisen pr. ton, så del den med 10.'],
      foderpris: [20, 1000, 'Skriv prisen på foderbyg i kr. pr. 100 kg.'],
      ton: [0.01, 100000, 'Skriv, hvor mange ton du leverer.'],
      vand: [0, 60, 'Skriv vandprocenten, fx 16,5.'],
      urenhed: [0, 50, 'Skriv urenheder i procent, fx 1,5.'],
      kvalitet: [1, 100, 'Skriv ' + AFGROEDER[id].kvalitet.toLowerCase() + ' som et tal.'],
      protein: [1, 30, 'Skriv proteinprocenten, fx 10,5.'],
      laes: [1, 100, 'Skriv, hvor mange ton der er på et læs.'],
      fragt: [0, 200, 'Skriv fragten i kr. pr. 100 kg, eller skriv 0.'],
      andet: [0, 200, 'Skriv andre fradrag i kr. pr. 100 kg, eller skriv 0.']
    };
    let fejl = '';
    Object.entries(graenser).forEach(([f, [min, maks, tekst]]) => {
      ind[f] = laesTal(el[f].value);
      const daarlig = !(ind[f] >= min && ind[f] <= maks) && (malt || (f !== 'protein' && f !== 'foderpris')) && !ramme[f].hidden;
      if (daarlig) el[f].setAttribute('aria-invalid', 'true');
      else el[f].removeAttribute('aria-invalid');
      if (daarlig && !fejl) fejl = tekst;
    });
    return fejl ? { fejl } : { ind };
  }

  function raekke(tabel, celler, hoved) {
    const tr = lav('tr');
    celler.forEach((c, i) => {
      const celle = lav(hoved || i === 0 ? 'th' : 'td', '', c);
      if (hoved || i === 0) celle.scope = hoved ? 'col' : 'row';
      tr.append(celle);
    });
    tabel.append(tr);
    return tr;
  }

  function vis() {
    const id = el.afgroede.value;
    const a = AFGROEDER[id];
    const p = foreslaaet(id);
    prisHjaelp.textContent = egne(id).pris !== undefined
      ? 'Din egen pris.' + (p ? ' Vi foreslår ' + to.format(p.pris) + ': ' + p.tekst.replace(/ Skriv helst.*$/, '') : '')
      : p ? p.tekst : '';
    ramme.gebyr.hidden = ramme.laes.hidden = el.koeber.value !== 'dlg';

    const { fejl, ind } = laes();
    detaljer.hidden = sammenlign.hidden = Boolean(fejl);
    if (fejl) {
      svar.replaceChildren(lav('p', 'beregner-fejl', fejl));
      return;
    }
    const r = beregn(id, ind, el.koeber.value);
    const navn = satser.koebere[el.koeber.value].navn;
    if (r.fejl) {
      svar.replaceChildren(lav('p', 'beregner-fejl', r.fejl));
      detaljer.hidden = true;
    } else {
      const tal = lav('p', 'tilbud-pris');
      tal.append(lav('strong', '', to.format(r.prHkg)), ' kr. pr. 100 kg leveret');
      svar.replaceChildren(lav('h4', '', a.navn + ' hos ' + navn), tal,
        lav('p', '', 'I alt ' + hele.format(r.sum) + ' kr. for ' + tonTal.format(ind.ton) + ' ton. Afregnet vægt er ' + tonTal.format(r.netTon) + ' ton.'));
      if (r.somFoder) svar.append(lav('p', 'beregner-fejl', 'Partiet opfylder ikke kravene til maltbyg og er regnet som foderbyg.'));
      detaljer.replaceChildren(lav('caption', '', 'Sådan bliver prisen til'));
      r.linjer.filter((l, i) => !i || Math.abs(l[1]) >= 0.5).forEach(([t, v]) => raekke(detaljer, [t, hele.format(v) + ' kr.']));
      raekke(detaljer, ['Du får', hele.format(r.sum) + ' kr.']).className = 'beregner-sum';
    }
    sammenlign.replaceChildren(lav('caption', '', 'Samme parti til samme pris hos alle'));
    Object.entries(satser.koebere).filter(([, k]) => k.toerring[a.type]).forEach(([kid, k]) => {
      const x = beregn(id, ind, kid);
      raekke(sammenlign, [k.navn, x.fejl ? 'kræver aftale' : to.format(x.prHkg) + ' kr. pr. 100 kg']);
    });
  }

  form.addEventListener('submit', (e) => e.preventDefault());
  Object.keys(el).filter((f) => f !== 'afgroede').forEach((f) => {
    el[f].addEventListener('input', () => { saet(f, el[f].value); vis(); });
  });
  el.afgroede.addEventListener('input', () => { gemt.afgroede = el.afgroede.value; gem(); udfyld(); });
  nulstil.addEventListener('click', () => {
    if (gemt.afgroeder) delete gemt.afgroeder[el.afgroede.value];
    gem();
    udfyld();
  });
  // Et nyt tilbud øverst på siden skal også slå igennem her
  document.addEventListener('tilbud-aendret', udfyld);

  if (AFGROEDER[gemt.afgroede]) el.afgroede.value = gemt.afgroede;
  udfyld();
  window.LANDBRUGSBEREGN = beregn; // bruges til test
})();
