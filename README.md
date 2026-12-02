# ScopeGuard AI

Paste a Statement of Work and a client message. Get a scope matrix with exact contract quotes, effort and cost estimates, Jira-ready tickets, and a change order email.

## Run locally
```bash
npm install
cp .env.example .env.local   # add ONE API key
npm run dev                  # http://localhost:3000
npm test
```

## Deploy
1. Push to GitHub (`main`).
2. Import the repo in Vercel.
3. Add `GOOGLE_GENERATIVE_AI_API_KEY` (or `OPENAI_API_KEY`) under Environment Variables.

## Structure
- `src/app/api/audit/route.ts`: AI endpoint (Vercel AI SDK `generateObject`, validated by Zod)
- `src/lib/schemas.ts`: output schema and cost math
- `src/lib/prompts.ts`: system prompt (treats SOW and message as data)
- `src/components/`: form, results tabs, KPI summary
- `tests/`: Vitest unit tests
- `docs/UAT-TEST-PLAN.md`: manual test cases
