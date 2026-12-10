# Ghar Manager

Household bill tracker built with React (Vite) and Supabase. Add bills with a description, mark them paid, and watch your monthly budget shrink. Pages: Login/Signup, Home, Bills, History, AI assistant.

## Setup

1. **Supabase** → SQL Editor: run `schema.sql`, `migration_002.sql`, then `migration_003.sql` (security limits and account deletion). Run the SQL before deploying the AI function.
2. **Web app** (needs Node 18+):
   ```
   cd web
   copy .env.example .env     # then paste your project URL and ANON key (never service_role)
   npm install
   npm run dev
   ```
3. **AI assistant** (needs the [Supabase CLI](https://supabase.com/docs/guides/cli)):
   ```
   supabase login
   supabase link --project-ref <your-project-ref>
   supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
   supabase functions deploy ai-advisor
   ```
   The Anthropic key stays on the server; the browser never sees it.

## Security settings (dashboards)
- Supabase → Authentication → URL Configuration: set the Site URL, and add `http://localhost:5173/reset` (and your live `/reset` address) to Redirect URLs.
- Keep **Confirm email** on.
- CAPTCHA (optional): create a Cloudflare Turnstile widget, put the **site key** in `web/.env` as `VITE_TURNSTILE_SITE_KEY`, then enable CAPTCHA in Supabase with the **secret key**. Do the app side first, or logins will fail.
- Set a monthly spend limit in the Anthropic console.
- Turn on two-factor login for Supabase, GitHub, Anthropic and your host.

## Layout
- `web/`: the React app (`src/pages`, `src/components`)
- `schema.sql`, `migration_002.sql`: database
- `supabase/functions/ai-advisor/index.ts`: AI backend
- `index.html`, `app.js`, `style.css`, `config.js`: the old single-page version (can be deleted)
