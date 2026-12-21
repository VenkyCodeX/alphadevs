# Signed Sarvam campaign results

The CRM Integrations view now advertises `POST /api/sarvam-callback?workspaceId=<workspaceId>`.
The old `/api/account?source=sarvam` endpoint rejects the request; the separate
n8n `POST /api/account` + `action=voiceEvent` integration remains unchanged.
The new route receives Sarvam **campaign** events, not Instant Outbound events.

Use a saved webhook (not an inline URL). Provide the existing scoped CRM bearer
in its custom Authorization header. The server needs the matching Sarvam signing
secret as the server-only environment setting `SARVAM_WEBHOOK_SIGNING_SECRET`.
The two values are not interchangeable. Requests missing either credential
fail closed. HMAC verification uses the timestamp text, a dot, and the exact
body bytes. A timestamp more than five minutes in either direction is refused.
A valid retry of an already saved attempt is acknowledged without a second
write; a concurrent revision conflict can be retried. No route in this change
initiates a call.

For the protected feature preview, the branch needs preview-only
`CRM_STAGE_DB=alphadevs_crm_stage10` and `CRM_STAGE_URI` scoped to that
isolated and reachable database, as well as the test signing secret,
a scoped staging bearer and synthetic workspace and leads. Do not connect
preview or local tests to production. Keep existing preview access controls.
For a hosted test, use a permitted existing access route; this patch does not
add one. Verify the Vercel route and public-facing configuration separately
before any production rollout.

Local tests:
- `node --test tests/*.test.js` uses synthetic fixtures and no external services.
- `MONGOD_BINARY=/path/to/mongod node tests/sarvam-local-mongo.cjs` runs the actual
  handlers against a newly started loopback-only MongoDB and removes its data.
  Install the repository's npm dependencies first. No real keys are needed.
