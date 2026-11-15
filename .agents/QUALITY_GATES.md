# Quality Gates — Orbitus Platform

For each task, record:

| Gate | Result | Evidence / Reason |
|---|---|---|
| Scope and acceptance | PASS/FAIL/N/A/NOT RUN | Checked against task requirements |
| Architecture compliance | PASS/FAIL/N/A/NOT RUN | Follows PRD.md & TRD.md |
| Build and static checks | PASS/FAIL/N/A/NOT RUN | npm run build & npx tsc --noEmit |
| Automated tests | PASS/FAIL/N/A/NOT RUN | Unit and route tests |
| Data and migration safety | PASS/FAIL/N/A/NOT RUN | PostgreSQL constraints and RLS |
| Security and privacy | PASS/FAIL/N/A/NOT RUN | Session cookies, no exposed keys |
| Error handling & accessibility | PASS/FAIL/N/A/NOT RUN | WCAG compliance, clear toasts |
| Documentation synchronization | PASS/FAIL/N/A/NOT RUN | docs/ and .agents/ up to date |
| Review and integration | PASS/FAIL/N/A/NOT RUN | Peer review approved |
| Traceability & workspace hygiene | PASS/FAIL/N/A/NOT RUN | Memory appended, zero banned words |

A required FAIL or NOT RUN blocks DONE. Explain every N/A.
