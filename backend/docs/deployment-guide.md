# Local setup and hosting boundaries

Use Node 22.13+ with npm. Run npm ci in each application folder. Run backend npm commands and Docker Compose from backend/. Run the web server and build from frontend/. See the [setup guide](../../README.md). The standalone API binds to loopback. The Vite dev proxy forwards /api and /socket.io. If ports change, match WEB_ORIGIN to the browser, PORT to the API, and API_TARGET in frontend/.env to the API URL. Use the exact configured browser URL.

## Choose one database option

1. **Embedded replica**. Leave MONGODB_URI unset. mongodb-memory-server-core launches a real mongod from PATH or MONGOMS_SYSTEM_BINARY, otherwise downloads a supported binary. WiredTiger persists in backend/.data/db. Keep port 27138 free. Run one local launcher at a time. Stop npm run dev before npm run seed or npm run reconcile. On Apple Silicon use native arm64 Node and mongod, or allow the launcher to obtain the appropriate binary. No Redis or Docker is required.
2. **Docker**. Run docker compose up -d and wait for the healthy single-node replica. Set MONGODB_URI=mongodb://127.0.0.1:27019/mymate_demo?replicaSet=rs0&directConnection=true and set DEMO_PASSWORD to a unique value of at least 12 characters. Use docker compose stop to keep the volume. This local configuration has no database authentication and binds only to loopback.
3. **Atlas**. Create a dedicated development replica set, allow only your IP, grant an application user read/write to mymate_demo, and put the supplied connection string including /mymate_demo in backend/.env. Encode reserved password characters. Supply a unique DEMO_PASSWORD. Never reuse a production connection. Standalone mongod cannot satisfy the transaction requirement.

The seed script accepts only the dedicated demo database outside tests. Running it again restores fixed fictional records and demo passwords without dropping collections. It preserves unrelated data, including new bookings and services. To obtain a completely fresh run, stop the launcher, back up the existing .data directory and select an empty dedicated database or a separate working copy. Never delete a shared database to reset fixtures.

## Before hosted staging

Run npm run build in frontend/. Serve frontend/dist behind TLS with SPA fallback and proxy /api and Socket.IO on one origin. Keep provider keys server-side. Use a secured replica set with backups and access isolation, durable private file storage, malware scanning, secure secret management, monitoring and a durable job recovery plan. Replace demo identity before public exposure. Local sockets and workers target a single API deployment. Review search scale, retries, rate limits and financial controls before scaling out. The application rejects production mode until the [recording gate](recording-roadmap.md) and other launch requirements are satisfied.
