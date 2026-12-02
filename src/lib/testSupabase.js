
import { supabase } from './supabase-client'

export async function testSupabase() {
  const { data, error } = await supabase.auth.getSession()

  if (error) {
    console.error('Supabase error:', error)
    return
  }

  console.log('Supabase connection successful!')
  console.log('Current session:', data.session)
}
