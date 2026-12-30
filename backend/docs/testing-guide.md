# Testing the demo

Run **npm test** from backend/ and again from frontend/. The backend starts isolated temporary MongoDB replicas and the frontend uses React Testing Library in jsdom. No real payment, Google invitation or SMTP delivery is needed. The backend tests use real MongoDB transactions. They ignore the local database URI and skip loading backend/.env. The first run may download mongod. From frontend/ run **npm run build** to compile the frontend separately.

- backend/tests/workflow.test.js uses cookie agents for different users. It tests publication, filtering, permissions, PDF parsing, competing requests, rollback, snapshot integrity, expiry, duplicate events, late capture, calendar recovery, notification access, settlements, rescheduling and cancellation.
- backend/tests/demo.test.js seeds twice into an isolated replica, logs in as Arsh and Rahul and checks the full simulation path. The test moves the end time into the past only in the temporary database. Its second test uses a mock Razorpay client.
- schedule.test.js tests IST and calendar overrides. notifications.test.js exercises a mocked SMTP sandbox. config.test.js checks basic defaults.
- frontend/src/tests/marketplace.test.jsx renders app routes with fixture API responses. It checks discovery, restrictions on booking, invalid registration and signed-in simulated checkout.

## Manual checks before presenting

Use the [walkthrough](../../README.md) in two separate browser profiles. Check narrow screens, keyboard navigation, PDF download authorization, no-slot states and late cancellation copy. Test a payment failure and inspect its hold. Try selecting the same slot from two learner accounts. Confirm one loses the race. Restart to verify queued reminders. With credentials, compare the actual provider dashboards, inboxes and participant meeting access. Passing mocks alone does not verify external delivery.
