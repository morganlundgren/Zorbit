# Zorbit

Kör `npm install` och skapa en `.env.local` med `VITE_SUPABASE_URL` och `VITE_SUPABASE_ANON_KEY`. Använd endast en publik nyckel. Starta sedan med `npm run dev`. Anonym inloggning måste vara aktiverad i Supabase.

## Lokalt testläge

Kör `npm run dev:test` för att spela flera testrundor samma dag. Efter varje avslutad runda finns knappen **Play again (local test)**. Den skapar en ny anonym testidentitet för nästa runda och använder en webbläsarsession som är separat från den vanliga spelarens session. Laddar du om sidan under en runda gäller samma återupptagningsregler som vanligt. Testläget finns bara i Vites utvecklingsläge.

Testrundorna sparas i den Supabase-databas som appen är kopplad till. De skapar anonyma användare och resultat som kan påverka exempelvis statistik. Försök inte rensa dem genom att radera vanliga spelares data; använd helst en separat testdatabas om det är möjligt.

## Daglig runda

Spelkoden använder Supabase-funktionerna `resume_daily_round`, `start_daily_question` och `submit_daily_guess` samt befintliga tabeller för frågor, profiler, gissningar och resultat. Dessa databasfunktioner finns i den gemensamma databasen men deras SQL-definitioner ingår inte i repot. Den äldre `submit_guess` är inte längre tillgänglig för appens användare.

Varje anonym användaridentitet får en runda per UTC-dag. En fråga som är aktiv vid omladdning räknas som obesvarad. Tidigare svar och ett avslutat resultat återställs. En annan webbläsare eller rensade webbläsardata kan skapa en ny anonym identitet. Servern tillåter fem sekunders nätverksmarginal efter timerns 30 sekunder; en modifierad klient kan utnyttja marginalen.

Kör `npm test`, `npm run build` och `npm run lint` för lokala kontroller. UI-testerna använder simulerade API-svar och ersätter inte ett test mot Supabase.
