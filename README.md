# CloudWise — service-model and cost advisor
**Name / Roll no:** <FAZALURRAHMAN> / <2500320100494> · **Problem:** 2 CloudWise
**Summary:** Recommends cloud service and deployment models, compares costs, simulates scaling.

## System parameters
Target utilisation 70%, minimum instances 1, scale-up delay 1 hour. Set in `lib/config.js` (with the rate card).

## Architecture (add diagram PNG here)
- Frontend: Next.js pages on Vercel — PaaS
- Backend: Next.js API routes as Vercel serverless functions — PaaS
- Database: Neon Postgres (free) — managed DBaaS (PaaS)
- Storage: none needed. App is stateless; all state is in Postgres.

## Proof of zero cost
Vercel Hobby + Neon Free only. No card entered, no paid plan started.

## Scaling to 800 users
Serverless functions scale per request automatically. First to fail: Neon free compute (scale-to-zero cold start, connection limits) — mitigated by the pooled serverless driver; then Vercel Hobby limits (100k calls/month) which pause, never bill. Estimation is pure CPU math with no DB, so it scales best.

## Setup and API
`npm install && cp .env.example .env.local && npm run dev`
Env: `DATABASE_URL` (Neon connection string), `ROLL_NO`.
- `GET /health` → `{roll_no, problem, commit}`
- `POST /api/estimate` body: `{"users":500,"storageGb":100,"dataOutGb":50,"osControl":false,"onCampus":false,"curve":[24 numbers]}` → `{options, sim, recommendation, breakEvenMonth, peakRps}`; 400 with `{error}` on bad input
- `POST /api/scenarios` `{name, workload}` → `{id,url}`; `GET /api/scenarios` list; `GET /api/scenarios?id=ID`
- Pages: `/`, `/scenario/{id}`, `/compare`, `/how-we-decide`

## Links
- Live demo: https://cloud-wise-eta.vercel.app
- Health: https://cloud-wise-eta.vercel.app/health
- GitHub: https://github.com/fazalansari532-dot/CloudWise
- Demo video: VIDEO-KA-LINK-YAHAN

## Declaration
My own work. AI tools used: <declare, Claude (Anthropic) for code scaffolding and debugging. I understand and can explain every file.>.
