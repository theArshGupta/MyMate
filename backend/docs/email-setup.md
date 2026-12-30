# Email and reminders

Select an SMTP sandbox such as Mailtrap Email Sandbox or Ethereal. Copy its server, port, username and password into SMTP_HOST, SMTP_PORT, SMTP_USER and SMTP_PASS in backend/.env. Set EMAIL_FROM to a sender accepted by the sandbox. Port 465 uses implicit TLS. Use the provider's recommended settings for other ports. Restart and run npm --prefix backend run diagnose.

Confirm a booking and look inside the sandbox inbox for two confirmation emails. Verify the booking ID, names, price, time zone and dashboard link. If Google succeeds, expect separate meeting-ready messages with the actual URL. Google Calendar invitations are independent from Nodemailer. Never test against uncontrolled recipient addresses.

## What survives a restart

A booking transaction writes notifications and job rows together. Jobs have unique keys per booking revision, kind, recipient and label. MongoDB findOneAndUpdate claims a job with a two-minute lease. A dead worker loses the lease. Successful jobs reach DONE. Failures back off exponentially up to an hour and stop at twelve attempts. Missing SMTP credentials fail explicitly. Inspect backgroundjobs in the demo database by booking, status, error and attempts. After fixing configuration, requeue only inspected failed email jobs by setting status WAITING, attempts 0 and runAt to the current BSON date. Avoid blind bulk retries.

The worker schedules reminders 24 hours, one hour and ten minutes before the session, skipping times already past. Rescheduling changes the revision so obsolete jobs are ignored. Delivery is at least once. A crash after SMTP accepts mail but before the job update can cause another attempt. A deterministic Message-ID helps diagnose duplicates. The database remains the source of in-app messages. Socket.IO signals cause the browser to refetch, with polling as a fallback.
