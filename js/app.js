// Gør siden til en app: installation, deling og besked, når der ikke er internet. Se også sw.js og app.webmanifest.
(function () {
  const ADRESSE = 'https://tcborowiec-ctrl.github.io/landbrugs-app-2/';
  const boks = document.querySelector('[data-app]');
  const find = (navn) => boks.querySelector('[data-app-' + navn + ']');
  const erApp = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

  // Virker kun på nettet, ikke når index.html åbnes direkte fra en mappe
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => { /* siden virker stadig med internet */ });
  }

  // ---------- Installation ----------
  if (erApp) {
    boks.querySelector('h2').textContent = 'Del appen';
    find('installer').hidden = true;
  } else {
    const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    const android = /Android/.test(navigator.userAgent);
    if (iphone) find('android').hidden = true;
    if (android) find('iphone').hidden = true;
    let tilbud = null;
    addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      tilbud = e;
      find('knap').hidden = false;
      find('vejledning').hidden = true;
    });
    find('knap').addEventListener('click', async () => {
      if (!tilbud) return;
      const t = tilbud;
      tilbud = null; // kan kun bruges én gang
      find('knap').hidden = true;
      find('vejledning').hidden = false;
      await t.prompt();
    });
    addEventListener('appinstalled', () => {
      find('installer').hidden = true;
      find('besked').textContent = 'Appen er installeret. Du finder den ved dine andre apps.';
    });
  }

  // ---------- Deling ----------
  const del = find('del');
  del.hidden = false;
  if (!navigator.share) del.textContent = 'Kopiér link';
  del.addEventListener('click', async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Landbrugs app 2', text: 'Priser på korn, gødning og maskiner. Åbn linket, og læg appen på din telefon.', url: ADRESSE });
      } else {
        await navigator.clipboard.writeText(ADRESSE);
        find('besked').textContent = 'Linket er kopieret. Sæt det ind i en sms eller mail.';
      }
    } catch (fejl) {
      if (fejl.name !== 'AbortError') find('besked').textContent = 'Kopiér selv linket: ' + ADRESSE;
    }
  });

  // ---------- Uden internet ----------
  const net = document.querySelector('[data-net]');
  const visNet = () => { net.textContent = navigator.onLine ? '' : 'Ingen internet. Du ser de tal, der sidst blev hentet.'; };
  addEventListener('online', visNet);
  addEventListener('offline', visNet);
  visNet();

  // En app kan ligge åben i dagevis. Hent nye tal, når den tages frem igen, men aldrig midt i en indtastning.
  const aabnet = Date.now();
  document.addEventListener('visibilitychange', () => {
    const skriver = Array.from(document.querySelectorAll('[data-tilbud] input:not([type=date])')).some((i) => i.value);
    if (!document.hidden && navigator.onLine && !skriver && Date.now() - aabnet > 3 * 3600e3) location.reload();
  });
})();
