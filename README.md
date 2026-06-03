# SkyHouse Challenge

Interactive fullstack technical assessment for the SkyHouse Agency Full Stack Developer role.

The product is a Node.js and React campaign dashboard presented as a compact visual novel. The user moves through a welcome screen and four assessment chapters, each combining the working deliverable with plain-English explanation, validation evidence, and submission-ready notes.

## Challenge Parts

1. MVP campaign performance dashboard from CSV data.
2. Third-party API integration, preferably OpenAI campaign insights.
3. Bug hunt for a provided Express backend with five intentional bugs.
4. Written system design response for reliable webhook ingestion and live dashboards.

## Intended Experience

- A welcome screen introduces the SkyHouse assessment and sets expectations.
- Each chapter has dialogue-driven framing, the actual technical artifact, and visible tests or validation output.
- The dashboard remains professional and readable, not hidden behind the story layer.
- The final chapter packages the written answer, bug explanations, and run instructions for review.

## Proposed Stack

- Frontend: React with Vite, TypeScript, shadcn/ui, Tailwind CSS, TanStack Query, accessible
  component patterns, and focused visual-novel state.
- Backend: Node.js, Express, TypeScript, CSV ingestion, Zod validation, OpenAI integration, and API
  routes.
- Persistence: local Docker PostgreSQL for imported CSV datasets and derived campaign records.
- Testing: unit tests for metrics/parsing, API tests for Express routes, and Playwright smoke tests for the main journey.
- Deployment target: Vercel or a similarly simple preview target, with clear local run instructions.

## Current Implementation

S01 is implemented as a TypeScript monorepo with:

- `api/`: Express API shell with response envelopes, Zod-ready environment validation, safe error
  handling, and `GET /api/health`.
- `web/`: React/Vite visual-novel app shell with welcome screen, chapter navigation, dialogue
  controls, shadcn-compatible primitives, Tailwind CSS, and TanStack Query provider setup.
- `data/`: reserved CSV fixture area with the SkyHouse sample campaign data.
- `docker-compose.yml`: local PostgreSQL baseline for campaign imports.

S02 implements Part 1 Campaign Dashboard MVP with:

- seeded campaign data from `data/campaigns.csv`.
- Express endpoints for active campaign dataset retrieval and CSV upload.
- backend CSV parsing, validation, metric calculation, filtering, and safe error envelopes.
- local PostgreSQL persistence for seed/upload imports, campaign records, and validation issues.
- React dashboard artifact with upload control, summary bar, minimum ROAS filter, campaign table,
  accessible ROAS status labels, revenue-by-campaign chart, loading/error/empty states, and
  validation feedback.

OpenAI calls, bug-hunt fixes, the system design answer, deployment automation, and final polish
remain scoped to later specs.

## Local Setup

Install dependencies:

```bash
npm install
```

Run validation:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

Start local services:

```bash
npm run db:up
npm run db:migrate
npm run dev:api
npm run dev:web
```

Useful local URLs:

- Web app: `http://127.0.0.1:5173`
- API health: `http://localhost:3000/api/health`
- Campaign dashboard API: `http://localhost:3000/api/campaigns`
- PostgreSQL host port: `5433` by default, mapped to container port `5432`

## Workflow

This repository uses GitHub Spec Kit artifacts in `.specify/` and `specs/`.

Recommended order:

1. Finalize the project constitution using `docs/next-spec-prompt.md`.
2. Create one focused spec for foundation and application shell.
3. Create one focused spec per assessment part.
4. Create one closeout spec for final polish, submission notes, and deployment verification.
5. Keep `docs/handoff.md`, `docs/roadmap.md`, and `docs/next-spec-prompt.md` current after every implementation step.

## Reference Projects

- `guiduck/metrobi`: challenge-per-module organization with tests and interactive explanations.
- `guiduck/tic-tac-toe`: visual-novel style intro, dialogue context, routing, hooks, and reusable screen organization.

