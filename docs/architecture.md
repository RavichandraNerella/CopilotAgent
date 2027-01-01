# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

- Presentation tier decision: Implement route components in `octofit-tracker/frontend/src/components` and keep all URL construction and fetch behavior in `src/api/client.ts`. Render loading, empty, success, and accessible error states for each capability.
- Logic tier decision: Keep Express route handlers thin in `src/routes/api.ts`; put validation, database operations, and capability aggregation in explicit functions in `src/services/octofitService.ts`. Convert invalid input and missing resources into deliberate 4xx responses.
- Data tier decision: Put required fields and reference types in Mongoose schemas under `src/models`; use upserts and membership reconciliation in `src/scripts/seed.ts` so repeated seeding is stable and unrelated records are preserved.
- Activity tracking approach: Validate body fields and ObjectIds, confirm that the referenced user and team exist, compute a positive points value from minutes, set `occurredAt`, and create a linked Mongoose activity. Return 400/404 for invalid or missing references rather than Mongoose cast failures.
- Team management approach: Require `name` and `mascot`, default `members` to an empty array, and retain submitted member ObjectIds. Reject missing names with 400 and expose teams through GET/POST service functions.
- Leaderboard approach: Aggregate `Activity.points` by team, join each team name, sort descending by total points, and add 1-based ranks. Return the required `teamName`, `totalPoints`, and `rank` fields.
- Workout suggestions approach: Find the user by decoded email and return 404 when absent. Match workout focus to the user's fitness goal or recent activity type, place the strongest match first, and include an explanatory `reason`.

## Test plan

- Data tier: `npm run test:data --prefix octofit-tracker/backend`
  - Result: 4 of 5 tests fail because required model validation is not implemented. The seed/idempotency test passes.
- API tier: `npm run test:api --prefix octofit-tracker/backend`
  - Result: 4 of 4 tests fail. Activity/team POST handlers return 501, leaderboard data is empty, and workout suggestions omit the required reason.
- Presentation tier: `npm test --prefix octofit-tracker/frontend`
  - Result: 15 of 15 tests fail because the route components do not yet render API data or loading, empty, and error states.
- Exercise validation: `node --test tests/exercise-validation.test.mjs`
  - Result: 2 of the repository checks fail: the README badge template values and missing `.github/steps/2-step.md`.
- Backend build: `npm run build --prefix octofit-tracker/backend`
  - Run after data and API contracts pass to catch TypeScript errors without using emitted JavaScript.
- Frontend build: `npm run build --prefix octofit-tracker/frontend`
  - Run after presentation contracts pass to verify the TypeScript and Vite production build.

Implementation order:

1. Complete Mongoose schemas and stable seed data in the data tier.
2. Implement and verify activity/team services and routes.
3. Implement leaderboard and workout suggestion services.
4. Add the frontend API integration and route states.
5. Run tier tests, builds, and exercise validation in the order above.
