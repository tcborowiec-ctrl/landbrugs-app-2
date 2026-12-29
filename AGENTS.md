# Regler for alle AI-modeller

Flere AI-værktøjer arbejder på dette projekt. Følg reglerne hver gang.

## Før du starter
1. Kør `git status`. Er der ændringer, som ikke er committet, så stop og spørg mig.
2. Er du i hovedmappen, så kør `git pull --ff-only`. Er du i en worktree, så kør `git fetch`. Fejler det, så stop og forklar hvorfor.
3. Læs `README.md` og `ROADMAP.md`.
4. Arbejd kun på den opgave, jeg har nævnt. Er den allerede "I gang" hos en anden, så stop og spørg.
5. Sæt opgaven til "I gang" i `ROADMAP.md` med dit navn og din branch. Commit og push den ændring til main med det samme, så de andre kan se den. Er du i en worktree, så følg "Når to modeller arbejder samtidig".

## Mens du arbejder
- Hold dig til opgaven. Finder du andre problemer, så tilføj dem under "Idéer og fejl" i roadmappen.
- Læg aldrig nøgler, adgangskoder eller `.env`-filer på GitHub.
- Brug aldrig `git push --force` eller `git reset --hard`, og slet ikke andres arbejde.

## Når du er færdig
1. Test at det virker. Fejler noget, så sig det tydeligt.
2. Sæt opgaven til "Færdig" i `ROADMAP.md`, hvis du arbejder på main. Arbejder du på en branch, så brug "Klar til fletning". Skriv en kort note til den næste model.
3. Opdatér `README.md`, hvis projektet skal startes eller bruges på en ny måde.
4. Commit med opgavenummer, fx `1.2: Tilføj login`, og push. Afvises et push til main, fordi en anden har pushet først, så kør `git pull --rebase` i hovedmappen og push igen. Er der konflikter, så stop og spørg mig.
5. Fortæl mig kort, hvad du har ændret, og hvordan jeg selv kan prøve det.

## Når to modeller arbejder samtidig
- Kun én model må arbejde i hovedmappen på main.
- Den anden skal bruge sin egen branch i sin egen mappe (git worktree), fx:
  `git fetch`
  `git worktree add ../projekt-opgave-1.3 -b opgave-1.3 origin/main`
- Før den anden koder, sætter den opgaven til "I gang" i den nye mappe, committer kun `ROADMAP.md` og kører `git push origin HEAD:main`. Afvises det, så kør `git fetch` og `git rebase origin/main`, og prøv igen.
- Resten af arbejdet pushes kun til branchen: `git push -u origin opgave-1.3`.
- `.env` følger ikke med i en ny worktree. Bed mig kopiere den, hvis den er nødvendig.
- Skift aldrig branch i hovedmappen, mens en anden model arbejder der.
- Flet først til main, når jeg beder om det. Gør det fra worktree-mappen: kør `git fetch` og `git merge origin/main`, løs konflikter, test, sæt opgaven til "Færdig", commit, og kør `git push origin HEAD:main`.
- Når opgaven er flettet, så spørg mig, om worktree og branch må fjernes.
