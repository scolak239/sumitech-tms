# AI development instructions

These instructions apply throughout the SumiTech TMS repository.

## Scope and approvals

- Read the relevant project documentation before implementing changes. Start with the [repository overview](README.md) and consult the [requirements](docs/REQUIREMENTS.md) and [decision record](docs/DECISIONS.md) for the approved task.
- Work only within the approved task scope. Ask for clarification when important requirements are missing.
- Do not silently change architectural decisions. Bring proposed changes to the owner and document important technical decisions in the [decision record](docs/DECISIONS.md).
- Do not introduce paid services without owner approval.
- Do not modify unrelated files or delete existing functionality without approval.
- Do not commit or push changes without explicit approval.

## Workspace and information handling

- Do not access files outside the project workspace.
- Do not expose secrets or sensitive information in code, logs, documentation, or tool output. Never commit passwords, tokens, credentials, API keys, or sensitive customer information.
- Use synthetic development data. Do not use proprietary source code, confidential information, internal documentation, customer data, or other protected resources belonging to third parties.
- Use `npm.cmd` and `npx.cmd` when needed in the documented PowerShell environment. Do not change Windows execution policies.

## Access control

- Keep platform and customer-company authorization separate. Enforce protected operations server-side with deny-by-default decisions. Treat navigation visibility and mock capability contexts as presentation. [Platform administration requirements](docs/PLATFORM_ADMINISTRATION.md)

## Data protection and audit

- Keep development and staging on synthetic data and separate from production. AI development agents must never access the production database, and production credentials must stay out of GitHub. Follow the production change, recovery, and audit requirements for any approved work on critical records. [Data protection](docs/DATA_PROTECTION.md) · [Audit trail](docs/AUDIT_TRAIL.md)

## Product UX

- Follow the approved **Keep it simple. Make it powerful.** philosophy and the accessibility, readability, consistency, and operational productivity requirements when designing or implementing UI. [UX principles](docs/UX_PRINCIPLES.md)

## Verification and closeout

- Include testing and verification appropriate to the implemented functionality.
- Never claim tests passed unless they were actually executed successfully.
- Report known limitations, unresolved issues, and verification gaps.
- Update the [development log](docs/DEVELOPMENT_LOG.md) after completing each approved development task.
