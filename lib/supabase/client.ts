import { createClient } from "@supabase/supabase-js";

/**
 * Browser-safe Supabase client (anon key). Read-only access to public data
 * (published posts, roadmap). All writes go through server routes.
 */
export function supabaseBrowser() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
