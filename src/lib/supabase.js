import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !anonKey) {
  throw new Error(
    'Saknar VITE_SUPABASE_URL eller VITE_SUPABASE_ANON_KEY. Kopiera .env.example till .env.local och fyll i värdena.',
  )
}

// Testläget har en egen session, skild från den vanliga spelarens inloggning.
export const isLocalTestMode = import.meta.env.DEV && import.meta.env.MODE === 'localtest'

// Använd bara den publika nyckeln här, aldrig service_role.
export const supabase = createClient(url, anonKey, isLocalTestMode ? {
  auth: { storageKey: 'zorbit.local-test.auth', storage: window.sessionStorage },
} : undefined)
