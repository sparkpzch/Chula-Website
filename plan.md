# Plan — Chula Healthcare Game

## Architecture

| Layer    | Service           | Cost            |
| -------- | ----------------- | --------------- |
| Frontend | AWS Amplify       | ฿0 (free tier)  |
| Videos   | Cloudflare R2     | ฿0 (free egress)|
| Database | NeonDB PostgreSQL | ฿0 (free tier)  |
| **Total**|                   | **฿0 / month**  |

**Budget: 3,500 ฿ → Remaining: ~3,458–3,500 ฿**

---

## Why This Stack

- **AWS Amplify** — CI/CD + SSR hosting, free tier covers HTML/JS/CSS (< 5 GB/month)
- **Cloudflare R2** — zero egress fees; 200 users × 2 GB sessions = ~400 GB video bandwidth at ฿0
- **NeonDB** — free forever (no 12-month limit like AWS RDS), already configured, built-in connection pooling

---

## ⚠️ Critical Issues Found

1. **36 MP4 files (~1 GB) live in `public/video/`** — currently served through Amplify, which has only 15 GB free bandwidth. Just 7–8 users blow past the free tier (~฿2,000+/month at 200 users).
2. **Thai filenames with spaces** (`คลิปที่ 7.mp4`, `FB Game 2.1 (Answer 2).mp4`) break as URLs — must be renamed before uploading to R2.
3. **Missing `/api/s3-upload` route** — login page calls it, but the file doesn't exist. Must be replaced with an R2 upload route.

---

## Implementation Phases

### Phase 1 — Cloudflare R2 (Highest Priority)
- [ ] Create R2 bucket `chula-healthcare` (APAC region) with public access enabled
- [ ] Install FFmpeg, compress all 36 videos (`-crf 28 -movflags +faststart`)
- [ ] Rename all files to ASCII/URL-safe names (see table below)
- [ ] Upload via `wrangler r2 object put ...`
- [ ] Test all video URLs load in browser

**Rename mapping:**

| Old | New |
|-----|-----|
| `Introduction.mp4` | `introduction.mp4` |
| `Introduction+Game.mp4` | `introduction-game.mp4` |
| `Introduction Game 2.mp4` | `introduction-game-2.mp4` |
| `คลิปที่ 7.mp4` … `คลิปที่ 20.mp4` | `clip-7.mp4` … `clip-20.mp4` |
| `Clip game 1.2.mp4` | `clipgame-1-2.mp4` |
| `Clip game 1.6.mp4` | `clipgame-1-6.mp4` |
| `Clip game 1.8.mp4` | `clipgame-1-8.mp4` |
| `Clip game 1.9.mp4` | `clipgame-1-9.mp4` |
| `Clip game 1.10.mp4` | `clipgame-1-10.mp4` |
| `Feed back 1.1.mp4` … `Feed back 1.10.mp4` | `feedback-1-1.mp4` … `feedback-1-10.mp4` |
| `Teacher 1.mp4` … `Teacher 8.mp4` | `teacher-1.mp4` … `teacher-8.mp4` |
| `Question 2.1.mp4` | `question-2-1.mp4` |
| `FB Game 2.1 (Answer 2).mp4` | `fb-game-2-1-answer-2.mp4` |
| `FB Game 2.1 (Answer 3).mp4` | `fb-game-2-1-answer-3.mp4` |
| `FB Game 2.2 (Answer 3).mp4` | `fb-game-2-2-answer-3.mp4` |
| `FB Game 2.3 (Answer 3).mp4` | `fb-game-2-3-answer-3.mp4` |
| `FB Game 2.4 (Answer 1).mp4` | `fb-game-2-4-answer-1.mp4` |
| `FB Game 2.5 (Answer 2).mp4` | `fb-game-2-5-answer-2.mp4` |
| `FB Game 2.6 (Answer 1).mp4` | `fb-game-2-6-answer-1.mp4` |
| `FB Game 2.7 (Answer 2).mp4` | `fb-game-2-7-answer-2.mp4` |
| `FB Game 2.8 (Answer 2).mp4` | `fb-game-2-8-answer-2.mp4` |

### Phase 2 — Code Changes
- [ ] Create `src/lib/video-config.ts` — centralize all 36 R2 video URLs
- [ ] Update all 46 quiz/intro components to use `VIDEOS.*` config (remove hardcoded `/video/...` paths)
- [ ] Add `preload="metadata"` to all `<video>` tags
- [ ] Update `next.config.ts` — replace S3 hostname with R2 public hostname
- [ ] Create `/api/r2-upload/route.ts` — replace the missing `/api/s3-upload`
- [ ] Update login to call `/api/r2-upload` instead of `/api/s3-upload`

### Phase 3 — NeonDB Best Practices
- [ ] Add indexes in NeonDB SQL editor:
  ```sql
  CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
  CREATE INDEX IF NOT EXISTS idx_users_score ON users(score DESC);
  ```
- [ ] Set up UptimeRobot (https://uptimerobot.com, free) to ping `/api/health` every 5 min → prevents NeonDB cold starts

### Phase 4 — Amplify Environment Variables
Set these in Amplify Console → Environment Variables (not in code):

```
DATABASE_URL          = postgresql://...@ep-xxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
NEXT_PUBLIC_R2_URL    = https://pub-XXXXXXXX.r2.dev
R2_ENDPOINT           = https://ACCOUNT_ID.r2.cloudflarestorage.com
R2_BUCKET             = chula-healthcare
R2_AUTH_TOKEN         = <your R2 token>
NEXT_PUBLIC_SITE_URL  = https://your-app.amplifyapp.com
```

### Phase 5 — Cleanup
- [ ] Verify all videos load correctly from R2 in production
- [ ] Remove `public/video/` from the repository:
  ```bash
  git rm -r public/video/
  git commit -m "chore: remove local videos, now served from Cloudflare R2"
  git push
  ```

---

## Bandwidth Impact

| Scenario (200 users, 2 GB/session) | Before | After |
|------------------------------------|--------|-------|
| Amplify bandwidth used | ~400 GB | ~5 GB |
| Amplify cost | ~฿2,023 | ฿0 |
| R2 egress | — | ~400 GB @ ฿0 |
| **Monthly total** | **~฿2,023+** | **฿0** |
