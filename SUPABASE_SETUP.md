# Supabase setup

1. Create a Supabase project.
2. In the SQL editor, run `supabase/migrations/20261220061500_nexora_core.sql`.
3. Configure authentication providers and email templates as needed.
4. Set these Vercel environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `GEMINI_API_KEY` only if real Gemini features are enabled
5. Redeploy the application. The migration creates a profile and preferences row for each new authenticated user.

The frontend uses the Supabase anon key only. Do not add the Supabase service-role key to any `VITE_*` variable or frontend source.
