# FieldWise – AI Advisor for Farmers

Mobile-first webapp for smallholder farmers in South Africa. Hybrid chat advisor with guided topics, simulated photo diagnosis, and external data integrations.

## Tech

- Next.js (App Router), TypeScript
- Tailwind CSS
- Hugging Face Inference API (Llama 3)
- APIs: Open-Meteo (weather), OpenFarm (crop guides), optional commodities API (market)

## Env

Copy `.env.local.example` to `.env.local` and fill values:

- `HUGGINGFACE_API_KEY` — required for real AI responses
- `COMMODITIES_API_KEY` — optional market data
- `NEXT_PUBLIC_BASE_URL` — optional, defaults to same-origin during runtime

## Run

```bash
npm run dev
```

Visit http://localhost:3000.

## Deploy

- Push to a Git repo and import in Vercel.
- Add environment variables in Vercel project settings.
- No special config needed; Next.js defaults work.

## Notes

- Photo-based diagnosis is simulated for MVP.
- Session data (user info, chat) is stored in localStorage only.
- Sources are shown when external APIs are used.
- UI is minimalist and mobile-first with institutional styling.
