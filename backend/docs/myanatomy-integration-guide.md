# Integration into MyAnatomy

The marketplace replaces the original interview app. A demo mentor is fictional and never automatically verified.

1. Agree on a stable MyAnatomy identity subject, issuer, logout and session expiry contract. Replace the standalone sign-in adapter in auth.service.js and the HTTP and Socket.IO identity checks. Map the verified subject to one internal user. Do not link accounts by display name, company or unverified email.
2. Keep the optional mentor profile keyed by that user. Preserve both sides of past bookings, service snapshots and ledger records. Plan any legacy import in a separate staging database with a reviewed identity mapping.
3. Mount the router under the agreed proxy path. Update BrowserRouter basename, Vite base, API origin, cookie scope, CORS, CSRF checks and email deep links together. Keep the raw payment webhook path separate from browser authentication.
4. Replace the development wordmark, colors, portraits and invented employers with approved assets and data. VITE_NAME and VITE_PARENT are public display values. No private keys belong in Vite variables.
5. Review who may publish, how verification is evidenced, reporting, disputes and refunds. Validate consent and recording, email delivery, Google organizer controls, payment reconciliation and payout compliance before a production rollout.
