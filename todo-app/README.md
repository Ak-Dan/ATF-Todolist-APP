# Tasko — to-do list web app

**Team:** Solutions Builder

| Name | Role | Country |
|---|---|---|
| Olanrewaju Aderibigbe | Lead | Nigeria |
| Folasewa Ogunsola | Member | Nigeria |
| Daniel Akanbi | Member | Nigeria |
| Lydia Gasenna Mongale | Member | South Africa |
| Oliver Asumadu | Member | Ghana |

**Live URL:** _https://atf-todolist-app-fntg.vercel.app_ · **Test account:** `judge@example.com` / `JudgePass123!`

## What was built
A to-do app with user accounts. Users sign up, log in/out, and manage their own lists and items: create/rename/delete lists (with confirmation), add/edit/tick/delete items, see open counts per list. Extras: All/Open/Done filter, "clear completed", dark mode (follows system), keyboard-friendly with screen-reader labels.

## Stack and hosting
- Next.js 15 (App Router, React 19)
- Supabase: Postgres + Auth (passwords hashed by Supabase Auth, never stored in plain text)
- Hosted on Vercel (HTTPS by default)

## Security model
- `middleware.js` redirects signed-out visitors to `/login` before any page renders.
- **Row Level Security** on `lists` and `items` (`supabase/schema.sql`): every query is filtered to `auth.uid()` in the database, so editing URLs or API requests cannot reach another user's data. Items can only be added to lists the user owns.
- Only the public anon key is used in the browser. The service-role key is used only by the local seed script and is never committed (`.env*` is git-ignored).

## Run locally
1. Create a free project at supabase.com.
2. In **SQL Editor**, run `supabase/schema.sql`.
3. In **Authentication → Providers → Email**, turn off **Confirm email** (so sign-up logs in immediately).
4. `cp .env.example .env.local` and fill in the URL and keys (Project Settings → API).
5. `npm install && npm run dev` → http://localhost:3000
6. Optional test account: `npm run seed` (needs Node 20+ and the service-role key in `.env.local`).

## Deploy (Vercel)
1. Push to GitHub (share with judges if private).
2. Import the repo in Vercel; add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` as environment variables; deploy.
3. In Supabase **Authentication → URL Configuration**, set Site URL to your Vercel URL.
4. Run `npm run seed` locally (pointing at the same Supabase project) to create the test account, then confirm you can log in on the live URL.

## Known issues
- Changes are saved on each action, but the page refetches after every change, so very slow connections feel laggy.
- No password reset or sharing yet.
