# StudyPath – Smart Student Learning Platform

Universal study organization for any subject or education level, built with [Lovable](https://lovable.dev).

## Features

- Dashboard with real study totals, activity, topic completion, and upcoming work.
- Subjects and topics: create, edit, complete, delete, search, colors and icons.
- Planner: day/week/agenda views, subject/type/status filters, session and task CRUD.
- Progress: completed hours, weekly trends, subject completion and streaks.
- Goals: deadlines, editable progress, completion and calculated achievements.
- Assistant: explicitly offline, budget-based schedule suggestions that can be added to the planner.
- Settings: profile, weekly hours, week start, JSON backup export/import, sample removal and reset.

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
bun install
bun run dev
```

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS

## Architecture & persistence

TanStack file routes live in `src/routes`. Shared editors and navigation live in `src/components/app`. `src/lib/store.tsx` provides the existing data model in `src/lib/types.ts`. Metrics in `src/lib/metrics.ts` calculate progress from completed entries, not invented scores.

Data is saved in localStorage under `studypath:data:v1` after hydration. First visits load marked sample entries. There are no accounts or cross-device synchronization; clearing browser data removes the saved plan. Export a JSON backup in Settings first. Import explicitly confirms replacement. No backend service is required for the current product.

## AI integration boundary

No live AI provider is connected. The working Assistant uses `src/lib/offline-plan.ts`, a deterministic schedule generator, and labels all output as offline. `src/lib/ai.functions.ts` is an unimplemented server-only integration boundary, not a live AI service. Setting a key alone does not enable AI. Future integration requires Lovable Cloud and a server-side provider call through Lovable's gateway, input validation and error handling; private keys must stay in Project Settings → Secrets and never browser code. Do not import the stub into the offline planner.

## Checks

`bun run test` runs routing, learning calculation, storage, achievement, and offline scheduling tests. `bun run build` creates a production bundle for local development; Lovable automatically runs compilation and TypeScript checks during editing.

## Screenshots

Placeholder: add desktop Dashboard, mobile Planner, and Subjects screenshots here when preparing a release.
