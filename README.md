# VibeShield AI

VibeShield helps developers review a GitHub commit before shipping. It scans the repository for exposed secrets, risky code patterns, and known dependency vulnerabilities, then gives you a report tied to the exact commit. You can review proposed fixes, open a verified fix pull request, and decide what to test before release.

[Open VibeShield](https://vibeshield-ai-phi.vercel.app/) · [Start a scan](https://vibeshield-ai-phi.vercel.app/scan) · [Explore a sample report](https://vibeshield-ai-phi.vercel.app/demo-report)

![VibeShield homepage with the GitHub connection, public scan, and product tour controls](docs/screenshots/homepage.jpg)

## How it works

1. **Choose a repository.** Paste a public GitHub URL or connect GitHub and select a repository authorized for the VibeShield GitHub App.
2. **Read the findings.** Gitleaks looks for exposed credentials, Semgrep checks for risky code patterns, and OSV-Scanner checks dependency manifests. The report shows the scanned commit, the findings, and which scanners completed.
3. **Review a fix.** Preview a supported change as a diff. In review mode, you can download the patch. With write access, approve the exact diff for an isolated rescan. If verification passes, VibeShield can open a pull request on a new branch for your review.
4. **Check the release.** Run selected website smoke checks, see the GitHub CI results published for the scanned commit, or generate a Gemini-assisted checklist for a feature you describe.

| [Scan](https://vibeshield-ai-phi.vercel.app/scan) | [Testing](https://vibeshield-ai-phi.vercel.app/testing) |
| --- | --- |
| ![Scan workspace showing the repository URL form and scanner coverage](docs/screenshots/scan.jpg) | ![Testing workspace showing website smoke checks and results](docs/screenshots/testing.jpg) |

## What the results cover

- **Repository scans** analyze a snapshot of the selected commit. Workers run Gitleaks, Semgrep, and OSV-Scanner independently of Gemini. Reports show failed or incomplete scanner coverage alongside findings.
- **Fix verification** reapplies the approved diff and reruns the security scanners. Use your project’s build and test suite to check application behavior before merging. Supported npm dependency patches are generated from package metadata and the lockfile.
- **Website checks** cover HTTPS responses, HTML content type, browser-visible security headers, and single-request timing. Cross-origin checks require the target to allow the VibeShield origin with CORS. To report security headers, expose them with `Access-Control-Expose-Headers`. Requests use no credentials and do not follow redirects.
- **CI and checklists** show different kinds of evidence. Repository CI displays checks already published by GitHub for that commit. Those may include build, unit, browser, or load tests configured in your own CI. AI checklists suggest steps for you to run and track.

## Development

The web app uses Next.js and TypeScript, with Prisma and PostgreSQL for persistent data. Gemini powers on-demand analysis and feature checklists. Production scanning can use a GitHub Actions worker or a persistent worker.

Use Node.js 22 or newer and a PostgreSQL database. Copy `.env.example` to `.env` and set `DATABASE_URL` before running migrations.

```bash
npm ci
cp .env.example .env
npm run db:migrate:dev
npm run dev
```

Open [localhost:3100](http://localhost:3100). Run `npm run typecheck`, `npm run lint`, and `npm test` to check changes. Real scanner tests require Gitleaks, Semgrep, and OSV-Scanner.

- [GitHub App setup](docs/github-app-setup.md) covers OAuth, repository access, private scans, and the optional permission for private CI results.
- [Gemini setup](docs/gemini-setup.md) covers provider configuration, quotas, caching, and the circuit breaker.
- [Scanner worker workflow](.github/workflows/scanner-worker.yml) shows how scan and verification jobs run in GitHub Actions.

## License

[MIT](LICENSE)
