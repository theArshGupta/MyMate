# MyMate delivery plan

The marketplace replaces the original interview app. Install frontend and backend independently. Use ports 3000 and 8080. The old database stays separate. No automatic account or payment migration.

Work in order, checking the affected layer at each milestone.
1. Initialize Vite, Express, Mongoose replica set, workspace scripts and tests.
2. Cookie JWT identity, profile, ownership.
3. Discovery, filters and publication.
4. Service and profile management.
5. UTC scheduling, exceptions, transactional holds.
6. Booking and private PDFs.
7. Razorpay checkout, webhook, reconciliation, refunds.
8. Calendar event and Meet jobs.
9. Persistent notifications, Socket.IO and SMTP.
10. Earnings, settlements and reviews.
11. Assemble responsive user flows and fixtures.
12. Regression suite, documentation and local smoke tests.

Assumptions: local development only. INR, 15-minute intervals, mentor completion after end. Explicitly separate simulated checkout and test checkout. Require user-supplied Razorpay test key pair and webhook secret, Calendar organizer OAuth credentials and SMTP sandbox credentials for provider verification. Keep the Atlas URI in the local backend/.env only. No live money or recording. Do not send invites to invented addresses outside a controlled demo.

## Verification log
1. Workspace and replica launcher configured. Vitest configuration passed. Next: account API.
2. User routes, middleware, service and repository checked with cookie integration tests. Next: profiles.
3. Discovery and mentor ownership routes tested, including filtering. Next: service management.
4. Service CRUD and cross-account refusal tested. Next: exception-aware slots and availability filter.
5. UTC, exception, concurrent block and transaction rollback tests passed. Next: private booking details.
6. Private PDF validation, booking snapshot and competing HTTP requests tested. Next: capture.
7. HMAC, amount mismatch, duplicate/out-of-order webhook, expiry and compensating simulation tested. External Razorpay unverified. Next: Calendar.
8. Calendar failure and retry tested with a mock organizer. No provider credentials verified. Next: jobs and notifications.
9. Notification ownership and atomic job claims passed. SMTP delivery remains unverified. Next: session lifecycle and earnings.
10. Session ownership, reviews, cancellation, rescheduling and simulated settlement tested. Next: demonstration fixtures and client.
11a. Responsive navigation and query-driven screens compiled. Next: RTL interactions and local smoke test.
11. RTL guest discovery, profile, sign-in guard and registration validation passed. Next: acceptance checks and documentation.
12a. Acceptance workflow with real fixtures and mocked Razorpay SDK checked. Pending provider credentials.
12c. Vite release build compiled. Local presentation only. Production blocked pending recording and consent.
12b. Root Vitest suites passed with local replicas and mocked external providers. No external payments or mail sent.
12d. Signed-in React booking, PDF requirement and labeled simulation flow passed.
12e. 19 tests passed. Seeded Java interview acceptance test uploaded the supplied fictional Arsh PDF and verified the authenticated mentor received the identical bytes.

## Handoff

The local marketplace uses the dedicated mymate_demo replica and payment simulation. Local HTTP checks verified all three demo identities, profile and availability search, the authenticated socket connection and anonymous rejection, and denial of private downloads to guests. The React tests ran in jsdom. Desktop, tablet and mobile visual QA are still pending because browser automation was unavailable.

Razorpay test checkout and refunds, organizer OAuth, conference generation and SMTP delivery need credentials and a controlled provider test. No real provider transaction was attempted. The authorization and reconciliation helpers passed syntax checks. Docker, Atlas and Apple Silicon instructions are documented but untested here. The earlier app is available in Git history.

Before public release complete recording and consent, production identity and privacy review, monitoring, upload scanning and retention, late-refund operations and provider reconciliation. Settlement is a simulation. See the root README for the presentation script.

## Shared repository update

The marketplace now runs from two independent npm projects. The old folders and root workspace have been removed. The docs, Compose configuration and PDF fixture live under backend/. Run the commands in the root README after pulling.

Clean installs from both lockfiles succeeded. The standalone suites passed 17 backend and 3 frontend tests, including default database selection and the relocated PDF fixture. The Atlas connection and HTTP responses on ports 8080 and 3000 were checked without seeding the external database. The earlier local walkthrough still works with the explicit local database commands. The private connection string is excluded from Git.
