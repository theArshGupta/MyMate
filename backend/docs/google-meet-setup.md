# Authorize a Google Meet organizer

Use a dedicated development organizer that can create Google Meet conferences. Attendees may need to sign in or be admitted by the host. A Calendar invitation does not guarantee admission. Use two inboxes you control for the participants. The local .test addresses do not receive real invitations.

1. In a Google Cloud development project enable Google Calendar API. Configure the OAuth consent screen, add the organizer as a test user when appropriate and create a web application OAuth client.
2. Register this exact redirect URI for the helper, http://127.0.0.1:8080/oauth. Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI and GOOGLE_CALENDAR_ID=primary in backend/.env. Leave GOOGLE_REFRESH_TOKEN empty initially.
3. Stop the backend server. Run **node backend/scripts/authorize.js** at the root. Open the printed Google URL in the organizer’s browser and review the requested calendar.events.owned permission. Grant offline access to the dedicated organizer only. The temporary loopback listener validates state, exchanges the code and writes the refresh token directly to backend/.env. It closes after the callback or five minutes. Keep the file private and out of Git.
4. Run **npm --prefix backend run diagnose**. With credentials it checks a read request. It creates no event. To test the seeded pair with controlled email addresses, set DEMO_ARSH_EMAIL, DEMO_RAHUL_EMAIL and a private DEMO_PASSWORD of at least 12 characters **before the first seed on a fresh demo database**. Alternatively create two new accounts with addresses you control. Google invitations can send actual email independently of sandbox SMTP.
5. Restart both apps and confirm a booking. Inspect the organizer calendar, invitation, participant Join buttons, rescheduling and cancellation. Use the same organizer for all of these operations.

The worker creates an event with a deterministic ID from the booking. It requests conferenceDataVersion 1 and a stable conference request ID, adds both participants and requests attendee updates. Google may return a pending response. A retry looks up the same event. Only a Google-supplied Meet URL is stored. A failed conference request can be replaced with a new request ID on the same event. Rescheduling patches the event and cancellation requests deletion.

If the OAuth consent is revoked or expires, reauthorize and restart. Retry from the booking. Inspect organization policy, calendar ownership and available conference types if no Meet URL appears. For a hosted environment replace local secrets with encrypted, access-controlled token storage. Never send OAuth tokens to React.

References include [Google web server OAuth](https://developers.google.com/identity/protocols/oauth2/web-server), [Calendar scopes](https://developers.google.com/workspace/calendar/api/auth) and [event creation](https://developers.google.com/workspace/calendar/api/v3/reference/events/insert).
