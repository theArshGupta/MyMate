# From profile to payout

```mermaid
sequenceDiagram
  participant L as Learner
  participant API
  participant DB as MongoDB
  participant R as Razorpay test
  participant W as Job worker
  participant C as Calendar
  L->>API: Service, start, disclosure, details and optional PDF
  API->>DB: Hold blocks, snapshot and create payment
  API->>R: Order from stored price
  R-->>L: Checkout
  L->>API: Signed payment result
  API->>R: Fetch capture
  R->>API: Signed webhook can arrive first
  API->>DB: Confirm once, ledger, meeting, messages and jobs
  W->>C: Create event or retrieve by stable ID
  C-->>W: Meet conference available
  W->>DB: Save URL and notify participants
  W->>L: SMTP sandbox notification
```

The **simulation** path skips the gateway and calls the same transactional capture logic with an explicit simulation flag. The original ₹1,000 booking stores 100000 paise. Commission is rounded in paise at booking time. With 15% commission the mentor has ₹850 pending and the platform has ₹150 gross commission. After the session ends, only the host may complete it. The learner can submit one review. The host may simulate settlement for eligible sessions. No bank transfer occurs.

Mentors can cancel future sessions with a full refund. Learners can cancel at least 24 hours ahead for a full refund by default. Later cancellations are flagged REVIEW, with no automatic disbursement. Operators must resolve these cases manually. Only confirmed future sessions can be moved. New calendar work uses a new revision so old reminders become stale.

Mock interviews require a PDF. Multer buffers up to 5 MB. The API checks extension, media type, PDF markers, parsing and page count. UUID filenames live in backend/.data/private. Metadata is private. A learner may retrieve their file and the booked mentor may retrieve it during a confirmed or completed session. For hosted storage replace storage.service.js with private S3 put/get/delete functions and retain the participant check. Add malware scanning, retention rules and orphan cleanup before accepting real resumes. [OWASP upload guidance](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html).
