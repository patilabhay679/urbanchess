# AGENTS.md

> Instructions for LLM-based coding agents working on this project.

## Test Suite

- All E2E tests live in `test_suite/tests/`
- Visual tests in `test_suite/tests/visual/`
- Interaction tests in `test_suite/tests/interaction/`
- Test utilities in `test_suite/lib/` and `test_suite/modules/`
- Screenshots saved to `test_suite/test-results/`

## Commands

```bash
cd test_suite
npm test                    # Run all tests
npm run test:visual         # Run visual tests only
npm run test:interaction    # Run interaction tests only
npm run test:headed         # Run with browser visible
```

## Rules

- The chess app dev server runs on port 5173 (auto-started by Playwright)
- Tests use headless Chromium by default
- Each test takes screenshots at key steps and a final screenshot on completion
- The Stockfish engine (lite variant, ~1.8MB WASM) is served from `/engine/`
- Engine auto-moves after 3 seconds if it's the computer's turn at game start
- When writing new tests, set the computer player to human first to prevent auto-move interference
- Always run `npm install` after adding new dependencies
- After changes, run tests to verify they still pass
