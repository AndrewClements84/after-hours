# Contributing to After Hours

Thanks for helping make a little more space to focus.

## Before you start

Search existing issues before opening a bug report or feature request. For a substantial change, describe the problem and proposed approach in an issue first so scope can be agreed before implementation.

Keep discussions respectful, constructive, and focused on the project. Do not include personal information, credentials, or private session history in reports or screenshots. Report vulnerabilities through the private channel in [SECURITY.md](SECURITY.md).

## Local setup

1. Fork and clone the repository.
2. Use Node.js 22.20 or newer (`nvm use` selects the Node 22 release line).
3. Run `npm ci` and `npm run dev`.
4. Open http://127.0.0.1:3000 and create a branch for your change.

The app needs no environment variables or API keys. Browser state is local to the origin you use for testing.

## Making changes

- Keep pull requests focused on one problem or improvement.
- Use TypeScript and keep new browser APIs behind the client boundary.
- Preserve accessible labels, keyboard navigation, reduced-motion support, and readable layouts.
- Check desktop and narrow-screen layouts when changing the interface.
- Add meaningful tests when changing timer calculations, persistence validation, or other behavior with edge cases.
- Update documentation when behavior or setup changes. Commit `package-lock.json` when dependencies change.
- Avoid external trackers, unnecessary services, and API-key requirements.

Do not reuse the owner's `.openai/hosting.json` project ID for a separate Sites project. Standard static hosting does not need that file.

## Before opening a pull request

```sh
npm test
npm run build
npm run typecheck
npx playwright install chromium
npm run test:e2e
```

Browser tests serve the production `out/` export on port 4173; run the build first. The suite checks behavior and saves review screenshots without pixel baselines.

Describe the problem, resulting behavior, and checks performed. Include screenshots for visual changes and link a related issue when one exists. If you could not perform a check, state that plainly. CI must pass before a change is ready to merge.

Contributions are made under the repository's [MIT license](LICENSE).
