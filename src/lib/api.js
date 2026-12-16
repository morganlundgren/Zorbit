import { isLocalTestMode, supabase } from "@/lib/supabase"

let sessionPromise = null

// Ser till att det finns en inloggad (anonym) användare och returnerar sessionen.
// Säker att anropa flera gånger: själva inloggningen sker bara en gång (viktigt i
// utvecklingsläget, där React kör effekter två gånger och annars skulle skapa två användare).
// Sessionen sparas av Supabase i localStorage, så samma webbläsare behåller samma användare.
export function ensureSession() {
	sessionPromise ??= (async () => {
		const { data } = await supabase.auth.getSession()
		if (data.session) return data.session
		const { data: created, error } = await supabase.auth.signInAnonymously()
		if (error) throw error
		return created.session
	})().catch((error) => {
		// Gör det möjligt att försöka igen om inloggningen misslyckades
		sessionPromise = null
		throw error
	})
	return sessionPromise
}

export async function getMyProfile() {
	const session = await ensureSession()
	const { data, error } = await supabase
		.from("profiles")
		.select("*").eq("id", session.user.id)
		.single()
	if (error) throw error
	return data
}

export async function saveDisplayName(displayName) {
	const session = await ensureSession()
	const { data, error } = await supabase
		.from("profiles")
		.update({ display_name: displayName.trim() })
		.eq("id", session.user.id)
		.single()
	if (error) throw error
	return data
}

// Dagens poängfördelning: { n, mean, stddev, my_score, below, buckets: [{ start, count }] }.
// Utan datum använder databasen dagens datum (UTC).
export async function getDistribution(date) {
	await ensureSession()
	const { data, error } = await supabase.rpc("get_distribution", date ? { p_date: date } : {})
	if (error) throw error
	return data
}

// Har spelaren redan avslutat dagens runda (UTC-dag, som databasen räknar)? Läser bara spelarens egen
// rad i daily_results (RLS), så inget skapas om spelaren inte har spelat.
export async function hasPlayedToday() {
	const session = await ensureSession()
	const today = new Date().toISOString().slice(0, 10)
	const { data, error } = await supabase
		.from("daily_results")
		.select("round_date")
		.eq("user_id", session.user.id)
		.eq("round_date", today)
		.maybeSingle()
	if (error) throw error
	return data !== null
}

// Antal dagar i rad spelaren har avslutat en runda (0 om serien är bruten). Räknas av databasen i UTC-dagar.
export async function getStreak() {
	return gameRpc("get_streak")
}

let resumePromise = null

async function gameRpc(name, params = {}) {
	await ensureSession()
	const { data, error } = await supabase.rpc(name, params)
	if (error) throw error
	return data
}

// React StrictMode får inte skicka två samtidiga återupptagningar.
export function resumeDailyRound() {
	resumePromise ??= gameRpc("resume_daily_round").finally(() => { resumePromise = null })
	return resumePromise
}

export async function startDailyQuestion(date, questionId) {
	const before = performance.now()
	const result = await gameRpc("start_daily_question", { p_date: date, p_question_id: questionId })
	const remaining = Date.parse(result.deadline) - Date.parse(result.server_now)
	if (!Number.isFinite(remaining)) throw new Error("Invalid question deadline")
	return Math.max(0, remaining - (performance.now() - before))
}

export function submitDailyGuess(date, questionId, guess) {
	return gameRpc("submit_daily_guess", { p_date: date, p_question_id: questionId, p_value: guess })
}

// Endast den separata lokala testsessionen byts ut; inga resultat raderas.
export async function resetLocalTestSession() {
	if (!isLocalTestMode) throw new Error("Lokalt testläge är inte aktiverat")
	const { error } = await supabase.auth.signOut({ scope: "local" })
	if (error) throw error
	sessionPromise = null
	resumePromise = null
}
