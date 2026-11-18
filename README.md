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

### Latest verification — November 18, 2026

- Full Vitest suite: **12 tests passed in 3 files**, including new shared-store persistence regressions.
- Browser checks with real personal entries: subject/topic create/edit/complete/delete; session/task validation, create/edit/complete/delete; day/week/agenda and filters; calculated progress (90 minutes, 100% topics, 1 completed task); offline plan generation and insertion; goal create/edit/complete/delete and achievements; preferences, export/import/reset, invalid backup rejection, reset cancellation, and sample removal preserving personal entries.
- All seven pages checked at **1280×1800**, **390×844**, and **320×740** with no horizontal page overflow. Mobile navigation and subject/session/goal dialogs were exercised. Fixed the planner date controls wrapping at 320px without changing the design.
- No uncaught browser errors during either browser verification script. All seven content pages have their own title, description, Open Graph, and Twitter card metadata.
- Automatic preview compilation reported **build OK** after the final source changes. A separate production build and standalone type-check result were **not independently verified**: this environment delegates those commands to the automatic harness, whose available log reports only `build OK`, not separate production/type outcomes.
- Tests used an isolated browser context and did not modify the user's browser data. No publishing or GitHub connection/import was performed.
- Existing limitations remain: browser-only storage (no accounts or cross-device sync), no live AI, and offline suggestions use fixed study times rather than resolving conflicts with existing sessions. Browser coverage used Chromium; other browser engines were not tested.

## Screenshots

Placeholder: add desktop Dashboard, mobile Planner, and Subjects screenshots here when preparing a release.
