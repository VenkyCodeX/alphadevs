# AlphaDevs website

Run node build-agency.cjs from the root after editing page content. Commit regenerated HTML and sitemap together. CSS and JS are maintained directly in agency.css and agency.js. Existing project pages and admin UI are independent.

## Before production

- Verify the contact and review endpoints on the actual host. The default API origin in agency.js follows the existing Render configuration. Deploy backend/server.js with the new workspace route and existing MongoDB settings. Confirm allowed origins before preview testing.
- Private boards are disabled until CRM_KEY_HASHES is configured on the server. Use a JSON object mapping each SHA-256 hex digest of a unique random 32-byte hex access key (hash its UTF-8 text) to a unique tenant ID. Share the original key privately. Revoke by removing the corresponding digest and restarting. Never place keys in the frontend or Git. Each key grants edit access to that board, maximum 50 leads. Test separation with two staging tenants before real use.
- Test booking requests and review moderation with staging data. Confirm pricing, business details and privacy copy. The consultation form requests a time and does not reserve a calendar slot.
- Voice examples use device speech synthesis. Actual telephone calls, recordings, automated calendar writes, paid ad connections and referral payouts are not provisioned. The audit reads pasted markup only. Print to PDF from the audit or video guide.
