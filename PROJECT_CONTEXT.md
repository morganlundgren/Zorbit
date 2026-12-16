# Zorbit – projektkontext

## 1. Kort sammanfattning
- Gruppprojekt (kvalitetsprojekt) i en kurs vid Umeå universitet. Vi är en studentgrupp.
- Daglig prisgissningsapp i stil med Krillion / Fermi-frågor.
- Varje dag får spelaren 5 "super random" frågor och gissar ett värde på var och en (alla frågor handlar om vikt, med enhet som mg, g, kg eller ton).
- Alla får samma runda samma dag. Resultatet kan delas och jämföras med kompisar.
- Namn i koden: **Zorbit** (se Öppna frågor om "Penny-Wise").

## 2. Spelregler och poäng
- 5 frågor per runda, en gissning per fråga.
- 30 sekunder per fråga. Man går vidare när man svarar eller när tiden tar slut; det som står i fältet skickas då in (tomt = obesvarad).
- Poäng per fråga 0–100, glidande på logaritmiskt fel: `round(100 × max(0, 1 − |log10(gissning/svar)|))`. Exakt = 100, 2× eller ½× fel ≈ 70, 10× fel = 0, inget svar = 0. Max 500 per runda. Poängen räknas i databasen; maxpoäng och zoner ligger i `src/lib/scoring.js`.
- **Längre bort från hålet = bättre** (beslut 2026-12-01, ersätter den tidigare metaforen där djupare in var bättre). Totalpoängen avgör hur långt raketen kommer.
- Zoner efter totalpoäng, inifrån och ut (namn på engelska i UI, förslag): Event Horizon (0) → Accretion Disk (100) → Outer Rim (200) → Gravity Wake (300) → Deep Space (400) → Free Space (450; i snitt 90 poäng per fråga, t.ex. fullt på fyra frågor och minst 50 på den sista). Varje zon har en kort kommentar från utomjordingen (platshållare).
- Efter varje fråga visas ett avslöjande (rätt svar, gissning, poäng, ev. ny zon) medan raketen flyttar ut. Spelaren går vidare själv med "Next item" (ingen automatisk övergång, WCAG 2.2.1).
- Poängen påverkas inte av vald valuta (bygger på procentuellt fel).

## 3. Tema och design
- **Rymdtema.** Spelaren är en utomjording som prissätter jordiska föremål.
- En UFO-stråle lyfter upp föremålen ett i taget, sedan gissar man.
- **Svart hål** som metafor: raketen håller på att dras in, och bra gissningar tar den längre bort från hålet.
- Typsnitt (design): Orbitron och Space Grotesk.
- Startsidan: svart hål-hero med fotonring och glödande knapp.
- Resultatsidan visar:
  - nivå/planet med framsteg mot nästa
  - poäng idag och streak
  - tre gissningskort (din gissning, rätt pris, procentuellt fel, skala för lågt/rätt/för högt)
  - knapparna Dela resultat, Topplista, Tillbaka till start
- Figma-fil "LOFi": Start, Under game, Efter game, Play game, Post game. Rymdvarianter på sidan "Space tema".
- MoSCoW-lista finns i FigJam.

