# KayN

Playwright automation (TypeScript) with **rebrowser-playwright** anti-detection patches, **playwright-extra** + **puppeteer-extra-plugin-stealth**, **Vitest** for unit tests, and Cursor rules for test-first and adversarial review.

## Setup

```bash
npm install
npm run playwright:install
```

You must run `playwright:install` before `npm run dev` or E2E tests; otherwise Playwright will error with **Executable doesn't exist** for `chromium` / `chromium_headless_shell`. The download must match this repo’s `playwright-core` revision (see `node_modules/playwright-core/browsers.json`), not another Playwright install on your machine.

`playwright` is pinned to the same minor line as `rebrowser-playwright` so the Playwright CLI (transform loaders + browser install) matches the patched runtime. E2E runs through the **rebrowser** CLI so tests use the patched stack.

`package.json` includes an **`overrides`** entry so `playwright-core` resolves to `rebrowser-playwright-core` where possible. `playwright-extra` can still introduce a second type copy; `launchBrowser` uses a narrow cast so the public API stays typed as `rebrowser-playwright`’s `Browser`.

## Scripts

| Script                            | Purpose                        |
| --------------------------------- | ------------------------------ |
| `npm run dev`                     | Run `src/index.ts`             |
| `npm test`                        | Vitest unit tests              |
| `npm run test:coverage`           | Unit tests + coverage          |
| `npm run test:e2e`                | Playwright E2E (rebrowser CLI) |
| `npm run lint` / `npm run format` | ESLint / Prettier              |
| `npm run typecheck`               | `tsc --noEmit`                 |

## Layout

- `src/browser/` – launch (`rebrowser` + stealth plugin) and default context factory
- `src/config/` – env and browser defaults (viewport / UA rotation)
- `src/utils/` – retry, logging, waits
- `tests/unit/` – Vitest
- `tests/e2e/` – Playwright specs
- `.cursor/rules/` – test-first and adversarial review prompts

## Environment

Copy `.env.example` to `.env` and adjust `HEADLESS`, `SLOW_MO_MS`, and optional `BASE_URL`.

## Notes

- **Stealth:** `rebrowser-playwright` is the primary mitigation; `playwright-extra` applies the classic stealth plugin on top of the same Chromium launcher.
- **E2E smoke:** Uses `about:blank` + `page.evaluate` because `page.setContent` can hang with this stack in some environments; prefer navigation or evaluate for local HTML in tests if you see timeouts.
