# Startprompt til AI-opsætning

Sådan bruger du filen:

1. Opret en tom mappe på PC'en, fx `C:\Projekter\mit-projekt`.
2. Åbn mappen i Claude Code, Codex eller Antigravity.
3. Ret de tre linjer under "Om projektet" herunder.
4. Kopiér alt under stregen ind som din første besked.

---

Du skal sætte et projekt op, som jeg bygger sammen med tre AI-værktøjer: Claude Code, Codex og Antigravity. De deler den samme lokale mappe og det samme GitHub-repository. Svar mig på dansk.

## Om projektet

- Navn: [SKRIV NAVN]
- Idé: [SKRIV 2-5 LINJER OM HVAD DET SKAL KUNNE]
- Teknik: [SKRIV ØNSKER, ELLER "foreslå selv det enkleste"]

## Det skal du gøre

1. Tjek at Git og GitHub CLI (`gh`) er installeret, og at jeg er logget ind på GitHub. Mangler noget, så forklar mig trin for trin, hvad jeg skal gøre, og vent på mig. Bed mig aldrig om at skrive adgangskoder eller tokens i chatten.
2. Tjek om mappen allerede indeholder filer. Overskriv ikke noget uden at spørge.
3. Opret de fire filer herunder: `AGENTS.md`, `CLAUDE.md`, `README.md` og `ROADMAP.md`.
4. Opret en `.gitignore`, der passer til teknikken. Den skal altid udelukke `.env` og andre filer med nøgler eller adgangskoder.
5. Kør `git init` med `main` som hovedbranch, og lav første commit.
6. Vis mig navnet på det repository, du vil oprette, og vent på mit ja. Opret det derefter som **privat**, og push.
7. Foreslå 5-10 opgaver til roadmappen ud fra idéen. Vent på min godkendelse, før du skriver dem ind.
8. Begynd ikke at kode endnu.

## Fil 1: AGENTS.md

```markdown
# Regler for alle AI-modeller

Flere AI-værktøjer arbejder på dette projekt. Følg reglerne hver gang.

## Før du starter
1. Kør `git status`. Er der ændringer, som ikke er committet, så stop og spørg mig.
2. Kør `git pull --ff-only`. Fejler det, så stop og forklar hvorfor.
3. Læs `README.md` og `ROADMAP.md`.
4. Arbejd kun på den opgave, jeg har nævnt. Er den allerede "I gang" hos en anden, så stop og spørg.
5. Sæt opgaven til "I gang" i `ROADMAP.md` med dit navn og din branch. Commit og push den ændring til main med det samme, så de andre kan se den.

## Mens du arbejder
- Hold dig til opgaven. Finder du andre problemer, så tilføj dem under "Idéer og fejl" i roadmappen.
- Læg aldrig nøgler, adgangskoder eller `.env`-filer på GitHub.
- Brug aldrig `git push --force` eller `git reset --hard`, og slet ikke andres arbejde.

## Når du er færdig
1. Test at det virker. Fejler noget, så sig det tydeligt.
2. Sæt opgaven til "Færdig" i `ROADMAP.md`, og skriv en kort note til den næste model.
3. Opdatér `README.md`, hvis projektet skal startes eller bruges på en ny måde.
4. Commit med opgavenummer, fx `1.2: Tilføj login`, og push.
5. Fortæl mig kort, hvad du har ændret, og hvordan jeg selv kan prøve det.

## Når to modeller arbejder samtidig
- Kun én model må arbejde i hovedmappen på main.
- Den anden skal bruge sin egen branch i sin egen mappe (git worktree), fx:
  `git worktree add ../projekt-opgave-1.3 -b opgave-1.3`
- Skift aldrig branch i hovedmappen, mens en anden model arbejder der.
- Flet først til main, når jeg beder om det. Hent nyeste main ind i branchen, løs konflikter, test, og flet derefter.
```

## Fil 2: CLAUDE.md

Filen skal kun indeholde denne ene linje, uden kodeblok:

```
@AGENTS.md
```

## Fil 3: README.md

Skriv den ud fra "Om projektet": hvad projektet er, hvordan man starter det, og hvordan mapperne er bygget op. Henvis til `AGENTS.md` for regler og `ROADMAP.md` for opgaver.

## Fil 4: ROADMAP.md

```markdown
# Roadmap

Status: Klar, I gang, Færdig, Blokeret

| Nr. | Opgave | Færdig når | Status | Model | Branch | Note |
|-----|--------|------------|--------|-------|--------|------|

## Idéer og fejl
```

Slut af med en kort liste over, hvad der er oprettet, og hvad jeg skal gøre nu.
