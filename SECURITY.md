# Security Policy

## Scope

CommerceX is an independently developed B2C commerce engineering project designed to run locally for architecture, development, and portfolio demonstration. It is not a hosted production service and is not affiliated with Salesforce.

## Security Principles

- **No Secrets in Version Control:** Never commit API keys, database passwords, signing keys, tokens, or `.env` files. Use `.env.example` strictly for non-sensitive placeholders.
- **Least Privilege & RBAC:** Administrative actions in the planned Commerce Operations Console must enforce explicit role-based access control and audit logging.
- **Input Validation:** All external inputs (API requests, query parameters, webhook simulations, and admin mutations) must be validated against strict schemas at application boundaries.
- **Dependency Hygiene:** Keep dependencies minimal, pinned via lockfiles once introduced, and periodically audited.

## Reporting a Vulnerability

If you discover a security flaw, unsafe pattern, or accidental credential exposure in this repository:

1. **Do not** disclose sensitive exploit details in a public GitHub issue.
2. Document the affected file(s), reproduction steps, potential impact, and suggested remediation.
3. Contact the repository maintainer directly through a private channel or security advisory mechanism configured on the repository host.

## Additional Documentation

Detailed threat models, authentication architecture, and audit specifications will be maintained in [documentation/06-security/](documentation/06-security/README.md).
