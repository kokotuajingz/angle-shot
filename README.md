# Angle Shot

A paper plane angle game by **KOKO — MathEd32 KU**. Estimate the counterclockwise turn from the dashed reference ray to the active crystal. Set the angle and press **Launch**.

Play online: https://kokotuajingz.github.io/angle-shot/

## Play the campaign

Open `ANGLE_SHOT.html` directly in desktop Chrome or Safari. From **Play**, start at the first island in **Meadow of Light**. One star unlocks the next island. Completed islands can be replayed, and the map displays the best stars earned out of 90. Your unlocks, best scores and best stars are saved when the browser allows local storage.

| World | Levels | Focus |
| --- | --- | --- |
| Meadow of Light | 1–6 | Guided controls, familiar turns and forgiving targets |
| Golden Valley | 7–12 | Equal turns with different arm lengths, right angles and straight angles |
| Cloud Kingdom | 13–18 | Rotated reference rays and spatial reasoning |
| Crystal Cavern | 19–24 | Narrow passages and ordered crystals |
| Beyond the Stars | 25–30 | Reflex and full turns, rotating baselines and combined challenges |

- Click **− / +** for 1°, hold to accelerate, or Shift-click for 5°. The arrow keys also adjust by 1° or by 5° with Shift. While editing the number, Left and Right move the caret. Decimal input accepts a dot or comma.
- **Enter** launches, **R** retries the current crystal with the last angle, and **Escape** goes back to the map. A failure shows the submitted angle, actual flight and endpoint. An accurate hit also shows the mathematical feedback.
- In stages with several crystals, clear every crystal in order. The stage earns the lowest star rating of its successful shots, and its accuracy score is the average of those shots. Resetting an active crystal preserves earlier crystals in that run. Reopening the stage from the map starts it from the first crystal.

## Play Endless

Choose **Endless** on the main menu. Start with three lives. A miss or blocked flight spends one life and leaves the same crystal and angle ready to adjust. Every hit, whether GOOD, GREAT or PERFECT, awards accuracy points, refills all three lives, and opens the next crystal. Three failures without a hit end the run. There is no Retry or challenge restart in Endless; adjust the angle and launch again while lives remain. Choose **Run Results** to review hits, score, streak and average error, then **Play Again** or **Main Menu**.

Endless starts with wide targets and familiar angles. It introduces rotated references after five hits and adds reflex angles, full turns and obstacles after twelve. High score and best streak save separately from campaign progress.

## Save and reset

Save data belongs to the current browser and page location. For direct file play, keep opening the same HTML path. If LocalStorage is blocked, you can still play and keep progress until you close or reload that page. Under **Settings**, **Reset progress** asks for confirmation and clears campaign and Endless records while retaining sound and motion preferences.

## Run locally

Requires Node.js 22.18 or later.

```sh
npm ci
npm run dev -- --host 127.0.0.1
```

Open the URL Vite prints. Developers can append `?preview=campaign` to that **development-server** URL to make all stages selectable. The production Web Build and offline HTML both use normal progression.

## Test and build

```sh
npm run playtest
```

This runs the automated suite, builds the static site into `dist/` for `/angle-shot/`, and regenerates `ANGLE_SHOT.html` with relative inlined assets for `file://`. Then run `npm run prepare:pages` to validate and copy the web build to `github-pages/`.

## Deploy and update on GitHub Pages

The repository is named `angle-shot` and the Vite base is `/angle-shot/`. Its Pages publishing source is **GitHub Actions**. The workflow in `.github/workflows/deploy-pages.yml` runs tests, TypeScript checking, a production build, the offline export and asset validation before uploading `github-pages/`. The folder has `index.html` at its top level. The deploy job runs only after the build succeeds.

To update the game:

1. Clone `https://github.com/kokotuajingz/angle-shot.git` on a computer with GitHub access, then edit the Vite/TypeScript source and run `npm ci && npm run playtest && npm run prepare:pages` locally.
2. Commit the changed source and regenerated `ANGLE_SHOT.html`, then push `main` to that repository. If editing this original development workspace, first synchronize it with the published repository; its separate `ANGLE_HISTORY` checkpoint is not the remote commit history.
3. Watch **Actions → Build and deploy Angle Shot** for a successful build and deploy. Open the Pages URL from the deployment and verify the game, asset loading and progress after reload.

The `github-pages/` directory is a local upload-ready copy, ignored by Git because the workflow builds it from source. Do not commit `dist/` or `github-pages/`. The offline HTML remains separately usable through `file://`. Website LocalStorage belongs to the GitHub Pages origin and does not import offline progress.

No backend or external API is used. The `?preview=campaign` bypass is development-only and absent from the production bundle.

`src/levels.ts` defines stage geometry, themes, concepts and difficulty. `tests/campaign.test.mjs` checks every active crystal for an integer three-star solution. See `PROJECT_SPEC.md` for rules and `DEVELOPMENT_LOG.md` for verification.

## Approved baseline

The approved Phase 3.1 checkpoint is `53ca146`, tagged `approved-phase-3.1`. This workspace uses `ANGLE_HISTORY` as the Git metadata directory. To inspect or export the baseline without changing the working files:

```sh
git --git-dir=ANGLE_HISTORY --work-tree=. show --stat approved-phase-3.1
git --git-dir=ANGLE_HISTORY --work-tree=. archive --format=zip -o Angle-Shot-approved.zip approved-phase-3.1
```
