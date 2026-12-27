## Verification policy

1. Before coding, state the user-visible outcome, risk and a failure case. For new projects add a repeatable test command, read-only CI on pull requests and a verification report. Preserve stricter project instructions.
2. Derive expected results from requirements. For a bug reproduce it first. Add a regression test, run the relevant suite and inspect the full diff. Never weaken checks to obtain a pass. Check changed UI in a real browser or native app. Use fixtures and isolated storage, never production credentials.
3. Run the project checks below. Review dependency and permission changes. Keep changes small and reversible. Do not publish or deploy on the strength of a build alone.
4. For meaningful changes request a separate AI reviewer with fresh context to inspect requirements, diff, tests and failure paths. Resolve findings and rerun affected checks. If unavailable report review pending. Require qualified human review before shipping changes involving money movement, authentication, permissions, destructive actions or migrations.
5. End each task with a short report. Include outcome and risk, commands with actual results, user journeys exercised, independent findings, skipped checks, rollback and ship or hold recommendation. Distinguish pending, failed and passed. Hold release on unresolved material risks or missing required review.

### Project checks

```sh
test -s PRD_TEMPLATE.md
test -s EXAMPLE_PRD.md
grep -qi problem PRD_TEMPLATE.md
grep -qi metrics PRD_TEMPLATE.md
```

Check that the example covers the problem and measurable outcomes. Treat compilation and configuration checks as smoke checks only. Record missing behavior coverage explicitly.
