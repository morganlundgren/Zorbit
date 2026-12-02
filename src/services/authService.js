

import { supabase } from '../lib/supabase-client'

export async function getOrCreatePlayer() {
  // Kontrollera om spelaren redan har en session
  const { data: sessionData, error: sessionError } =
    await supabase.auth.getSession()

  if (sessionError) {
    throw sessionError
  }

  // Återanvänd befintlig spelare
  if (sessionData.session) {
    return sessionData.session.user
  }

  // Skapa en anonym spelare om ingen session finns
  const { data, error } = await supabase.auth.signInAnonymously()

  if (error) {
    throw error
  }

  return data.user
}
