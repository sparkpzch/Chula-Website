# Setup Guide — Chula Healthcare Game

Step-by-step for the confirmed stack: **AWS Amplify** (frontend) + **Cloudflare R2** (videos + profile pics) + **NeonDB** (production Postgres) + **Docker** (local Postgres). See `plan.md` for the cost/architecture rationale.

---

## 1. Prerequisites

- Node.js 20+, Yarn, Docker Desktop
- A Cloudflare account (for R2)
- A NeonDB account
- An AWS account (for Amplify)

---

## 2. Local development

```bash
git clone <repo-url>
cd chulawebsite
yarn install

# Start local Postgres
docker compose up -d

# Configure env
cp .env.example .env
yarn prisma generate
yarn prisma db push        # creates tables + the email/score indexes
yarn prisma db seed        # or: yarn db:seed (loads prisma/seed.sql)

yarn dev                   # http://localhost:3000
```

With `NEXT_PUBLIC_R2_URL` unset in `.env`, videos are served from `public/video/` and profile-picture upload goes nowhere useful yet (R2 credentials required — see step 4). Everything else works locally without R2.

---

## 3. Video pipeline status

- All Thai-named clips (`คลิปที่ 7.mp4`...`คลิปที่ 20.mp4`) were renamed on disk to `7.mp4`...`20.mp4`, and the app code (`src/lib/video-config.ts`) now points at those names.
- All remaining space/parenthesis filenames (`Feed back 1.X.mp4`, `Clip game 1.X.mp4`, `Teacher X.mp4`, `FB Game 2.X (Answer Y).mp4`, etc.) were renamed to kebab-case and re-encoded with `ffmpeg -crf 28 -movflags +faststart` to shrink file size for R2 egress/Amplify bandwidth.
- **Known gap**: `Clip game 1.8.mp4` and `Clip game 1.9.mp4` were never present in `public/video/Game1/` — they were missing before this pass too. `clipgame1_8.tsx`, `clipgame1_9.tsx`, and the question-8 video lookup in `questionvideo.tsx` will show a broken video until those two files are supplied (drop them in as `Game1/clipgame-1-8.mp4` / `Game1/clipgame-1-9.mp4` — the config already expects those names).

Run `du -sh public/video` to see the post-compression size before uploading.

---

## 4. Cloudflare R2 setup (you run this)

