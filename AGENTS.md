# Verification
1. Record the original acceptance criteria, failure cases and highest applicable risk in the PR or local change note before editing.
2. Low (UI, copy, styling) — run typecheck, lint, build and a quick visual check of the affected screen. Mark unsupported checks explicitly.
3. Medium (features, logic, storage) — add requirement-based tests before implementation, show the expected initial failure, then run the suite and the changed journey end to end.
4. Medium and High — require a separate AI review of the latest diff against the original criteria and failure cases. Record the reviewed SHA and resolve material findings before merge.
5. High (auth, payments, permissions, deletion, migrations) — add adversarial edge cases, verify access boundaries and data preservation on isolated fixtures, and record explicit human sign-off on the final revision before merge or release.
6. Each tier includes the lower tiers. Reserve adversarial testing for High. Hold if required evidence is missing or a required check fails.
7. Scan staged changes with Gitleaks before committing. Stop on a finding or scanner failure. Never print secrets or bypass a failing hook.
8. Use a PR for default-branch changes. Require a green verify job on the current revision. Report missing server enforcement. Never weaken tests to pass.
9. Before shipping an app, exercise the release build in preview or staging, restore the previous build on isolated data and verify the same journey and saved state.
10. For shipped apps, verify a synthetic failure produces a structured log with version, operation and error code, without payloads or credentials.
11. Low report in two lines (change and risk, checks and gaps). Medium adds brief test, E2E and review evidence. High adds full check results, adversarial cases, security, recovery, sign-off and release decision. Include release evidence whenever shipping.

### Project checks

```sh
test -s PRD_TEMPLATE.md
test -s EXAMPLE_PRD.md
grep -qi problem PRD_TEMPLATE.md
grep -qi metrics PRD_TEMPLATE.md
```

Check that the example covers the problem and measurable outcomes.
