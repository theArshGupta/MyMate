# MyAnatomy Interview Connect

Use Node 22.13+ and npm. For Nodemon, run `npm run dev` in bac-end (or `npm run dev:local` for local MongoDB) and `npm start` in front-end. Alternatively run only `npm run start:all` in front-end to launch both without Nodemon. Do not combine these modes.

For a fresh install or independent startup, use two terminals:

**Backend (port 8080)**

```sh
cd bac-end
npm ci
npm start
```

**Frontend (port 3000)**

```sh
cd front-end
npm ci
npm start
```

Open http://127.0.0.1:3000. The frontend proxies /api to http://127.0.0.1:8080. Skip npm ci on subsequent starts unless dependencies changed. Stop each with Ctrl+C. Run `npm test` inside bac-end for the isolated workflow test. After React edits run `npm run build` inside front-end and refresh.

## First run
- Express runs on loopback. The local MongoDB launcher downloads a real mongod binary on first use and keeps WiredTiger data under bac-end/.data/mongo. Never commit that directory.
- Optional: copy [the template](bac-end/.env.example) to `bac-end/.env`. Set MONGODB_URI with a database name for your own MongoDB instance. Leave it blank for local storage. Only .env is read, not .env.local.
- For administrator access, set ADMIN_EMAIL to an **unused** address and ADMIN_PASSWORD to a unique 10–128 character password before starting. Restart, sign in, and open Administration. Remove these two settings after creation. They never promote an existing account or reset its password.
- Set SAMPLE_PROFILES=false to hide fictional experts. Sample reservations never generate a meeting. Existing guest reservations stay with the original browser cookie. Signing in shows the account’s separate bookings; signing out returns to guest mode.

## Try a complete interview
1. Register a student account, open My account, fill in the interviewer application and submit it. In another browser, sign in as administrator and review the application. Confirm employment and alumni claims independently before approving.
2. Refresh the applicant's page after approval. Set daily IST availability and an hourly fee in My account. Clear all hours to pause new reservations. See assigned sessions in Interview sessions.
3. In another account or as a guest, choose the expert and a session. Both parties see a unique external Jitsi link; the expert can substitute a Meet, Zoom or Jitsi URL. External providers may require sign-in. No video is recorded or hosted here.
4. At or after the start time the interviewer can publish a score, strength and exercise. The student can download feedback and rate the session. Refresh the dashboard for changes.
5. After feedback the administrator can record an offline receipt and then an offline payout. These entries do **not** transfer funds. Fees split 80% interviewer / 20% platform. There is no payment gateway, automatic payout or email delivery.

## Code map
- [React entry](front-end/src/index.js) and [routes](front-end/src/App.jsx). Navigation uses React Router NavLink.
- [Feature screens](front-end/src/business-components), [shared UI](front-end/src/shared-components), [Redux Toolkit and RTK Query](front-end/src/app-store), [HTTP client](front-end/src/services/http.js), [hooks](front-end/src/hooks).
- [Express entry](bac-end/index.js), [routes](bac-end/routes), [controllers](bac-end/controllers), [services](bac-end/services), [MongoDB collections](bac-end/models), [API overview](bac-end/openapi.yaml).
- [Integration test](bac-end/tests/workflow.test.js). Uses a temporary database, not the configured database.

Local pilot, not a production deployment. Use HTTPS and secure cookies in production, and arrange privacy controls, recovery and operational monitoring before collecting real student information. Sample profiles and ratings are illustrative. DM Sans and Instrument Serif via Fontsource (SIL OFL); sample avatars from Pravatar and company icons via Google. Employer names are not endorsements.
