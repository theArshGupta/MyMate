# How MyMate fits together

Start at frontend/src/index.js. It provides the Redux store and router. App.jsx maps URLs to feature screens.

```mermaid
flowchart LR
  View[React feature] --> Cache[RTK Query]
  Cache --> Proxy[Vite proxy]
  Proxy --> Router[Express routes]
  Router --> Guards[Middleware]
  Guards --> HTTP[Controllers]
  HTTP --> Rules[Services]
  Rules --> Data[Repositories]
  Data --> DB[(MongoDB replica set)]
  Rules --> Razorpay
  DB --> Jobs[Job worker]
  Jobs --> Calendar
  Jobs --> SMTP
  DB --> Socket[Authenticated Socket.IO refresh]
  Socket --> Cache
```

## Frontend

- business-components contains the actual screens. Start with expert-discovery and follow the profile link to booking. Each folder exports its component from index.jsx.
- shared-components/fundamental contains buttons, fields, dialogs, loading states, badges and avatars. complex contains the page layout, sidebar and header. index.css defines the base palette, spacing and reusable classes. CSS modules isolate screen-specific styles.
- app-store/api wraps read and write operations in RTK Query. A path plus query parameters forms the cache key. Mutations invalidate cached data. app-store/slices and selectors own transient messages. thunks resets identity state at logout.
- services owns the HTTP base query and Razorpay adapter. hooks wraps common account and mutation behavior. constants, enumerations and utils contain reusable data and formatting. No second state container is required.

## Backend

Open routes/index.js to find the appropriate resource router. For example GET /mentors runs query validation, then mentor-profile.controller.js calls discover. The service selects allowed data. The discovery repository builds the MongoDB aggregation. Results pass back through the response helper.

- config creates the app, database, logging and provider clients. index.js starts the HTTP server, sockets and worker.
- middleware handles access, rate limits, uploads, validation and errors. The signed webhook route consumes raw bytes before the JSON parser.
- routes selects handlers. controllers translate HTTP to plain arguments. services decide what can happen. data contains reusable queries, including transaction sessions. models define the constraints.
- utils holds shared validations and scheduling functions. scripts handles fixtures, diagnostics and reconciliation. tests runs against fresh temporary replicas.

The job worker is intentionally in the API process for local use. A second worker must use the same database and private storage. MongoDB transactions cannot undo a remote API call.
