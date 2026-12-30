# Production release gate

The MVP records no media. Every booking has recording set to NOT_IMPLEMENTED. Before reserving a slot learners acknowledge that recordings are unavailable. Completed sessions display “Session recording integration is currently under development.”

Production startup is disabled in backend/config/env.js. The release owner must keep the release blocked until mandatory recording and consent controls are built, reviewed and tested.

1. Confirm an eligible Workspace plan, organizer licensing, admin policy, storage ownership, regional restrictions and supported access to recordings with the organization. Calendar conference creation alone does not provide recording.
2. Define purpose, retention, access, deletion, incident response and appeal procedures with privacy and security reviewers.
3. Present the policy to both participants before scheduling and again before joining. Store policy version, explicit choices, timestamps and actor IDs. Provide an informed decline path without starting a recording. Define cancellation and refund behavior for declined consent.
4. Integrate only approved recording APIs. Verify actual start and completion signals and handle missing artifacts, access revocation and interruptions. Block unrecordable production sessions according to the agreed policy.
5. Require tests for consent withdrawal, unauthorized access, retention expiry and deletion before enabling production.

See [Google Meet conference artifacts](https://developers.google.com/workspace/meet/api/guides/artifacts).
