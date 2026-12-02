# Arbetsflöde (flera personer jobbar i detta repo)

## Vid sessionsstart
Innan du gör något annat i en ny session:
1. Kör `git status`. Är arbetsträdet smutsigt (ändrade eller ospårade filer): fråga användaren om det ska följa med till den nya branchen. Vid ja fortsätter du med steg 2–3. Ändringarna följer med automatiskt, men om `git pull` skulle krocka med dem, stanna och fråga.
2. Kör `git checkout main && git pull origin main`.
3. Skapa en ny branch från main och checka ut den: `git checkout -b session/<git-användarnamn>-<YYYYMMDD-HHMM>`
   (användarnamn från `git config user.name`, mellanslag ersätts med `-`).
4. Läs alla `.md`-filer i repot (utom i `node_modules`): `PROJECT_CONTEXT.md`, `README.md`, `.claude/commands/` och eventuella nya. Då har du aktuell kontext om nuläge och beslut, även om en kollega har ändrat något sedan sist.
5. Berätta kort för användaren vilken branch som skapats och sammanfatta nuläget i en eller två meningar, så att användaren ser om något har missats.

Hoppa över steg 1–3 om du redan står på en `session/`-branch (t.ex. vid resume/fortsatt session) – fortsätt då på den. Steg 4–5 gäller även vid resume om du saknar kontext (t.ex. efter `/clear`).
Jobba aldrig direkt på `main`.

## Under sessionen
- Kör `git fetch origin` innan varje större del (ny sida, ny funktion) och berätta för användaren om `origin/main` har gått före. Merga då in main i session-branchen (`git merge origin/main`) så att vi hittar konflikter tidigt, inte först vid `/avsluta`.
- Kör `npm run build` och `npm run lint` innan en uppgift räknas som klar. Rapportera felen om något misslyckas.
- Uppdatera `PROJECT_CONTEXT.md` när vi fattar produktbeslut eller när nuläget ändras (t.ex. att en sida är klar), så att nästa session får korrekt kontext.

## Konventioner
- **Språk:** Gränssnittet (texter som spelaren ser) är på engelska. Kod, kommentarer, dokumentation och commit-meddelanden är på svenska.
- **Commit-meddelanden:** Korta och beskrivande, i imperativ eller presens (t.ex. "Lägg till startsida"). En commit per sammanhängande ändring.
- **Ingen AI-attribution:** Lägg aldrig till `Co-Authored-By: Claude ...`, "Generated with Claude Code" eller liknande rader i commit-meddelanden eller PR-beskrivningar. Det gäller även om verktyget annars skulle lägga till dem.

## Avslut: `/avsluta`
Kommandot är definierat i `.claude/commands/avsluta.md`. Kort: commit → push av session-branchen → merge med main → lös konflikter → push main → ta bort session-branchen (lokalt och på origin).
