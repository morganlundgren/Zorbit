# Arbetsflöde (flera personer jobbar i detta repo)

## Vid sessionsstart
Innan du gör något annat i en ny session:
1. Kör `git status` – är arbetsträdet smutsigt, fråga användaren innan du byter branch.
2. Kör `git checkout main && git pull origin main`.
3. Skapa en ny branch från main och checka ut den: `git checkout -b session/<git-användarnamn>-<YYYYMMDD-HHMM>`
   (användarnamn från `git config user.name`, mellanslag ersätts med `-`).
4. Berätta kort för användaren vilken branch som skapats.

Hoppa över steg 1–3 om du redan står på en `session/`-branch (t.ex. vid resume/fortsatt session) – fortsätt då på den.
Jobba aldrig direkt på `main`.

## Avslut: `/avsluta`
Kommandot är definierat i `.claude/commands/avsluta.md`. Kort: commit → push av session-branchen → merge med main → lös konflikter → push main → ta bort session-branchen (lokalt och på origin).
