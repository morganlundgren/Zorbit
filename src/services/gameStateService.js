
import { supabase } from '../lib/supabase-client'

// Hämta spelarens pågående spelomgång
export async function getGameState(userId) {
  const { data, error } = await supabase
    .from('game_sessions')
    .select('*')
    .eq('user_id', userId)
    .eq('status', 'in_progress')
    .maybeSingle()
  return data
}

// Skapa en ny spelomgång
export async function createGameState(userId) {
  const { data, error } = await supabase
    .from('game_sessions')
    .insert({
      user_id: userId,
      screen: 'home',
      question_index: 0,
      phase: 'question',
      answers: [],
      status: 'in_progress',
    })
    .select()
    .single()
  return data
}

// Uppdatera spelarens spelstatus
export async function updateGameState(sessionId, updates) {
  const { data, error } = await supabase
    .from('game_sessions').update({...updates,updated_at: new Date().toISOString(),})
    .eq('id', sessionId).select().single()

  return data
}
