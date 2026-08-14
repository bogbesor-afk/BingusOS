import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let cachedClient: SupabaseClient | null = null;
let cachedOwnerId: string | null = null;

export function createAdminClient(): SupabaseClient {
  if (cachedClient) return cachedClient;
  cachedClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
  return cachedClient;
}

// BingusSchool is single-tenant: there is exactly one account (Benjamin's),
// and there is no login screen anymore, so every request runs as that one
// owner via the service role key instead of a browser session.
export async function getOwnerUserId(): Promise<string> {
  if (cachedOwnerId) return cachedOwnerId;
  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.listUsers();
  if (error || !data?.users?.length) {
    throw new Error(
      "No owner account found in Supabase yet - sign up once first so BingusSchool has an account to run as."
    );
  }
  cachedOwnerId = data.users[0].id;
  return cachedOwnerId;
}
