import { supabase } from "@/lib/supabase"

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
