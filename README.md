# VibeShield AI

> **Zero-Cost, Multi-Scanner Public GitHub Repository Security Auditor & AI Remediation Engine**
> Live at [https://vibeshield-ai-phi.vercel.app](https://vibeshield-ai-phi.vercel.app/)

## Key Capabilities

1. **Real Security Scanners Running in Parallel**:
   - **Gitleaks**: Secrets and credential scanning across files and git history.
   - **Semgrep**: AST-based static application security testing (SAST) for insecure patterns and injection vulnerabilities.
   - **OSV-Scanner**: Open Source Vulnerability scanner checking dependencies against Google's OSV database.
2. **Scan Execution Independent of AI**:
   - Scans run in an isolated ephemeral environment via GitHub Actions.
   - Reports and findings are delivered and displayed as soon as the scanners finish (~10-20 seconds), without waiting for AI.
3. **On-Demand AI Security Analyst (Google Gemini 2.5 Flash)**:
   - Server-side explanations powered by the official `@google/genai` SDK.
   - Strictly bounded finding context, zero repo archive uploads, robust prompt-injection defenses.
   - Explanations are cached in PostgreSQL to eliminate duplicate AI calls.
4. **Zero-Billing Guardrails & Circuit Breaker**:
   - Designed for Google AI Studio Free Tier (₹0 billing).
   - Atomic PostgreSQL quotas (per-IP hourly, per-IP daily, global daily cap).
   - Automatic global circuit breaker trips on `429 RESOURCE_EXHAUSTED` to halt upstream requests and prevent retry storms.
   - Administrative inspection and reset via `/api/admin/circuit-breaker`.
5. **Approved AI Remediation & Sandbox Verification**:
   - Surgical unified git diff generation with anti-traversal safety validation.
   - Explicit human review and approval required before applying fixes.
   - Isolated sandbox rescan verification to confirm vulnerability resolution without regressions.

## Scan, test, and review

- **Scan** connects GitHub and lets you choose an authorized repository. Anyone can also paste a public repository URL. See [GitHub App setup](docs/github-app-setup.md) for OAuth and private scan configuration.
- **Testing** runs the selected HTTPS, content type, visible header, and single-request timing checks from the browser. For an external staging host, allow the VibeShield origin and the `X-VibeShield-Test` request header in CORS. Expose `Strict-Transport-Security`, `Content-Security-Policy`, and `X-Content-Type-Options` if the page should report them. The request uses no credentials and follows no redirects.
- **Testing** can also open a scan report and read GitHub CI results for its exact commit. Build, unit, integration, browser, and load tests run in the repository's configured CI. Private CI results require the GitHub App's optional **Checks: Read-only** repository permission. Published fixes support before-and-after comparisons in the scan report.
- **Reports** loads recent scan data from the existing Postgres-backed API. The report IDs are saved in the current browser, and existing report URLs can be opened directly.

## Documentation
- [Gemini Free-Tier Setup & Zero-Billing Guide](docs/gemini-setup.md)

## Development

```bash
# Install dependencies
npm install

# Run database migrations
npm run db:migrate:dev

# Run tests
npm test

# Run typecheck & linter
npm run typecheck
npm run lint

# Start local Next.js dev server
npm run dev
```

## License
MIT
