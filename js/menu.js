// Styrer dropdown-menuen, og hvilket emne der vises.
// Uden JavaScript vises alle emner under hinanden, og links virker stadig.
(function () {
  const sider = Array.from(document.querySelectorAll('.side'));
  const menu = document.querySelector('.menu');
  const knap = document.querySelector('.menu-knap');
  const links = Array.from(document.querySelectorAll('.menu-liste a'));
  const sidensNavn = document.title;

  document.documentElement.classList.add('js');

  function saetMenu(aaben) {
    menu.classList.toggle('aaben', aaben);
    knap.setAttribute('aria-expanded', String(aaben));
  }

  function visSide(id, flytFokus) {
    const valgt = sider.find((side) => side.id === id);
    if (!valgt) return;

    sider.forEach((side) => { side.hidden = side !== valgt; });
    links.forEach((link) => {
      if (link.hash === '#' + id) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    const titel = valgt.dataset.titel;
    knap.textContent = titel || 'Vælg emne';
    knap.setAttribute('aria-label', titel ? 'Vælg emne, nu vises ' + titel : 'Vælg emne');
    document.title = titel ? titel + ' | ' + sidensNavn : sidensNavn;
    saetMenu(false);

    if (flytFokus) {
      valgt.querySelector('h1, h2').focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }

  knap.addEventListener('click', () => saetMenu(!menu.classList.contains('aaben')));

  // Luk menuen med Escape, ved klik udenfor, eller når fokus forlader den.
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('aaben')) {
      saetMenu(false);
      knap.focus();
    }
  });
  document.addEventListener('click', (e) => {
    if (!menu.contains(e.target)) saetMenu(false);
  });
  menu.addEventListener('focusout', (e) => {
    if (e.relatedTarget && !menu.contains(e.relatedTarget)) saetMenu(false);
  });
  // Klik på det emne, der allerede vises, ændrer ikke adressen. Luk derfor menuen her.
  links.forEach((link) => link.addEventListener('click', () => saetMenu(false)));

  window.addEventListener('hashchange', () => visSide(location.hash.slice(1) || 'forside', true));

  visSide('forside', false);
  visSide(location.hash.slice(1), false);
})();
