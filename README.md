# Secret Santa 🎅

A mobile-friendly Next.js Secret Santa game. Everyone visits the same link, chooses their name, picks a mystery card, and sees only their own assignment.

## Project structure

```text
app/                    Pages, global styles, and server API routes
components/             Animated game UI
lib/names.ts            Your participants (edit here before a game)
lib/supabase-admin.ts   Server-only Supabase client
supabase/schema.sql     Database schema, secure RPC, RLS, reset command
.env.local.example      Environment variable template
```

## 1. Create Supabase

1. Create a project at [Supabase](https://supabase.com/dashboard). Save its database password somewhere safe.
2. In the project, open **SQL Editor** → **New query**.
3. Paste every line from `supabase/schema.sql`, then click **Run**.
4. Open **Project Settings** → **API Keys**. Copy the **Project URL** and the **Secret key**. The Secret key is secret: never put it in browser code or commit it to Git.

## 2. Run locally

1. Install Node.js 20 or newer.
2. In this project folder, copy `.env.local.example` to `.env.local` and fill in the two values.
3. Run `npm install`, then `npm run dev`.
4. Visit `http://localhost:3000`.

The app intentionally talks to Supabase only through Next.js server routes. The browser cannot list the draw table, and Supabase RLS denies `anon` and `authenticated` table access.

If you ran an earlier version of `schema.sql` and receive `permission denied for table draws`, run the final `grant` commands at the bottom of that SQL file once in the SQL Editor.

## 3. Deploy to Vercel

1. Create a new GitHub repository, then in this folder run:
   ```bash
   git init
   git add .
   git commit -m "Build Secret Santa"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
   git push -u origin main
   ```
2. At [Vercel](https://vercel.com/new), import that GitHub repository. Vercel recognizes Next.js automatically.
3. Before deploying, open **Environment Variables** and add `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SECRET_KEY` (Production, Preview, and Development as desired).
4. Click **Deploy**. Send friends the production URL.

## How safety works

`draw_secret_santa` is the only code that creates a draw. It takes a transaction-level PostgreSQL advisory lock, so simultaneous taps run one at a time. `giver` and `receiver` have unique constraints and a database check rejects self-draws.

Before accepting a random receiver, the function recursively tests whether every remaining giver can still be paired with an unused non-self receiver. This prevents the classic final-person-is-left-with-themself dead end. With eight participants this is tiny and fast.

The card a person taps is deliberately cosmetic: names are not embedded in cards or sent to the browser. The atomic server-side draw decides the result at the tap.

## Reset and participant changes

To reset, run this in Supabase SQL Editor:

```sql
delete from public.draws;
```

To change names, do it only **after resetting**:

1. Update `lib/names.ts` and deploy again.
2. In Supabase SQL Editor, update `participants` to match. For example, to add a name: `insert into public.participants (name) values ('New Friend');` To remove one: `delete from public.participants where name = 'Old Friend';`

Keep the file and database participant lists identical. A fresh new game is easiest: delete `draws`, then add/remove names in `participants`.

## Privacy note

There is intentionally no login, so selecting a name is not real identity verification; a friend could select someone else and see that person’s result. The database prevents bulk reading, but it cannot solve that social issue. For a little more protection, add a different PIN for each person in `lib/names.ts`, collect it in the UI, and verify it in both API routes. For true privacy, add Supabase Auth or one-time signed links.
