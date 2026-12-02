---
description: Avsluta sessionen – commit, push, merge till main, lös konflikter och ta bort session-branchen
---

Avsluta sessionen enligt stegen nedan. Stanna och fråga användaren om något oväntat händer (t.ex. du står inte på en `session/`-branch, eller en konflikt kräver ett produktbeslut).

1. Notera nuvarande branch (`git branch --show-current`). Den ska börja på `session/`. Annars: stoppa och fråga.
2. `git status` – stage:a relevanta ändringar (inga hemligheter som `.env`) och commit:a med ett tydligt meddelande som sammanfattar sessionens arbete. Hoppa över om inget finns att committa.
3. `git push -u origin <session-branch>`.
4. `git fetch origin && git checkout main && git pull origin main`.
5. `git merge <session-branch>`.
   - Vid konflikter: läs båda sidorna, lös dem så att båda ändringarnas avsikt bevaras, kör `npm run build` (och lint/test om de finns) för att verifiera, och slutför med `git add` + `git commit`.
   - Är konflikten oklar (någon annans arbete skulle gå förlorat): fråga användaren.
6. `git push origin main`.
7. När – och först när – main är pushad och allt ligger i main: ta bort branchen
   `git branch -d <session-branch>` och `git push origin --delete <session-branch>`.
8. Rapportera kort: vad som mergades, om konflikter löstes, och att branchen är borttagen.
