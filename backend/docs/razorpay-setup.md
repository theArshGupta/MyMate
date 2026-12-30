# Razorpay test checkout

Use a development merchant account with **test mode** selected. Never use real customer details or live keys in this app.

1. Generate a test key pair in the provider dashboard. In backend/.env set PAYMENT_MODE=razorpay, RAZORPAY_KEY_ID (must begin with rzp_test_) and RAZORPAY_KEY_SECRET. The public key ID may go to Checkout. Keep both secrets on the server.
2. Create a test webhook with a separate random secret matching RAZORPAY_WEBHOOK_SECRET. Route only POST /api/v1/webhooks/razorpay through an approved development HTTPS endpoint to port 8080. A remote provider cannot reach loopback. Do not expose the dev server or the demo accounts.
3. Subscribe to payment.authorized, payment.captured, payment.failed and order.paid. Enable automatic capture for test transactions. Restart, run npm --prefix backend run diagnose, then create a **new** reservation. A reservation keeps the provider mode it was created with.
4. Select Razorpay test checkout, follow the provider’s test flow and compare the order and payment in the test dashboard against My Bookings and Payment History. Test cancellation at least 24 hours ahead. Verify the refund in both systems. No real card details are needed for automated tests.

The server creates an order from the stored paise amount. It checks the callback signature over the saved order ID and payment ID with the key secret, then fetches payment status from Razorpay. Only a matching captured payment confirms. A signed webhook uses the raw body and separate webhook secret. It may arrive before the browser callback. Event IDs, the paid flag and unique ledger keys protect against replay. Authorization alone leaves the hold open until capture or expiry.

If the browser closes, reopen My Bookings before the hold expires. For missing webhooks, stop the standalone server, run **npm --prefix backend run reconcile** and restart it. The script fetches payments for local test orders without a captured ID. An expired hold stays expired. A late capture queues an independent refund. A worker checks remote refund receipts before submission. If a refund stays in PROCESSING without a remote receipt, or FAILED, investigate the provider dashboard before any manual retry. Uncertain external requests cannot be rolled back by MongoDB. Late learner cancellations require operator review. Partial refunds and dispute operations need a separate production workflow.

See the [Checkout integration](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps/), [webhook validation](https://razorpay.com/docs/webhooks/validate-test/) and [refund API](https://razorpay.com/docs/api/payments/refund/normal-refund/).
