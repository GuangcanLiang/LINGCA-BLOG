# Repository Guidelines

## Project Structure & Module Organization

This is a Next.js 16 App Router blog written in strict TypeScript. Routes and health endpoints live in `app/`; reusable UI is in `app/components/`. Content logic belongs in `lib/`, while MDX articles live in `content/posts/` and static files in `public/`. Tests are separated under `tests/unit/` and `tests/e2e/`. Deployment and monitoring configuration is under `infra/`; architecture and operations notes are in `docs/`.

## Build, Test, and Development Commands

Use Node.js 22+ and pnpm 10 (via Corepack).

- `pnpm install`: install locked dependencies.
- `pnpm dev`: start the local site at `http://localhost:3000`.
- `pnpm lint`: run the Next.js ESLint rules.
- `pnpm typecheck`: check TypeScript without emitting files.
- `pnpm test`: run Vitest unit tests once; use `pnpm test:watch` while developing.
- `pnpm test:e2e`: run Playwright against desktop Chrome and Pixel 7 profiles. Install its browser once with `pnpm exec playwright install chromium`.
- `pnpm build`: create a production build.
- `pnpm check`: run linting, type checks, unit tests, and a production build.

Copy `.env.example` to `.env.local` before local development.

## Coding Style & Naming Conventions

Follow the existing TypeScript style: two-space indentation, double quotes, semicolons, and trailing commas in multiline constructs. Prefer named exports for shared modules and default exports for Next.js pages. Use PascalCase for components, camelCase for functions and variables, and kebab-case for filenames, route segments, and post slugs. Import root modules through the `@/` alias. Keep content retrieval behind `ContentRepository` in `lib/content.ts`.

## Testing Guidelines

Vitest discovers `tests/unit/**/*.test.ts`; Playwright discovers tests in `tests/e2e/`. Name tests after observable behavior and add a regression test with each bug fix. There is no configured coverage threshold, so prioritize content parsing, filtering, routes, accessibility-facing selectors, and health checks. Run `pnpm check` plus `pnpm test:e2e` before opening a pull request.

## Commit & Pull Request Guidelines

The current history uses Conventional Commits, for example `feat: initialize production-ready technical blog`. Continue with focused prefixes such as `feat:`, `fix:`, `docs:`, or `test:` and write imperative summaries. Pull requests should explain the motivation and user-visible impact, link relevant issues, list verification commands, and include screenshots for UI changes. Keep unrelated refactors in separate commits.

## Security & Configuration

Never commit `.env.local`, credentials, private keys, database backups, or real deployment secrets. Treat values in `infra/` as templates and review domain, image, and ACME placeholders before deployment.
