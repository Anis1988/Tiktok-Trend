# Trend Videos

Makes short vertical videos about what's trending, emails you a preview, and after you approve sends them to your TikTok drafts. Nothing is posted without your OK.

## How it works

1. **GitHub Actions** (`.github/workflows/generate.yml`, daily or "Make a video now"):
   "My channel" niche (category → subcategories that take turns → focus words; Google News + specialist feeds + YouTube
   trending in that category, `src/lib/niches.ts`) or Google Trends (SerpApi backup with `SERPAPI_API_KEY`) + Wikipedia most-read spikes + YouTube trending + hot Reddit news links (optional, `REDDIT_CLIENT_ID`/`REDDIT_CLIENT_SECRET`) → Claude writes a script from the headlines (structured output, daily cap) →
   Kokoro AI voice (Piper as backup) → real photos (Wikimedia, NASA, Openverse), animated charts and maps (`pipeline/lib/graphics.ts`), Pixabay stock clips (or Pexels) → ffmpeg (1080×1920, zooms, crossfades, word-by-word
   captions, -14 LUFS sound, optional soft music, hook card, keyword pop, sound effects, progress bar, niche look,
   end card; options in Videos → Video style & effects) → saved in Netlify Blobs → review email (EmailJS).
   "Check the script first" stops after the script (status `script`); the app's Build button re-runs the job with `render_id`.
2. **Netlify** hosts the app (`src/`) and small functions (`netlify/functions/`): list videos, stream them,
   approve/reject (signed email links work without logging in), settings, TikTok login.
   "Make a video now" takes an optional subject (also on GitHub's Run workflow form); each run attaches the MP4 under "Artifacts" for 7 days.
3. **Approve** → `publish.yml` uploads the video to your TikTok inbox/drafts (Content Posting API). You add a sound,
   turn on "AI-generated content", and post from the TikTok app. Before TikTok is connected: download and post yourself.
4. **Other platforms**: approved videos also get one Send button per connected platform (Settings): **YouTube Shorts**
   (uploaded as Public by default; Unlisted or Private in Settings), **Facebook Reels** (saved as a draft on your Page) and **Instagram Reels** (no drafts in the API:
   posts publicly after you confirm). Each runs `publish.yml` with a `platform` input (`netlify/lib/youtube.ts`, `meta.ts`).

## Setup

See the **Guide** tab (Setting it up) or `.env.example` for every key and where to get it.

TikTok developer app (developers.tiktok.com): products **Login Kit** + **Content Posting API**, scopes
`user.info.basic,video.upload`, redirect `https://<your-site>/api/tiktok/callback`. Needs TikTok's review.

YouTube: Google Cloud project with **YouTube Data API v3**, OAuth client (Web), redirect `https://<your-site>/api/connect/youtube/callback`,
`GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` in Netlify and GitHub. Facebook & Instagram: Meta app (Facebook Login for Business),
redirect `https://<your-site>/api/connect/meta/callback`, `META_APP_ID` / `META_APP_SECRET` in Netlify.

## Run locally

```bash
npm install
npm run dev:full      # app + functions via Netlify CLI
TTS_FAKE=1 MANUAL=1 npm run generate   # pipeline test with a test tone instead of the voice (needs the env vars)
```

## Costs

Claude script: about 1–4 cents per video. Everything else uses free tiers (Piper, Pixabay, GitHub Actions, EmailJS, Netlify).
