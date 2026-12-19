# ANGLE SHOT v1.0 Release Candidate — Final QA

## Result

| Gate | Result |
| --- | --- |
| Git checkpoint | `approved-phase-3.2` at `09c40a0`, before implementation |
| Regression suite | 39/39 passed; includes 30 campaign levels and 1,500 generated Endless challenges |
| Life rules | 3 start; MISS/BLOCKED −1; PERFECT/GREAT/GOOD restore 3; zero ends run |
| No free retry | Endless Retry hidden and R inert; angle adjustment does not restore life |
| Score and difficulty | Existing cumulative score, records, and hit-count tier thresholds retained |
| Save/load and failure secrecy | Automated tests passed; missed shots show no target solution |
| TypeScript and production build | Passed; web base `/angle-shot/` |
| Static Pages package | `github-pages/index.html` and two existing referenced assets verified |
| Offline HTML | Single inlined file built with a no-network CSP and relative base |
| Safari desktop `file://` | MISS cost one life, HIT restored three, result shown after flight |
| Chrome desktop `file://` | MISS cost one life, R did not bypass the penalty |

## Browser and device limits

The local HTTP preview failed to bind `127.0.0.1:4173` with `EPERM`. Thus the live `/angle-shot/` HTTP route, HTTPS deployment, and LocalStorage on that website were not exercised in a browser. Save/load and static asset paths were checked automatically. Narrow viewport, actual touch input and mobile Safari were not performed. No release was published.

## Package

- Web source: Vite + TypeScript in `src/`.
- Production web output: `dist/`.
- Upload-ready contents: `github-pages/` with `index.html` at the root.
- Offline playtest: `ANGLE_SHOT.html`.
- No backend or external API calls are required; `?preview=campaign` remains development-only.
