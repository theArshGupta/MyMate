# MyMate by MyAnatomy

MyMate is a mentorship marketplace. A single account can book sessions and publish services.

## After cloning or pulling

Use Node.js 22.13+ and npm. Run these commands from the repository root. Each folder has its own package.json and package-lock.json.

```sh
npm --prefix backend ci
npm --prefix frontend ci
```

Copy [backend/.env.example](backend/.env.example) to backend/.env **only if you do not already have one**. In PowerShell use the following command.

```powershell
if (!(Test-Path backend/.env)) { Copy-Item backend/.env.example backend/.env }
```

On macOS or Linux use `cp -n backend/.env.example backend/.env`. Set PAYMENT_MODE=simulation for a demo without provider credentials. Set JWT_SECRET to a private random value of 32 or more characters for sessions that survive restarts. Frontend settings are optional.

### Local demo

Leave MONGODB_URI empty, or use the explicit local commands below to ignore Atlas settings. The first run may download mongod. Seed once before starting the backend.

```sh
npm --prefix backend run seed:local
npm --prefix backend run dev:local
```

In a second terminal run `npm --prefix frontend start`. Open **http://127.0.0.1:3000** after the API starts on port 8080. The local database persists under backend/.data. Stop the server before running the local seed script again.

### Shared Atlas development

Each developer should use their own database credentials and authorized network access. Set MONGODB_URI privately in backend/.env. Use a development replica set. An explicit database path in the URI is respected. A cluster-only URI defaults to mymate_demo. Set MONGODB_DB_NAME to deliberately override this. The previous application’s accounts and bookings are not automatically migrated.

Start the API in one terminal and Vite in another.

```sh
cd backend
npm run dev
```

```sh
cd frontend
npm start
```

Alternatively run `npm run start:all` inside frontend/ to start both with the configured database. Do not run both startup modes together. The only frontend URL enabled by default is http://127.0.0.1:3000.

Coordinate with your teammate before seeding a shared database. The backend seed command refreshes fictional records and demo credentials. Only run `npm --prefix backend run seed` on a dedicated mymate_demo database with a private DEMO_PASSWORD of at least 12 characters. Do not seed production. Uploaded PDFs are stored privately on the API machine. To access the same files, use the same API instance or switch to shared private storage.

## Working together with Git

- Commit both package manifests and lockfiles, the source code, docs and placeholder .env.example files. Real .env files, private uploads, local databases, builds and dependencies are ignored.
- If upgrading an older checkout, stop its servers before pulling. Git leaves ignored files from the retired directories on disk. Copy only the needed local database setting into backend/.env and keep secrets out of commits.
- Run npm ci inside each affected folder after pulling dependency changes. Review `git status --short` and `git diff --cached --stat` before pushing. Include deletions of the retired folders in the update.
- Run the following checks from the repository root. Tests use temporary databases and mocked providers.

```sh
npm --prefix backend test
npm --prefix frontend test
npm --prefix frontend run build
```

## Management walkthrough

Use [Arsh’s sample résumé](backend/tests/fixtures/arsh-demo-resume.pdf) for the mock interview. The sample is fictional and also used by the acceptance test.

| Account | Local demo email |
| --- | --- |
| Arsh, learner | arsh@mymate.test |
| Rahul, mentor | rahul@mymate.test |
| Aisha, both | aisha@mymate.test |

Local-only seed password for all three is `MyMate-demo-2026` unless DEMO_PASSWORD is set. Accounts use the same schema. Profiles, employer associations, reviews and historical payments are fictional. Use synthetic PDFs only.

1. Sign in as Arsh. Search Rahul. Select **Java mock interview** for ₹1,000, choose a day and time, fill in details and upload a PDF. Acknowledge that recording is unavailable.
2. Reserve for ten minutes. In simulation mode click **Simulate payment**. In Razorpay mode complete the provider’s test checkout. Look under My Bookings.
3. Use another browser profile for Rahul. Open Incoming Bookings and Earnings. The new session adds ₹850 pending and a ₹150 commission. Prior settled demo entries are separate.
4. If Calendar is authorized, use Join Google Meet. Otherwise inspect the status. After the scheduled end Rahul can complete the session. Arsh can then review it. Rahul can simulate settlement.
5. Arsh can become a mentor without changing accounts. The automated demo test exercises the end of a session without waiting an hour.

## Project map

- **frontend/** contains the Vite application. **backend/** contains the Express API, MongoDB repositories and worker.
- **backend/docs/** contains the [architecture](backend/docs/architecture.md), [data model](backend/docs/database-design.md), [API reference](backend/docs/api-documentation.md), [authentication](backend/docs/authentication-guide.md), [slot engine](backend/docs/availability-engine.md) and [booking flow](backend/docs/booking-flow.md).
- Set up [Razorpay](backend/docs/razorpay-setup.md), [Google Calendar](backend/docs/google-meet-setup.md) and [sandbox email](backend/docs/email-setup.md). Run `npm --prefix backend run diagnose` to inspect configuration.
- See [testing](backend/docs/testing-guide.md), [deployment and MongoDB options](backend/docs/deployment-guide.md), [recording release gate](backend/docs/recording-roadmap.md), [MyAnatomy integration](backend/docs/myanatomy-integration-guide.md) and [implementation progress](backend/docs/implementation-progress.md).

This development build blocks production startup until recording and consent controls are implemented. Payouts are simulated. DM Sans is from Fontsource (SIL OFL). Sample avatars are from Pravatar. Company names do not indicate endorsements.
