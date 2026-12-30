# Turning hours into slots

A mentor enters recurring ranges in an IANA zone. Monday is 1 and Sunday 7. An omitted day is closed. A date override replaces all recurring hours on that local date. An empty ranges array is a holiday. Split overnight hours into same-day windows. Times use 15-minute boundaries. Notice is in minutes and the advance window is in days.

Luxon converts local dates to UTC instants. A session starting Monday at 18:00 in Kolkata begins at 12:30 UTC. A 45-minute service in an 18:00–19:00 window can start at 18:00 or 18:15. Each candidate must fit the full duration and respect notice. The UI converts results back to the viewing account’s selected zone. Check transitions separately when adding calendars in daylight-saving regions.

```mermaid
sequenceDiagram
  participant A as Arsh
  participant B as Another learner
  participant API
  participant DB as Replica set
  A->>API: Hold 18:00 to 19:00
  B->>API: Hold 18:15 to 19:00
  API->>DB: Insert four quarter hours in one transaction
  API->>DB: Insert competing three quarter hours
  DB-->>API: One transaction commits
  DB-->>API: Unique block conflict rolls back the other
```

The unique index is on mentor and UTC block start. It covers every service. An expired block is ignored by the availability query and explicitly removed before insertion. TTL is cleanup only. A worker expires abandoned bookings. Capture checks ownership of every block and removes expiry. Rescheduling inserts missing new blocks first, keeps common blocks, then releases old ones within one transaction. Another user cannot see an intermediate state.