1. **Create the bucket**: Cloudflare dashboard → R2 → Create bucket → name it `chula-healthcare` (or your choice).
2. **Enable public access**: Bucket → Settings → Public access → allow, or connect a custom domain. Note the public URL — it looks like `https://pub-xxxxxxxx.r2.dev`.
3. **Create an API token**: R2 → Manage API Tokens → Create API Token → Object Read & Write, scoped to the bucket. Save the **Access Key ID** and **Secret Access Key** — they're shown once.
4. **Note your Account ID** (right sidebar of the R2 dashboard) — your S3-compatible endpoint is `https://<ACCOUNT_ID>.r2.cloudflarestorage.com`.
5. **Upload the videos** (preserve the `Game1/`, `Game2/` folder structure so `video-config.ts` doesn't need changes):

   ```bash
   npx wrangler login
   npx wrangler r2 object put chula-healthcare/Game1/introduction.mp4 --file=public/video/Game1/introduction.mp4
   # repeat per file, or loop:
   cd public/video
   for f in Game1/*.mp4 Game2/*.mp4; do
     npx wrangler r2 object put "chula-healthcare/$f" --file="$f"
   done
   ```

6. **Test**: open `https://pub-xxxxxxxx.r2.dev/Game1/introduction.mp4` (or your custom domain) directly in a browser and confirm it plays.

---

## 5. Point the app at R2

Add to `.env` (local) and Amplify Console → Environment Variables (production):

```
NEXT_PUBLIC_R2_URL    = https://pub-xxxxxxxx.r2.dev
R2_ENDPOINT           = https://<ACCOUNT_ID>.r2.cloudflarestorage.com
R2_BUCKET             = chula-healthcare
R2_ACCESS_KEY_ID      = <from step 4.3>
R2_SECRET_ACCESS_KEY  = <from step 4.3>
```

Restart `yarn dev` (or redeploy on Amplify) — every video and the profile-picture upload (`/api/r2-upload`) now go through R2.

---

## 6. NeonDB (production database)

1. Create a project at neon.tech, copy the pooled connection string.
2. Amplify Console → Environment Variables → `DATABASE_URL` = `postgresql://user:password@ep-xxxx.region.aws.neon.tech/neondb?sslmode=require`
3. From your machine (or Amplify's build shell), run once against Neon: `DATABASE_URL="<neon-url>" yarn prisma db push` — this creates the tables and the `email`/`score` indexes (already defined in `prisma/schema.prisma`) directly on Neon.
4. Seed if needed: `DATABASE_URL="<neon-url>" psql "$DATABASE_URL" -f prisma/seed.sql`
5. Set up **UptimeRobot** (https://uptimerobot.com, free): new monitor → HTTP(s) → `https://your-app.amplifyapp.com/api/health` → check every 5 min. This keeps Neon's compute from cold-starting (Neon suspends idle branches).

---

## 7. AWS Amplify (production hosting)

1. Amplify Console → New app → connect this GitHub repo.
2. Amplify auto-detects `amplify.yml` (already configured: installs deps, runs `prisma generate`, builds).
3. Set all environment variables from steps 5 and 6 above in Amplify Console → Environment Variables (never commit real credentials — `.env.production` in this repo is comments-only by design).

   > **⚠️ Two gotchas that will cost you hours — read this.**
   >
   > **(a) Secrets ≠ Environment variables.** Amplify's console has both. Values stored under **Secrets** do NOT appear in `environmentVariables` and are NOT picked up by the build. Put `DATABASE_URL` under **Environment variables**. Verify from the terminal — the console can display a value that isn't actually stored:
   > ```bash
   > aws amplify get-app --app-id <APP_ID> --query 'app.environmentVariables | keys(@)'
   > ```
   > An empty `[]` means Amplify has nothing, no matter what the console shows. Set it properly with:
   > ```bash
   > aws amplify update-app --app-id <APP_ID> --environment-variables "DATABASE_URL=<url>"
   > ```
   >
   > **(b) Console env vars never reach the SSR runtime.** By AWS design, they exist only in the build container, so `process.env` is empty of user variables inside the Lambda. This repo handles that two ways: `amplify.yml` writes them into `.env.production` during the build, and `next.config.ts` inlines them into the server bundle. Prisma additionally receives the URL explicitly via `datasourceUrl` in `src/lib/prisma.ts`, since Prisma reads `process.env` from inside `node_modules` where Next.js cannot inline.
   >
   > Saving an environment variable does **not** rebuild the app, and "Redeploy this version" reuses the old artifact. Force a genuine fresh build:
   > ```bash
   > aws amplify start-job --app-id <APP_ID> --branch-name main --job-type RELEASE
   > ```
4. Set `NEXT_PUBLIC_SITE_URL` to your Amplify app URL (used nowhere critical yet, but keep it accurate for future use).
5. Deploy. First build takes longer (installs deps); subsequent builds use the `node_modules`/`.next/cache` cache defined in `amplify.yml`.

---

## 8. Final cleanup (only after step 4 is verified working in production)

Once videos are confirmed loading from R2 in the deployed Amplify app:

```bash
git rm -r public/video/
git commit -m "chore: remove local videos, now served from Cloudflare R2"
git push
```

This drops ~2+ GB from the repo and from what Amplify has to serve/bundle.

---

## 9. Known follow-ups (not fixed in this pass — flagging for a decision)

- `PATCH /api/users` (`src/app/api/users/route.ts`) updates any user's score given just their email, with no auth/session check. Anyone who knows or guesses a registered student email can overwrite that user's leaderboard score. Worth adding a session token or a shared secret header before this goes fully public, if the leaderboard matters for grading/integrity.
- `Clip game 1.8.mp4` / `Clip game 1.9.mp4` are missing source assets (see section 3).
