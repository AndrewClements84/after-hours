# Security policy

## Supported versions

Security fixes are applied to the current `main` branch. Older snapshots and forks do not receive separate backports.

## Reporting a vulnerability

Use GitHub's **Report a vulnerability** option in this repository's **Security** tab:

[Submit a private vulnerability report](https://github.com/AndrewClements84/after-hours/security/advisories/new)

Include a description, affected commit or version, reproducible steps, and the potential impact. A minimal proof of concept is helpful; do not include real credentials, personal data, or another person's browser storage.

Do not disclose exploitable details in a public issue or pull request before the maintainer has had an opportunity to assess and address them. Response times depend on maintainer availability.

## Application data

After Hours stores intentions, timer state, preferences, and session history in browser `localStorage`. The application does not send that state to a backend. Optional Google Fonts requests and hosting-provider traffic are separate from application state.

Avoid entering sensitive information on shared devices. Clearing this site's browser data removes locally saved history.
