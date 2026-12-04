import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !anonKey) {
  throw new Error(
    'Saknar VITE_SUPABASE_URL eller VITE_SUPABASE_ANON_KEY. Kopiera .env.example till .env.local och fyll i värdena.',
  )
}

// Delad Supabase-klient. Använd bara den publika nyckeln här, aldrig service_role.
export const supabase = createClient(url, anonKey)
