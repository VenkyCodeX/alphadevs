# AlphaDevs redesign review

This feature branch keeps the production site on `main` unchanged. Review before merge or deploy.

## Run locally

Run `python site/build.py` from the repository root to regenerate the checked-in public pages after modifying the catalogue or shared templates. It uses Python 3 and Node.js. The existing CSS, logo and homepage particle effect remain the brand source.

From `backend`, run `npm ci`, copy `.env.example` to `.env`, and run `npm start`. Open http://localhost:5000. Static hosting by itself does not run the CMS or the enquiry API; for the full site, serve the repository from the existing Node hosting service. Keep the live domain pointed where it is until the owner approves launch.

## Private admin and data

- Configure `SITE_ORIGIN` to the exact HTTPS origin used by staff (including www if applicable). Configure trusted proxy hops only to match the actual hosting arrangement.
- Configure a dedicated preview MongoDB database first. Supply `MONGO_URI` through the deployment's secret store. Rotate any credential ever committed to git before reusing the database account. Never paste credentials into source, GitHub comments or chat.
- Run `npm run --silent admin:hash`, enter a unique admin password of at least 14 characters via local private stdin, then end input. Store the resulting salted hash as `ADMIN_PASSWORD_HASH`, not the password. Use `NODE_ENV=production` on any hosted preview for secure cookies, and restrict preview access at the host.
- Sign in at `/admin/`. Review the migrated/previous public projects, draft and archive content, approve publication deliberately, and upload JPEG, PNG or WebP images under 1 MB. Entries are rendered server-side and indexed in the sitemap when published. The MongoDB collections are created on first successful use.
- Enquiries are saved in the existing Contacts model and visible in the private dashboard. SMTP is optional; alerts include a dashboard reference, not the enquiry content. Existing review records can be moderated through the new session-protected API. The old token-based admin endpoint is retired.
- No live CRM sync is enabled. Treat the contacts collection as the enquiry inbox until an approved mapping to the existing Sheets workflow is defined. No client messages are automatically sent.

## Measurement and publication

The frontend emits event names and non-personal metadata only. Analytics tags are off by default and require the visitor's consent in this implementation. Set the verified GTM container ID in `GTM_CONTAINER_ID`; configure GA4 inside that container to avoid duplicate page views. If using GA4 without GTM, set `GA4_MEASUREMENT_ID` instead. Configure Google Ads or Meta tracking in a reviewed workspace with appropriate consent controls before enabling it; this branch does not publish tags or touch the live advertising accounts.

Leave existing Search Console DNS verification in place. Verify the canonical host and review the privacy, terms and refund drafts before publishing. Replace logo-only case study images with approved screenshots where available. Only reviewed content and demos should be published. No service pricing is rendered.

## Tests

- `cd backend && npm test`: hash validation, public route checks, logged-out admin protections, private source exclusions, and enquiry validation.
- Mock storage regression: sign in, upload, publish an article, submit an enquiry, and sign out, without contacting Atlas or sending messages.
- `node tests/browser.cjs` with Playwright and Chromium installed: desktop, mobile, 24 service anchors, seven industry routes, showcase, legal links, 404, and a mocked enquiry. `CHROME_PATH` can point at a local executable.
- Before launch: validate admin sign-in, MongoDB writes and media with an isolated preview database, email delivery, CRM sync if configured, analytics in a preview environment, and the production host's redirect and HTTPS behavior. Do not use customer records for preview tests.

## Vercel full-stack preview

Vercel uses the Express entry point at `app.js`. The build copies only allowlisted public assets to the CDN directory. HTML, the private admin UI, and APIs are served by Express, and repository source is not a CDN asset. Run `npm ci && npm run build && npm test` at the repository root.

- Leave production domains and `main` unchanged until the protected preview passes. Set secrets under **Preview** for this feature branch only. Use an isolated MongoDB database and a dedicated least-privilege credential. Do not reuse a production URI or broaden a shared Atlas allowlist for staging.
- Secret/config keys: `MONGO_URI`, `ADMIN_PASSWORD_HASH`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `CONTACT_RECEIVER`. Keep tracking disabled for staging. Ensure Vercel system environment variables are available; preview admin origin validation uses Vercel's own deployment and branch hostnames. Production must set `SITE_ORIGIN` to the exact canonical HTTPS origin staff use.
- First check `/api/health` for `db: connected`. Submit a fictional enquiry, verify it appears exactly once in admin, and confirm receipt in the approved inbox. A successful form response confirms storage, not delivery. Verify logged-out API denial, logout, a published content change, assets and links on the preview, and production rate limiting before promoting. Do not use production customer data for this test.
