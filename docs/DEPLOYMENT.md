# Deployment

1. Provision a PostgreSQL 15+ database reachable from Vercel. Apply
   [db/schema.sql](../db/schema.sql) in the provider's SQL editor or run
   `psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f db/schema.sql` as the schema owner.
2. Set the server-only `DATABASE_URL` in Vercel. Use the provider's pooled
   TLS connection string. Use a separate database for Preview if possible.
3. Deploy the migration branch to Preview. Test sign-up, logout, login with
   the same password, profile edits and a second account's data isolation.
4. Check the old system for records to retain before cutover. Promote the
   verified version after setting the Production database URL. Remove the old
   auth environment variables after deployment and retain the backup.

For local work, set `DATABASE_URL` in `.env.local`, run `npm ci`, then
`npm run dev`. Run `npm run build` to check the production build.