## 4. Teknik och arkitektur (verifierat mot repot)
- **Webbapp**, inte React Native/Expo. Inga Expo-beroenden finns.
- React 19 + Vite 8 (`@vitejs/plugin-react`), JavaScript (JSX, inte TypeScript).
- Tailwind CSS 4 (`@tailwindcss/vite`) + `tw-animate-css`.
- shadcn (stil `base-nova`, `@base-ui/react`, lucide-react). Hittills finns bara `Button` i `src/components/ui/`.
- Lint: oxlint (`npm run lint`). Alias `@` → `/src` (rotrelativt i `vite.config.js`; en absolut sökväg gav dubbla React-kopior och vit sida när projektet startades från `c:\` med litet c på Windows).
- Skript: `npm run dev`, `npm run build`, `npm run preview`.
- Nuläge:
  - Startsidan är byggd i `src/pages/Home.jsx`. Det svarta hålet (`components/BlackHole.jsx`) och knappen (`components/HazardButton.jsx`) är helt i CSS (stilar i `index.css`). Effekter: roterande fotonring, pulserande glöd och glödande inre kant, ackretionsskiva, hover på "Start flight" (röd hjärtslagspuls på knappen, glidande varningsränder och hålet får starkare orange glöd; styrs av `hot`-state i `Home.jsx`), samt partiklar som spiralerar in mot mitten (`components/Particles.jsx`, `<canvas>`, pausas när fliken är dold). Animationer ska bara röra `transform`/`opacity` av prestandaskäl. Prestanda: `lib/usePerformanceTier.js` mäter bildfrekvensen och sätter `data-quality="low"` på `<html>` om den ligger under ~28 fps i två 2-sekundersfönster; då tas partiklarna bort och glödens pulser/ljusflöde stängs av (stilar i `index.css`). Knappens puls och ränder behålls i låg kvalitet. Växlingen går bara åt ett håll, men kan startas om från inställningssidan ("Try full effects again") eller stängas av ("Automatic performance"). Mätning visade att de stora CSS-lagren (glöd, kant, skiva) kostar mer än partiklarna, så WebGL för partiklarna löste inte problemet. Menyn (`components/NavBar.jsx`) är en ikonkolumn uppe till höger: ljud, inställningar (kugghjul) och skeppsval. Bakgrunden delas av start- och inställningssidan via `components/HoleBackdrop.jsx`.
  - Skärmväxling i `App.jsx` med state (`home` → `game` → `summary`, samt `settings` från menyn), ingen router. Ljudknappen i `App` styr klick, nya frågor och motorljud via `src/lib/sounds.js`. Motorljudets längd följer CSS-animationerna för boost och flykt.
  - Ljud i `src/assets/audio` från Pixabay under [Pixabay Content License](https://pixabay.com/service/license-summary/). [Klick av SoundShelfStudio](https://pixabay.com/sound-effects/technology-sci-fi-ui-click-sound-596258/), [frågeljud av RescopicSound](https://pixabay.com/sound-effects/film-special-effects-ui-beep-confirmation-228332/) och ett femsekundersutdrag ur spelarens bifogade Rocket Thrust Effect (freesound_community, 59704).
  - Spelarens valda skepp (`components/RocketShip.jsx`, delas med spelsidan) sitter på startsidan vid hålets kant uppe till vänster, med nosen från hålet (`.home-ship` i `index.css`).
  - Övergång start → spel (2,4 s, `lib/launch.js` + "Övergång start → spel" i `index.css`): vid "Start flight" ligger startsidan ovanpå spelsidan, tonas bort och det stora hålet krymper och flyter ner till spelsidans hål, med skeppet kvar vid kanten (målet mäts i DOM:en, så det följer skärmstorleken). `App.jsx` styr med `launching`. Frågan hämtas och startas först när hålet landat, så att timern inte påverkas. Med Motion på 0 % byts sidan direkt.
  - Spelsidan `src/pages/Game.jsx`: dagens fem databasfrågor visas en i taget via `QuestionRound.jsx`. Hämtningen har laddnings- och fellägen med nytt försök. Gissningar skickas till `submitDailyGuess()` och poäng och facit hämtas från databasen. Bakgrunden `components/OrbitBackdrop.jsx` visar ett mindre svart hål nere till höger (samma `BlackHole` som startsidan, så det följer reglagen på inställningssidan; partiklarna ligger på en egen canvas runt hålet via `Particles` med `holeFraction`, `sizeScale` och `trailScale`, antalet skalas till 80 % av reglaget) med tre streckade omloppsbanor utanför hålet och ett raketskepp (PNG `src/assets/shipModel.png`, nosen uppåt; motorlågan är en liten SVG bakom och det varma kantljuset från hålet är en CSS-`drop-shadow`; storleken styrs av `--ship-w` på `.orbit-anchor`) som står still på innersta banan uppe till vänster om hålet med motorn mot hålet och skakar lätt ("håller på att åka in"). Raketen kretsar inte. Propen `distance` (0–1) flyttar ut raketen mot yttersta banan; tanken är att bra gissningar senare ska ta den längre ut. Den är kopplad till den sammanlagda poängen. Bakgrunden (`.game-bg`) är nästan svart med svaga nebulosor och vinjett, plus ett animerat stjärnfält på canvas (`components/Starfield.jsx`, fast slumpfrö): stjärnorna blinkar svagt (skalas av reglaget "Blinking lights") och driver långsamt åt varsitt håll (följer ännu inte reglaget "Motion"). Används även av slutskärmen.
  - På spelsidan visas "Item x / 5" och totalpoängen på en rad direkt ovanför frågekortet (samma div som `QuestionRound`), inte i sidhuvudet.
  - Alla kort (spelsidan, slutskärmen, namnval, inställningar, skeppsval) använder klassen `.panel` i cockpit-stil (beslut 2026-12-09, ersätter de rundade glaskorten som kändes generiska): avfasade hörn via `clip-path`, tunn bärnstenskant, hörnmarkeringar och svaga statiska skanlinjer. Korten har inga dekorativa etiketter ("SCAN RESULT", "HANGAR" m.fl. togs bort 2026-12-16); håll småtexter till sådant spelaren behöver. `.panel` fungerar inte direkt på `<input>` (inga pseudoelement), så lägg fältet i en wrapper. Mindre inre rutor använder `.chamfer-sm` (raka hörn). Text: rubrik `#ffd58a`, brödtext indigo-50, etiketter indigo-200; alla AAA-kontrast.
  - Frågorna hämtas från databasen via `resumeDailyRound()`, som använder `get_todays_round()` för att skapa dagens runda om den saknas. Frågor saknar facit före inskickning.
  - Poäng och avslöjande: `submitDailyGuess()` skickar gissningen; `RevealCard.jsx` visar svaret och poängen från databasen. Knappen efter avslöjandet startar nästa fråga direkt, utan en separat startskärm. Ett osäkert inskick kan återförsökas med samma fråga och databasen returnerar det redan sparade svaret. Påbörjade och avslutade rundor återställs via databasfunktionerna.
  - Kamerazoom i `OrbitBackdrop.jsx`: `distance` = totalpoäng / 500. Poängen räknas om till en färdsträcka (`progress()`) där alla zongränser och full poäng ligger på lika stora avstånd, även om zonerna är olika breda i poäng. Raketens "världsradie" går 1,3 → 11 hålradier medan scenen (hål, partiklar, zonband i `.orbit-scene`) skalas ner (zoom ≈ 1 → 0,27), så raketen på skärmen bara flyttar 1,3 → 3 hålradier och alltid syns. Zonerna visas som ett stillastående färgband (radialgradient i `.orbit-zones`) från varmt nära hålet till kallt längre ut; Free Space har ingen färg. Passerade zongränser ligger kvar som svaga bärnstenslinjer. Nästa zongräns markeras extra: en tunn linje som pulserar svagt (`--fx-pulse`) och en etikett (`.orbit-label`, t.ex. "ACCRETION DISK · 100") där raketens väg korsar gränsen. Från 450 poäng (Free Space, bara möjligt på sista frågan) har hålet släppt taget (`.is-free`): zonerna och partiklarna bleknar, raketen tänder motorn och flyger iväg ut ur bild medan hålet krymper samtidigt tills det inte syns (`--escape` i `index.css`; med rörelse av försvinner båda direkt). Kort motoreffekt (`.orbit-boost`) vid varje förflyttning. Med rörelse av (inställningen eller "minska rörelse") hoppar allt direkt.
  - Skeppsvalet: `src/pages/ShipSelection.jsx` (Rocket/Boat/Pixel rocket/Escape pod/Astronaut/Paper plane, valet sparas i `localStorage` under `zorbit.selectedShip`). Skeppslistan och bildimporterna ligger i `src/lib/ships.js` (bilder måste importeras, inte refereras som `/src/assets/...`, annars fungerar de bara i dev). Knappen i menyn (`NavBar`) är en grå linjeikon, `components/RocketIcon.jsx` (banor från `src/assets/shipoutline.svg`, `currentColor`, 2,6 px icke-skalande streck). Tanken är att ikonen senare följer valt skepp; en kontur av piratskeppet är ritad i Figma (`shipoutline-pirate`) men inte exporterad än.
  - `src/pages/RoundSummary.jsx` är en tillfällig slutskärm: totalpoäng, uppnådd zon, dagens poängfördelning (staplar + normalkurva + "bättre än X %", se `components/DistributionChart.jsx` och `lib/stats.js`) och poäng per fråga. Under "Back to start" räknar `components/NextFlightTimer.jsx` (`lib/countdown.js`) ned till nästa UTC-midnatt, när nya frågor kommer ("Next flight in HH:MM:SS"). Fördelningen hämtas med `getDistribution()` och visas först när någon har spelat; kurvan ritas först vid minst 10 spelare (`MIN_PLAYERS`), annars bara staplarna. Den riktiga resultatsidan (Figma "Post game") saknas.
  - **Inställningssida** `src/pages/Settings.jsx` med fyra reglage (0–100 %): Particles, Blinking lights, Motion, Glow, förvalen Low/Medium/High, Reset och en brytare för automatisk prestanda. Värdena hanteras av `components/SettingsProvider.jsx` (kontext i `lib/settings-context.js`), sparas i `localStorage` (`zorbit.settings.v1`, bara när användaren ändrar något) och sätts som CSS-variabler `--fx-pulse`, `--fx-motion`, `--fx-glow` (se början av hålets CSS i `index.css`). Partikelantalet skickas som prop till `Particles`. Utan sparade val gäller OS-inställningen "minska rörelse": då startar partiklar, blinkande ljus och rörelse på 0 %. Rörelse 0 % pausar animationerna via `data-fx-motion="off"` på `<html>`. Pulsen skalas i keyframes (vid 0 % står ljuset still på ett mittvärde); nya animationer som blinkar eller rör sig bör använda variablerna.
- Typsnitt installerade: Orbitron Variable (rubrik, `font-orbitron`), Space Grotesk Variable (brödtext, `font-grotesk`) och Geist Variable.

## 5. Data och backend (Supabase)

**Lokalt testläge:** `npm run dev:test` aktiverar en separat anonym session i webbläsarens sessionStorage. Efter en avslutad runda kan man börja en ny med en ny testidentitet. Det ändrar inte den vanliga spelarens session, men testrundorna sparas i den Supabase-databas som appen är kopplad till och kan påverka statistik. `npm run dev` och produktionsbygget behåller normal dagsgräns.

**Databasändring:** Serverstyrd återupptagning och en runda per anonym identitet och UTC-dag finns i den gemensamma databasen. SQL-definitionerna ingår inte i repot (de lästes ur databasen 2026-12-09); se "Spelflödet" nedan. Den gamla `submit_guess` ska vara stängd för klienter (verifiera med `has_function_privilege`).
*Beslutat 2026-12-02: Supabase är backend. Paketet `@supabase/supabase-js` och klienten `src/lib/supabase.js` används för att hämta dagens frågor och skicka in gissningar. Databasen returnerar poäng och facit. Valuta/pris är inte längre aktuellt eftersom alla frågor handlar om vikt.*
- **Nycklar:** `.env.local` (eller `.env`, ignoreras av git) med `VITE_SUPABASE_URL` och `VITE_SUPABASE_ANON_KEY` (publika nyckeln). Mall i `.env.example`. Aldrig secret-/service_role-nyckel i `VITE_`-variabler. Vid hosting måste variablerna läggas in i hostens miljöinställningar.
- **Inloggning:** Supabase anonym inloggning (`signInAnonymously`), inga konton krävs. Måste slås på i Supabase. Byggt: `src/lib/api.js` (`ensureSession`, `getMyProfile`, `saveDisplayName`); `App.jsx` hämtar profilen vid start.
- **Visningsnamn (byggt):** första gången (när `profiles.display_name` är tomt) visar `App.jsx` sidan `src/pages/ChooseName.jsx` (2–20 tecken) innan startsidan. Misslyckas hämtningen av profilen släpps spelaren in ändå (ska ändras senare). Namnen är inte unika och har inget filter. Längdregeln bör också finnas som SQL-spärr (`display_name_length`). Användare som skapades innan triggern fanns saknar profilrad och måste fyllas på med `insert into public.profiles (id) select id from auth.users on conflict do nothing;`.
- **Tabeller (finns i databasen):**
  - `profiles` (1:1 med `auth.users`, skapas av trigger).
  - `questions` (prompt, `answer_value`, `unit` mg/g/kg/ton, `image_path`, `alt_text`, `fun_fact`, `active`). Fast enhet per fråga, ingen omräkning till basenhet.
  - `daily_rounds` (datum, position 1–5, fråga). Gör historiken stabil i stället för datum som slumpfrö.
  - `guesses` (en rad per användare och fråga, `guess_value`, `score`).
  - `daily_results` (totalpoäng per användare och dag; underlag för normalfördelningen).
  - `round_progress` (en rad per användare och dag: aktiv fråga och starttid; ger återupptagning och serverstyrd timer).
  - `player_app_state` (spelartillstånd per användare; används inte av den här koden än, ursprunget oklart).
- **Spelflödet (funktioner, alla security definer; klienten anropar via `src/lib/api.js`):**
  1. `resume_daily_round()` anropar `get_todays_round()` (skapar dagens runda om den saknas: advisory lock, LRU-urval av aktiva frågor, aldrig använda först), skapar/låser raden i `round_progress` (en per användare och UTC-dag) och returnerar `round_snapshot(datum)` plus `active_question_id` och `started_at`. Snapshoten har dagens fem frågor och `result` (gissning, poäng, rätt svar, kuriosa) bara för besvarade frågor.
  2. `start_daily_question(datum, fråga)` kräver att frågan är nästa obesvarade i ordning, sparar `active_question_id` och `started_at` och returnerar `deadline` (+30 s) och `server_now`. Anropas den igen för samma aktiva fråga returneras den ursprungliga deadlinen, så en omladdning ger ingen extra tid (den automatiska avslutningen i `resume_daily_round` är bortkommenterad och behövs inte).
  3. `submit_daily_guess(datum, fråga, värde)` kräver att frågan är aktiv, mäter tiden på servern (svar senare än 35 s räknas som obesvarade; fem sekunders marginal för nätverket), anropar `finish_round_question` som räknar poängen (`100 × max(0, 1 − |log10(gissning/svar)|)`, 0 vid tomt svar), sparar i `guesses`, rensar aktiv fråga och skriver `daily_results` efter femte gissningen. Redan besvarad fråga returnerar bara snapshoten.
  4. `get_distribution(datum)` returnerar `{ n, mean, stddev, my_score, below, buckets }` (histogram i 50-poängssteg, `below` = antal spelare med lägre poäng än den som anropar; `security definer`, släpper bara ut aggregat). Den anropas av slutskärmen via `getDistribution()`. `get_streak()` finns men anropas inte av klienten än. Streak sparas inte. SQL:en ligger fortfarande inte i repot.
  5. Äldre `submit_guess()` (utan tidskontroll och ordning) finns kvar i databasen men ska inte kunna köras av klienter.
- **RLS:** `profiles`, `guesses`, `daily_results` och `player_app_state` läser man bara sina egna rader i (`profiles` och `player_app_state` kan även ändras/skrivas av ägaren). `questions`, `daily_rounds` och `round_progress` saknar policyer och är därmed stängda för klienten (annars kan man läsa svaret i förväg). Skrivning till `guesses` och `daily_results` sker bara via funktionerna. En event-trigger (`rls_auto_enable`) slår på RLS på nya tabeller i `public`.
- Dagens datum räknas i UTC (dagsbyte 01:00/02:00 svensk tid); under spelets gång ger ett dagsbyte felet "round expired". Spärren mot spel flera gånger gäller per anonym användare, så en ny webbläsare eller rensad lagring ger en ny runda.
- Bilder: Supabase Storage-bucket `question-images` (publik läsning).

## 6. Beslutat vs. föreslaget vs. avvisat
**Beslutat**
- Daglig runda med 5 frågor, samma för alla. 30 sekunder per fråga.
- Rymdtema med utomjording och svart hål; längre bort från hålet = bättre.
- Zonerna runt hålet visas som färgband, inte streckade snurrande ringar; passerade gränser ligger kvar och nästa gräns markeras. Free Space börjar på 450 och betyder flykt: raketen flyger iväg. Inget moderskepp (beslut 2026-12-09). Zonnamnen behålls.
- Glidande poäng 0–100 per fråga på logaritmiskt fel, zoner efter totalpoäng, avslöjande efter varje fråga, kamerazoom ut från hålet.
- Webbstack enligt repot (React, Vite, Tailwind, shadcn).

**Föreslaget / ej slutgiltigt**
- Visning per fråga: åtta alternativ (signalstyrka, scannerskärpa, stjärnstyrka, stråle, dockning, skala/våg, gummiband på tallinje, avkodning). Rekommendation: skala med stjärnglöd.
- Delbart resultatkort (konstellation av dagens tre stjärnor).
- Streak som omloppsbana eller stjärnkarta.
- Utomjordingens ansikte som reagerar på gissningen.
- Haptik.
- Pixelart-version av svarta hålet som lättare alternativ.
- Extra rundtyp "hitta något mitt emellan två referenspunkter" (möjligt senare).

**Avvisat**
- Tung shader-variant ("ray-marching") av svarta hålet – för tung.
- Krillions "djupare/längre bort"-känsla i visningen per fråga.

## 7. Så jobbar vi
- Utforska gärna många förslag först ("fler förslag"), välj sedan. Beslut bekräftas uttryckligen.
- Lofi först: tydlig struktur går före polish.
- Gruppen delar Figma-filen och projektet.
- Git: varje session jobbar på en egen `session/`-branch som skapas vid start. `/avsluta` committar, pushar, mergar till main, löser konflikter och tar bort branchen. Se [CLAUDE.md](CLAUDE.md).

## 8. Öppna frågor
**Skillnader mellan bakgrund och repo**
- Bakgrunden nämner React Native (Expo) som första idé; repot är en ren webbapp (React + Vite). Repot gäller.
- Valutadetektion via `expo-localization` är inte aktuell med webbstacken.
- README är bara rubriken "Zorbit".

**Namn**
- Koden använder "Zorbit". "Penny-Wise" förekommer inte i repot. Är Zorbit det slutgiltiga namnet?

**Produkt**
- Visningen per fråga: vilket av de åtta alternativen väljs?
- Zonnamn och utomjordingens kommentarer är förslag. Ska zonerna heta något annat (t.ex. Spaghettifiering)?
- Hosting? (Backend är Supabase, se sektion 5.) Delning och topplista är inte designade än.
- Vad ska "Topplista" jämföra (vänner, alla)? Behövs konton?
