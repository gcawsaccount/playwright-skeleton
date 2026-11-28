# Playwright + JavaScript Automation Framework (Page Object Model)

A starter framework designed to be **robust** (stable tests), **maintainable** (change once, fix everywhere) and **scalable** (parallel, sharded, multi-browser, multi-environment).

The demo app is https://www.saucedemo.com. Replace it with your own application.

## Quick start

```bash
npm install
npx playwright install --with-deps
cp .env.example .env
npm test                 # all tests, all browsers
npm run test:smoke       # only @smoke
npm run test:chromium    # one browser
npm run test:ui          # interactive UI mode
npm run report           # open last HTML report
```

## Folder structure and what each part is for

```
pw-framework/
├── .github/workflows/playwright.yml   CI/CD pipeline (sharding, report merge, artifacts)
├── config/
│   └── env.config.js                  Environment URLs and credentials (ENV=qa|staging|prod)
├── pages/                             Page Objects: one class per page
│   ├── BasePage.js                    Shared behaviour (open, url helpers). Keep thin
│   ├── LoginPage.js                   Locators + business actions for the login page
│   └── InventoryPage.js               Locators + actions for the product page
├── components/                        Reusable UI pieces used on many pages (header, modal, table)
│   └── HeaderComponent.js
├── fixtures/
│   └── test.fixture.js                Custom fixtures: injects page objects into tests
├── test-data/
│   └── users.json                     Static test data, separated from test logic
├── utils/
│   └── helpers.js                     Stateless helpers (unique ids, random data, date utils)
├── tests/
│   ├── setup/auth.setup.js            Logs in once, saves session to .auth/user.json
│   ├── smoke/                         Fast, critical-path tests (run on every PR)
│   └── e2e/                           Deeper feature and regression flows
├── playwright.config.js               Projects, browsers, retries, reporters, timeouts, tracing
├── eslint.config.js                   Lint rules (no hard waits, no .only)
├── .env.example                       Template for local secrets (real .env is git-ignored)
└── .gitignore
```

Folders you will likely add as the framework grows:

| Folder | Purpose |
|---|---|
| `api/` | API clients (use Playwright `request`) to create/clean test data and log in quickly |
| `reporters/` | Custom reporters (Slack, TestRail, Xray) |
| `tests/api/`, `tests/visual/`, `tests/a11y/` | Other test types, each with their own project in the config |
| `global-setup/teardown` | Seed or clean the environment once per run |

## Design principles and best practices

### 1. Page Object Model, done properly
- **One class per page, one component class per reusable widget.** Pages compose components (`this.header = new HeaderComponent(page)`).
- **Pages contain locators and actions; tests contain assertions.** Exception: small intention-revealing helpers like `expectError()`.
- **Actions model user intent** (`login(user, pass)`), not UI mechanics (`clickButton3()`).
- **Do not return raw selectors from pages.** Expose locators as properties so tests can use `expect(page.locator).toBeVisible()` with auto-retry.
- **Keep `BasePage` thin.** Do not wrap `click`/`fill`; Playwright already auto-waits and wrapping hides useful error messages.

### 2. Locator strategy (in priority order)
1. `getByRole` (best, also verifies accessibility)
2. `getByLabel` / `getByText` / `getByPlaceholder`
3. `getByTestId` (agree with developers on `data-testid` attributes)
4. CSS as a last resort; avoid XPath and index-based selectors (`nth-child`)

### 3. Stability (kill flakiness)
- **Never use `waitForTimeout`** (enforced by ESLint). Rely on auto-waiting and web-first assertions (`await expect(locator).toBeVisible()`).
- **Tests must be independent and order-free.** Each test creates or owns its data and can run alone, in parallel.
- **Use unique data** (`utils/helpers.js`) so parallel runs do not collide.
- **Authenticate once** (`auth.setup.js` + `storageState`) instead of logging in through the UI in every test.
- **Prefer API for setup and teardown**, UI only for what you are actually testing.
- **Mock third-party or unstable dependencies** with `page.route()`.
- **Retries are a safety net, not a fix.** Use 2 in CI, 0 locally, and investigate any test that needs a retry (the HTML report flags them as "flaky").

