# Security Audit

- No real backend, credentials, payment collection, or production customer authentication is implemented.
- `npm audit --omit=dev --audit-level=critical` found 0 production vulnerabilities.
- Demo copy clearly identifies local-only browser state and simulated transactions.
