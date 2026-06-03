# SkyHouse Challenge

Thank you for the opportunity to complete the SkyHouse Agency challenge.

I focused on meeting the technical requirements of the assessment, but I also wanted to care about
the review experience itself. The project is designed as a clear, visual, navigable presentation so
the SkyHouse team can move through each exercise without hunting for context across disconnected
files.

## About The Challenge

The assessment asks for a fullstack campaign performance experience:

1. **Part 1 - Campaign Dashboard**: read campaign CSV data, calculate metrics, and show a dashboard.
2. **Part 2 - OpenAI Campaign Insights**: integrate with an external API to generate campaign
   insights.
3. **Part 3 - Bug Hunt**: fix five intentional bugs in an Express backend and explain the fixes.
4. **Part 4 - System Design**: describe how I would design a reliable system for real-time
   conversion events and live dashboard updates.

Instead of presenting only isolated screens, I organized the work as a small review journey.

## Visual-Novel Inspired Experience

The interface is inspired by visual novels and narrative games: the reviewer starts from an intro
screen, chooses chapters, advances dialogue, and sees each technical artifact inside the same flow.

My goal was to make the presentation feel closer to a guided product walkthrough than a raw code
repository. Each chapter combines:

- the real exercise deliverable;
- short explanations of technical decisions;
- visible validation evidence;
- navigation to the next exercise.

I wanted the review path to feel clear, visual, progressive, and pleasant for the SkyHouse team.

## What Is Implemented

### Part 1 - Campaign Dashboard

- Seed CSV at `data/campaigns.csv`.
- CSV upload from the frontend.
- Backend parsing and validation.
- Local PostgreSQL persistence.
- Campaign metrics: spend, revenue, conversions, ROAS, and CPA.
- Minimum ROAS filtering.
- Summary cards, campaign table, and revenue-by-campaign chart.

### Part 2 - OpenAI Campaign Insights

- `POST /api/campaigns/insights`.
- Backend-owned prompt construction from the selected dataset.
- OpenAI key kept environment-only.
- Safe no-key state when `OPENAI_API_KEY` is not configured.
- Zod validation for model responses.
- UI states for loading, unavailable, error, and success.

### Part 3 - Bug Hunt

- Original fixture preserved under `references/bug-hunt/`.
- Corrected isolated implementation under `api/src/bug-hunt/`.
- Five tests covering:
  - `express.json()`;
  - correct ROAS formula;
  - safe error response;
  - numeric ROAS filtering;
  - numeric spend aggregation.
- Visual cards with before/after code, symptom, root cause, fix, and validation evidence.

### Part 4 - System Design

- Detailed options document at `docs/system-design-options.md`.
- Comparison between three paths:
  - simple MVP;
  - balanced production;
  - more scalable event-driven architecture.
- Final answer selects the balanced production option while explaining how I would evolve from the
  MVP toward a larger architecture if volume justified it.
- Plain-English blocks explain terms such as webhook, queue, worker, SSE, and event bus.

## Chosen Architecture

The project uses a straightforward architecture with clear responsibilities.

### Frontend

- React + Vite + TypeScript.
- Tailwind CSS.
- shadcn-compatible components.
- TanStack Query for server state.
- Feature-based organization so each assessment part stays isolated.

The frontend owns:

- chapter navigation;
- visual-novel dialogue;
- dashboard and visual artifacts;
- loading, error, empty, and success states;
- technical explanations and visible evidence.

### Backend

- Node.js + Express + TypeScript.
- Zod for validation.
- Local PostgreSQL through Docker.
- `csv-parse` for CSV parsing.
- Vitest and Supertest for tests.

The backend owns:

- CSV parsing and validation;
- import and campaign persistence;
- metric calculation;
- dashboard endpoints;
- safe OpenAI integration;
- safe API error envelopes.

### System Design Direction

For the architecture exercise, I chose an evolutionary approach:

1. Start with a simple MVP to validate the product and data model.
2. Evolve to a balanced architecture with queues, workers, retries, idempotency, and SSE.
3. Move toward an event bus and stream processing if event volume becomes very high.

This balances pragmatism and seniority: build something realistic first, while keeping a clear path
toward reliability and scale.

## Folder Structure

```text
.
|-- api/
|   `-- src/
|       |-- campaigns/          # campaign domain, metrics, parsing, and insights
|       |-- bug-hunt/           # isolated Part 3 bug-fix implementation
|       |-- db/                 # PostgreSQL connection and migrations
|       |-- http/               # response envelopes and HTTP helpers
|       `-- routes/             # Express routes
|-- data/
|   `-- campaigns.csv           # challenge seed CSV
|-- docs/
|   |-- assessment.md           # assessment source
|   |-- architecture.md         # project architecture notes
|   |-- system-design-options.md# detailed Part 4 options
|   `-- handoff.md              # current state and validation notes
|-- references/
|   `-- bug-hunt/               # original bug-hunt fixture
|-- specs/
|   `-- */                      # Spec Kit specs, plans, and tasks
`-- web/
    `-- src/
        |-- components/         # shell, dialogue, and primitives
        |-- data/               # assessment chapters
        |-- features/           # dashboard, insights, bug hunt, and system design
        |-- hooks/              # frontend integration hooks
        `-- types/              # frontend shared types
```

## How To Run

Install dependencies:

```bash
npm install
```

Start the local database and run migrations:

```bash
npm run db:up
npm run db:migrate
```

Run API and web:

```bash
npm run dev:api
npm run dev:web
```

Useful URLs:

- Web app: `http://127.0.0.1:5173`
- API health: `http://localhost:3000/api/health`
- Campaign dashboard API: `http://localhost:3000/api/campaigns`
- Campaign insights API: `http://localhost:3000/api/campaigns/insights`

## Validation

```bash
npm run test
npm run typecheck
npm run lint
npm run build
```

## Optional Environment Variables

```bash
OPENAI_API_KEY=...
OPENAI_MODEL=...
```

If `OPENAI_API_KEY` is not configured, Part 2 still works locally and shows a safe unavailable
integration state.

## Thank You

Thank you again for the challenge and the opportunity.

I tried to treat the review experience as part of the product: not only making the features work,
but also making the reviewer path clearer, more visual, and more pleasant. I hope the chapter-based
experience helps show both the technical implementation and the care put into product thinking,
communication, and delivery.