### 4. Fixtures over `beforeEach` boilerplate
`fixtures/test.fixture.js` creates page objects and injects them into tests. It is the right place for shared setup/teardown, test-data factories, and role-specific fixtures (admin vs. customer). Always import `test` and `expect` from the fixture file, never from `@playwright/test` directly in specs.

### 4b. Data management
- Static data in `test-data/*.json`; dynamic data generated in code.
- **Secrets only via env vars / GitHub Secrets**; never commit credentials.
- Environment config is centralised in `config/env.config.js`.

### 5. Tagging and test selection
Tag tests in the title: `@smoke`, `@regression`, `@api`, etc.
```bash
npx playwright test --grep @smoke
npx playwright test --grep-invert @slow
```
Suggested pyramid: **smoke** (fewer than 5 min, gates every PR) → **regression** (nightly / post-merge) → **cross-browser / visual** (nightly or weekly).

### 6. Naming and code conventions
- Files: `LoginPage.js` (PascalCase for classes), `login.spec.js` (kebab/lowercase for specs).
- Test titles read as behaviour: `user with expired card sees payment error`.
- One logical behaviour per test; keep tests short and readable.
- ESLint + Prettier enforced in CI and ideally via a pre-commit hook (Husky).

### 7. Debugging and observability
- Config records **trace on first retry**, **screenshot on failure** and **video on failure**.
- Open a trace with `npx playwright show-trace test-results/<test>/trace.zip`.
- Use `npm run test:ui` or `--debug` locally; `codegen` to find locators.

## CI/CD strategy (GitHub Actions)

The workflow lives in `.github/workflows/playwright.yml`.

| Trigger | What runs | Why |
|---|---|---|
| **Pull request** | `@smoke`, Chromium only | Fast feedback (minutes) and a merge gate |
| **Push to main** | Full suite, all browsers | Catch regressions after merge |
| **Nightly schedule** (weekdays) | Full suite, all browsers | Catch environment drift and flakiness |
| **Manual (`workflow_dispatch`)** | Choose env + tag filter | On-demand runs against staging, reproductions |

Key design choices:
- **Sharding**: the matrix splits tests across 4 parallel jobs (`--shard=1/4` ... `4/4`). Raise or lower the count as the suite grows.
- **Blob reports then merge**: each shard uploads a blob report; a `merge-reports` job combines them into one HTML report artifact.
- **Artifacts**: HTML report (14 days), traces/screenshots/videos on failure (7 days).
- **Concurrency control** cancels outdated runs on the same branch.
- **`forbidOnly` + retries 2** in CI via the `CI` env variable.
- **Caching**: `actions/setup-node` caches npm. `npm ci` ensures reproducible installs.
- **Timeouts**: 30 minutes per job so a hung run cannot burn minutes.
- **Least privilege**: `permissions: contents: read`.

### Setting it up in GitHub
1. Push the repo to GitHub (commit `package-lock.json`, since the workflow uses `npm ci`).
2. **Settings > Secrets and variables > Actions**
   - Secrets: `STANDARD_USER`, `STANDARD_PASSWORD`
   - Variables: `BASE_URL` (optional override)
3. **Settings > Branches**: add a branch protection rule on `main` that requires the **Playwright Tests** checks to pass.
4. Download the `playwright-report` artifact from a run, unzip, and run `npx playwright show-report`.

### Ideas for later
- Publish the HTML report to GitHub Pages or an artifact host with a PR comment link.
- Slack/Teams notification on nightly failure.
- Run inside the official `mcr.microsoft.com/playwright` Docker image for exact browser parity with local Docker runs.
- Add a `visual` project (`toHaveScreenshot`) and an `a11y` project (`@axe-core/playwright`).
- Test-impact selection: run only specs related to changed files on PRs.

## Adding a new page object and test

1. Create `pages/CheckoutPage.js` extending `BasePage` (locators in the constructor, actions as methods).
2. Register it in `fixtures/test.fixture.js`:
   ```js
   checkoutPage: async ({ page }, use) => { await use(new CheckoutPage(page)); },
   ```
3. Write `tests/e2e/checkout.spec.js` using `{ checkoutPage }` and tag the tests.
