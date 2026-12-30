# One identity, two sides of the marketplace

Registration hashes a password with bcrypt cost 12. Login compares the supplied password against that hash. The API returns a 12-hour signed JWT in an HTTP-only SameSite=Lax cookie. It uses the account ID, session version and issuer. Logout increments the version to invalidate existing cookies for that user. Without JWT_SECRET a new random signing key is generated at every startup, so sign in after a restart. For stable sessions set a random secret of at least 32 characters in backend/.env.

The browser sends the cookie through the same-origin Vite proxy. Authentication middleware checks the token and current version. Actions check ownership in services even if a user types a protected URL directly. Socket.IO joins the authenticated ID room and emits refresh signals only. The subsequent HTTP fetch authorizes the data again.

Use the exact configured origin, including scheme, host and port. Mutating browser requests need the custom header and an allowed Origin. The API uses restricted CORS, Helmet, request limits and explicit field schemas. The external webhook authenticates separately. See [OWASP CSRF guidance](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html).

Demo accounts share a public password by default. Use only synthetic data on loopback. Do not expose these logins publicly. A production integration needs SSO, account recovery, session revocation policy, secure transport and abuse monitoring.
