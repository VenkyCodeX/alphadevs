# AlphaDevs CRM team invitations

1. An owner opens **Team → Invite teammate**, enters a work email and selects Sales, Viewer or Manager.
2. Production sends a 24-hour single-use link using the existing CRM email provider. Preview creates a copyable test link and sends no invitation email. Use fictional identities in Preview.
3. The employee opens the link, signs in or creates an account with that same email, verifies it if needed, and clicks **Accept invitation**. The CRM opens the shared workspace directly. Opening the link is not sufficient to grant access.
4. Owners can revoke pending invitations. **Add by account ID instead** remains available. Existing roles, account passwords and leads are not moved or changed.

Pending invitations are stored on the owner's workspace; only token digests are persisted. A revision-checked update consumes the invitation and writes membership together. Neither pending digests nor invite links are listed in dashboard data. Production email uses the canonical AlphaDevs host. Neither the invite flow nor initial workspace selection grants additional data access beyond the granted CRM role.

Local tests: `node --test tests/crm-*.test.cjs`. They use fictional accounts, an in-memory storage fixture, and a fake mail transport. Hosted verification requires a separate reachable Preview database and verified test accounts; do not use production users or send real invitations while testing.
