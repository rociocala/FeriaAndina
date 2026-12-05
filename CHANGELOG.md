# Changelog

All notable changes to Feria Andina are documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.1] - 2026-12-04

### Fixed

- Enforce bearer authentication and cooperative ownership on product and order endpoints.
- Prevent reading or changing orders belonging to another cooperative.
- Add measured Vitest coverage support for the final quality report.

## [1.1.0] - 2026-12-04

### Added

- End-to-end browser MVP for selecting a cooperative, browsing stock, building a cart, and creating orders.
- PostgreSQL and pg-mem database adapters, order routes, transactional stock validation, and Supertest integration coverage.
- Vite development server with API proxy, typed cart state, and `calcularTotal`.
- `docs/plan.md`, `docs/bitacora.md`, `docs/impacto.md`, and `docs/cheatsheet.md` for Tarea 6.

### Changed

- OpenAPI now marks the catalog and order operations as implemented.
- `npm run check` now includes TypeScript, lint, and Vitest; CI also checks types.

## [1.0.1] - 2026-12-04

### Added

- README with setup instructions and an explicit status for implemented and documented-only API operations.
- OpenAPI 3.1 contract for `GET /productos` and the documented order endpoints.
- Pull request CI workflow for `npm ci`, lint, and Vitest.
- `npm run check` for local lint and test verification.
- Reusable GitHub Copilot prompt `/describir-pr`.

### Changed

- Bumped the project patch version for backward-compatible documentation and development automation updates.
