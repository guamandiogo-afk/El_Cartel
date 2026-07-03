import { createClient } from '@supabase/supabase-js'

// Cliente Admin con Service Role Key — puede confirmar usuarios, eliminarlos, etc.
// SOLO usar en server actions, NUNCA exponer al cliente
export function createAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}
