# Landbrugs app 2

En hjemmeside, der giver hurtigt indblik i:

- priser på korn
- priser på gødning
- priser på brugte maskiner
- grøn trepart

Siden skal vise tallene med grafer og billeder, og man vælger emne i dropdown-menuer.

**Status:** Forsiden, menuen og designet er klar. Grafer og tal mangler endnu.

## Teknik

Almindelig HTML, CSS og JavaScript uden byggetrin. Graferne laves med Chart.js. Der skal ikke installeres andet end en browser.

Alt på siden kan ses af dem, der åbner den. Læg derfor aldrig nøgler eller adgangskoder i koden.

## Sådan starter du projektet

Dobbeltklik på `index.html`. Siden åbner i din browser og kræver ingen installation.

## Mapper og filer

Findes nu:

| Fil | Indhold |
|-----|---------|
| `README.md` | Beskrivelse af projektet |
| `AGENTS.md` | Regler for alle AI-modeller |
| `CLAUDE.md` | Henviser Claude Code til `AGENTS.md` |
| `ROADMAP.md` | Opgaver og status |
| `DATAKILDER.md` | Hvor tallene kommer fra, og hvordan de må bruges |
| `AI-opsaetning.md` | Den oprindelige startprompt. Reglerne i `AGENTS.md` er de gældende |
| `.gitignore` | Filer, der ikke må komme på GitHub |
| `index.html` | Hele siden: forside og de fire emner |
| `css/style.css` | Farver, skrift og layout |
| `js/menu.js` | Dropdown-menuen, og hvilket emne der vises |
| `billeder/` | Egne tegninger (SVG), som vi frit må bruge |

Planlagt:

| Sti | Indhold |
|-----|---------|
| `data/` | Priser og tal, gemt som JavaScript-filer, så siden kan åbnes uden en server |

## Samarbejde

- Regler for AI-modeller: [AGENTS.md](AGENTS.md)
- Opgaver: [ROADMAP.md](ROADMAP.md)
