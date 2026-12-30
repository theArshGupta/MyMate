# Data model

IDs are 24-character strings generated from ObjectIds. Foreign keys are Mongoose references. Dates are BSON dates in UTC. The public API formats dates as ISO strings and prices as integer paise.

```mermaid
erDiagram
  USER ||--o| MENTOR_PROFILE : publishes
  USER ||--o{ SAVED_EXPERT : saves
  MENTOR_PROFILE ||--o{ SERVICE : offers
  MENTOR_PROFILE ||--o| AVAILABILITY : schedules
  MENTOR_PROFILE ||--o{ AVAILABILITY_EXCEPTION : overrides
  USER ||--o{ BOOKING : books
  SERVICE ||--o{ BOOKING : snapshots
  BOOKING ||--o{ SLOT_RESERVATION : occupies
  BOOKING ||--|| PAYMENT : funds
  PAYMENT ||--o| REFUND : reverses
  BOOKING ||--o| MEETING : schedules
  BOOKING ||--o| FILE : protects
  BOOKING ||--o| REVIEW : receives
  BOOKING ||--o{ LEDGER_ENTRY : records
  MENTOR_PROFILE ||--o{ PAYOUT : simulates
  BOOKING ||--o{ NOTIFICATION : informs
  BOOKING ||--o{ BACKGROUND_JOB : queues
```

A unique email identifies an account. The mentor profile has a unique user reference. A saved expert is unique per user and mentor. One review, payment, file and meeting per booking prevents duplicates. Reviews are averaged at read time. A unique webhook event key deduplicates deliveries. Audit logs track reservations and lifecycle changes.

The payment status, booking status, meeting status and recording status are independent. A failed conference leaves the paid session confirmed. A payment that arrives after expiry produces a refund case. A failed refund must be reconciled against the provider before another request.

For revenue, sum CAPTURE and REFUND gross values only. COMPLETION indicates eligibility and SETTLEMENT documents a simulated settlement. These rows repeat the snapshot for traceability. Adding every row would double-count revenue. The dashboard groups confirmed and completed sessions, and distinguishes settled from eligible earnings. Monthly totals use the session end month in Kolkata.

At higher volume, materialize earliest availability for discovery, index normalized search terms and page by cursor. The demo computes availability in batches and sorts upcoming slots in application memory when requested.
