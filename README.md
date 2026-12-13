# NagarSetu
**Your City. Your Voice. A Better Tomorrow.** Civic grievance portal with repeat-complaint and root-cause intelligence (PS05 + grievance analytics). Independent prototype, not a government system.

## Features
Citizen register/login, complaint with photo, ID, timeline, feedback and reopen. Officer filters, charts, map, overdue and repeat clusters, status updates. Gemini triage, similar-report detection, root-cause hypotheses with officer approval, and briefing. Admin restores sample data without deleting citizen records.

## Architecture
Static HTML/JS, one Vercel Function, Upstash Redis (simple serverless persistence), Gemini, Leaflet. Roles are checked on the server; passwords use scrypt.

## Deploy
1. Push to a new GitHub repository and import it into Vercel.
2. Add Upstash Redis from the Vercel Marketplace and connect it.
3. Set `GEMINI_API_KEY`, `AUTH_SECRET` (long random string), `OFFICER_PASSWORD` (shown on the login page as the demo account), `ADMIN_PASSWORD` (keep private). Optional: `GEMINI_MODEL`.
4. Redeploy.

Accounts: `officer@demo.in`, `admin@demo.in`. Citizens register themselves.

## Sample data
120 fictional records (IDs `SAMPLE-`) are created on first load.

## Test
`npm test` covers the backend with a mocked database. Run locally with `npx vercel dev`.

## Demo
Register, report, officer resolves, citizen reopens, analyse the root cause, approve.
