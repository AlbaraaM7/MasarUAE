# PostgreSQL database

MasarUAE uses PostgreSQL 15 or later. Apply [db/schema.sql](../db/schema.sql)
to a new database using its migration/owner credentials. Configure a separate
runtime role with schema usage and the SELECT, INSERT, UPDATE and DELETE
permissions needed on the application tables. Restrict database access to
trusted services.

The server uses `DATABASE_URL` to connect through a small node-postgres pool.
Use a TLS-enabled pooled connection string from your host in production.
Never give credentials to the browser.

`profiles` stores accounts, bcrypt password hashes and editable student
details. `login_sessions` stores hashed session tokens with a seven-day
expiration. The server derives record ownership from the session, and the
student routes scope SQL queries to that account. `auth_attempts` limits
sign-in and registration attempts. Schedule removal of old attempt buckets
(e.g. buckets whose `window_start` is more than a day old) if traffic grows.

The new schema is for a fresh database. Back up the old system before any
cutover. Existing accounts and records are not copied automatically. If they
must be retained, plan and verify a separate migration before switching
production. This release supports email/password accounts. Social sign-in,
email verification and email-based recovery require separate integrations.
