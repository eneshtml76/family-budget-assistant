# Family Budget Assistant

[![Build](https://github.com/eneshtml76/family-budget-assistant/actions/workflows/ci.yml/badge.svg)](https://github.com/eneshtml76/family-budget-assistant/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Release](https://img.shields.io/badge/release-v2.0-blue.svg)](https://github.com/eneshtml76/family-budget-assistant/tree/main)
[![Frontend](https://img.shields.io/badge/frontend-GitHub%20Pages-222222.svg)](https://eneshtml76.github.io/family-budget-assistant/)


![Account Login](docs/screenshots/01-account-login.png)
![Dashboard Overview](docs/screenshots/02-dashboard-overview.png)


A responsive, bilingual family budgeting application for tracking income, expenses, monthly trends, and savings goals. The web app can be installed from supported mobile and desktop browsers as a Progressive Web App (PWA).

**Live application:** [eneshtml76.github.io/family-budget-assistant](https://eneshtml76.github.io/family-budget-assistant/)

> **Current release: v2.0.** Install the app from a supported browser; a separate App Store or Google Play download is not currently provided. Offline support caches the application shell only. Account and synchronized financial-data features require an internet connection.

## Screenshots

<p align="center">
  <img src="docs/Screenshots/01-sign-in-and-guest-access.png" alt="Sign-in screen with guest access" width="48%">
  <img src="docs/Screenshots/02-dashboard-overview.png" alt="Budget dashboard with monthly analytics and savings goals" width="48%">
</p>

The dashboard screenshot uses illustrative guest-mode data; no real user data is shown.

## Features

- **Monthly financial overview:** See income, expenses, savings rate, top spending category, and comparison with the previous month.
- **Transaction management:** Add, edit, search, filter, and export transactions as CSV.
- **Transaction dates:** Choose or edit transaction dates for accurate date filtering and monthly analysis.
- **Spending categories:** Organize income and expenses with category totals.
- **Monthly category reports:** Compare category spending in the selected month with the previous month.
- **Savings goals:** Set a target, add contributions, and track progress and remaining amounts.
- **Monthly category budgets:** Set monthly spending limits for expense categories, track progress, and see when you are approaching or over a limit.
- **JSON backup and restore:** Download transactions, savings goals, and category-budget backups, then restore them to guest mode or a registered account. Restoring replaces the current data; account restores require the account password. Older v1 backups remain supported and preserve existing category budgets. Backup files contain financial data and should be stored securely.
- **50/30/20 budget guide:** Compare recorded spending with suggested needs, wants, and savings allocations.
- **Loan simulator:** Estimate monthly payments, total repayment, and interest.
- **Optional currency display:** Keep TRY as the default or view amounts in USD/EUR using dated reference exchange rates. Saved amounts remain in TRY; online rates are required for conversion.
- **Installable PWA:** Install from supported Android and desktop browsers, or add the site to the iOS/iPadOS Home Screen.
- **Responsive interface:** Layouts adapt to desktop, tablet, and phone screens.
- **Light and dark themes:** The selected theme is remembered in the browser.
- **Turkish and English:** Switch languages from the sign-in screen or dashboard.

## Install the app

The site must be opened over HTTPS to install or use its service worker. GitHub Pages serves the live site over HTTPS.

- **Android:** Open the site in a supported browser such as Chrome and choose **Install app** or **Add to Home screen**.
- **Windows/macOS/Linux:** Open the site in a supported desktop browser and choose **Install app** from the app button or browser menu.
- **iPhone/iPad:** Open the site in Safari, tap **Share**, then choose **Add to Home Screen**.

The install action may not be offered by every browser. Use the instructions above if the in-page install prompt is unavailable. The app shell can open after it has been cached, but signing in and synchronizing financial data still require a network connection.

## Back up and restore data

Open the dashboard and select **Download backup** to save transactions, savings goals, and category budgets as a JSON file. To restore, select **Restore backup**, choose a JSON backup, review the replacement warning, then confirm. Registered accounts must provide their account password; restoration replaces the account's existing data in one database transaction. Older v1 backups are supported and do not alter category budgets. Guest-mode data can also be restored, but remains temporary and is lost when the guest session ends.

Backup files contain financial data and are not encrypted. Store them somewhere private and secure.

## Releases and roadmap

### v2.0 — Monthly category budgets

- Added user-scoped monthly expense limits with progress indicators and approaching/over-limit states.
- Included category budgets in new backups while preserving compatibility with existing v1 backups.
- Added JWT key aliases and live/ready health endpoints for deployment configuration and monitoring.

### v1.3 — Reports and data backup

- Added monthly category reports comparing selected-month spending with the previous month.
- Added optional USD/EUR display conversion while keeping stored amounts in TRY.
- Added JSON backups for transactions and savings goals, with validated and confirmed restoration.
- Added an atomic account restore endpoint that verifies the account password before replacing records.

### v1.2 — Easier everyday use

- Added selectable transaction dates when creating and editing transactions.
- Added inline sign-in and registration feedback, password visibility controls, and Enter-key submission.
- Improved keyboard focus visibility and form accessibility on mobile and desktop.

### v1.1 — Installable web app

- Added a web app manifest, app icon, and service worker for install support and cached app-shell loading.
- Added browser installation controls and mobile/desktop installation instructions.
- Added an in-app release history and a versioned product roadmap.

### v1.0 — Budget management foundation

- Added monthly analytics, transaction editing and filtering, and CSV export.
- Added savings goals, dark mode, and responsive dashboard layouts.

### Planned milestones

Roadmap items are targets, not release commitments; scope may change based on testing and user feedback.

| Version | Planned focus |
| --- | --- |
| **v2.1** | Further improvements based on testing and user feedback |

The roadmap may change based on testing and feedback. Maintenance, compatibility, and security updates will continue as needed.

## Technology

- **Frontend:** HTML, CSS, and vanilla JavaScript modules
- **Charts:** Chart.js
- **Backend:** ASP.NET Core Web API
- **Database:** SQLite with Entity Framework Core
- **Hosting:** GitHub Pages (frontend) and Railway (API)

## Project structure

```text
frontend/
  css/                 # Ordered visual layers and responsive styles
  js/
    core/              # Shared DOM references, state, categories, and formatting
    features/          # Authentication, transactions, reports, backups, goals, charts
    services/          # API communication
    ui/                # Language, theme, and install/version interactions
    app.js             # Application entry point
  index.html
  service-worker.js
backend/BudgetApi/
  Controllers/         # HTTP endpoints
  Data/                # Entity Framework database context
  Models/              # Persistent data entities
  Security/            # Password hashing for sign-in and protected backup restore
  Program.cs            # API startup and dependency configuration
```

The frontend uses native browser modules and remains a static GitHub Pages site; no build step or bundler is required. Stylesheets load in the order listed by `frontend/index.html`, and the service worker precaches the application shell for offline launch.

## API endpoints

All account-specific endpoints require `Authorization: Bearer <token>`. The API derives the account ID from the token rather than trusting a user ID supplied by the caller.

| Method | Endpoint | Authentication | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | No | Register and receive an access token |
| `POST` | `/api/auth/login` | No | Sign in and receive an access token |
| `GET` | `/api/transactions` | Bearer token | List the caller's transactions |
| `POST` | `/api/transactions` | Bearer token | Add a transaction for the caller |
| `PUT` | `/api/transactions/{id}` | Bearer token | Update an owned transaction |
| `DELETE` | `/api/transactions/{id}` | Bearer token | Delete an owned transaction |
| `GET` | `/api/savingsgoals` | Bearer token | List the caller's savings goals |
| `POST` | `/api/savingsgoals` | Bearer token | Create a savings goal for the caller |
| `POST` | `/api/savingsgoals/{id}/contributions` | Bearer token | Add a contribution to an owned goal |
| `DELETE` | `/api/savingsgoals/{id}` | Bearer token | Delete an owned savings goal |
| `GET` | `/api/budgets` | Bearer token | List the caller's monthly category budgets |
| `PUT` | `/api/budgets/{yyyy-MM}/{category}` | Bearer token | Save or update an expense-category limit |
| `DELETE` | `/api/budgets/{yyyy-MM}/{category}` | Bearer token | Delete an owned category budget |
| `POST` | `/api/backups/restore` | Bearer token | Restore a backup to the caller's account |
| `GET` | `/api/health/live` | No | Check whether the API process is running |
| `GET` | `/api/health/ready` | No | Check whether the API can reach its database |

Swagger UI is available at `/swagger`, with the OpenAPI JSON at `/swagger/v1/swagger.json`. Login and registration requests are limited to five per minute per client IP.

```mermaid
flowchart LR
    Browser["PWA frontend"]
    API["ASP.NET Core API<br/>JWT authentication"]
    Auth["AuthController<br/>Password hashing / token issue"]
    Transactions["TransactionsController<br/>Claim-scoped access"]
    Goals["SavingsGoalsController<br/>Claim-scoped access"]
    Budgets["BudgetsController<br/>Claim-scoped access"]
    Backups["BackupsController<br/>Authenticated restore"]
    DB[("SQLite<br/>Users, transactions, savings goals, category budgets")]

    Browser -->|"JSON + Bearer token"| API
    API --> Auth
    API --> Transactions
    API --> Goals
    API --> Budgets
    API --> Backups
    Auth --> DB
    Transactions --> DB
    Goals --> DB
    Budgets --> DB
    Backups --> DB
```

## Run locally

### 1. Start the API

```powershell
cd backend\BudgetApi
dotnet run
```

Development runs generate an ephemeral JWT signing key, so tokens are invalidated when the API restarts. Production must configure `Jwt__Key` to a persistent random secret of at least 32 bytes before starting the API.

### Deploy the API on Railway

The Dockerfile and `railway.json` configure the API container and its `/api/health/ready` check. In the Railway API service:

1. Add the secret variable `Jwt__Key` with a persistent random value of at least 32 bytes. `Jwt__SigningKey` is also accepted. Never commit this secret.
2. Set `Cors__AllowedOrigins__0` to the exact HTTPS origin hosting the frontend, such as `https://eneshtml76.github.io`.
3. Attach a persistent volume mounted at `/data`; the container stores SQLite at `/data/budget.db`.
4. Redeploy and confirm the `/api/health/ready` health check succeeds.

The frontend's local API configuration expects the API at `http://localhost:5098`. If your local API uses another port, update `frontend/js/services/api.js` or configure the local launch URL accordingly. The API creates its SQLite database automatically. Set `BUDGET_DB_PATH` to choose a different database file.

### 2. Serve the frontend

From the repository root, run:

```powershell
python -m http.server 8080 --directory frontend
```

Open [http://localhost:8080](http://localhost:8080). `localhost` is treated as a secure context by modern browsers, so the service worker can be tested locally.

## Tests

Run the API integration tests with:

```powershell
dotnet test backend\BudgetApi.Tests\BudgetApi.Tests.csproj
```

GitHub Actions runs the API build and test suite on each push and pull request.

## Data and privacy

Registered account data is handled by the configured API and its SQLite database. Guest-mode data is temporary and is not synchronized. JSON backup files contain financial data; store them somewhere private and secure. Older transactions that predate transaction dates remain visible, but are excluded from date-based reports and filters because their original dates are unknown.

This project is a personal budgeting tool, not a bank or a regulated financial service. Do not enter bank credentials or use it as a substitute for professional financial advice.

## License

Distributed under the MIT License. See [LICENSE](LICENSE).
