import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// Dev/test only: `npm run dev:mock` swaps in an in-browser fake backend (removed from production builds).
const useMock = import.meta.env.VITE_USE_MOCK === "true";

if (!useMock && (!url || !key)) {
  // eslint-disable-next-line no-console
  console.error("Missing VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY. Copy .env.example to .env.");
}

export const supabase = useMock
  ? (await import("./mockClient")).mockClient
  : createClient(url, key, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
    });
