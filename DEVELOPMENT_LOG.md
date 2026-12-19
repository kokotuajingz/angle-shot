# Development log

## Phase 1 — Core Prototype

Replaced the drag-to-shoot prototype with numeric angle input, counterclockwise measurement, charge animation, and deterministic straight beams. The game resolves the first intersection against the target circle, obstacle rectangles, or board edge. It scores hits by angular error and shows the actual beam and feedback after firing.

The six stages cover direct shots, right and obtuse angles, a rotated starting ray, a passage between obstacles, and a full turn. All stages are available from the stage picker to support testing. The prototype tracks attempts and misses for the current stage.

Reused the earlier prototype's Canvas meadow, floating islands, crystal illustration, and synthesized sound effects. The previous TypeScript source was available in an earlier working folder. The new PIP illustration uses a stationary emitter so its vertex remains fixed during animation.

### Verification

- `npm test` passed all 12 tests. These cover input validation, angular error, first-hit ordering, scoring, canvas scaling, and a valid solution for every stage.
- `npm run build` passed TypeScript checking and produced the Vite static build.
- A smoke test of the production bundle with simulated DOM and Canvas interfaces passed the six-stage flow, including invalid input, repeated fire during charging, a blocked shot, and full-turn feedback.
- The execution sandbox rejected local port binding. Interactive Safari and Chrome checks and a 60 FPS measurement on the MacBook Air M1 remain pending.

## Phase 2 — Paper Plane Adventure

PIP now winds up and launches a cream paper plane along the original deterministic ray. Flight takes 600–1,500 ms depending on the distance to the first collision. The nose stops at the exact impact point. The trail, wing flutter, near-miss reaction, impact ring, confetti, stars and synthesized sounds follow the animation timeline.

The new title screen and full-viewport Canvas use layered clouds and illustrated floating islands. A compact HUD carries the stage selector, session-best stars and launch controls. The result and mathematical rays appear after impact. Retry clears the result and selects the previous entry. Reduced Motion removes the wind-up, flutter, trail and particle animation while preserving the flight and feedback order.

### Verification

- All 14 automated tests passed. Coverage includes six stage solutions, target and wall boundaries, misses, flight endpoints and flight duration.
- TypeScript and Vite production build passed. The self-contained offline HTML export passed syntax and packaging checks.
- Desktop Chrome opened the offline file and passed all six stages through ordinary controls. It showed only the in-flight state before arrival and displayed the near-miss result after arrival. Browser zoom exposed a clipped control row on very short viewports. The compact layout was adjusted and the rebuilt file was checked at normal zoom. The final extreme-zoom layout has not been visually confirmed.
- Desktop Safari opened the rebuilt offline file and passed a stage-one launch through to score display. Touch hardware and frame rate were not measured.
- The web bundle was built successfully. Live server verification was blocked by the execution sandbox's local-port restriction.

Phase 2 is ready for owner playtest.

KOKO — MathEd32 KU

## Phase 2.1 — Angle Input UX Polish

The angle control starts at 0° on a new stage. Tap either side to change the value by 1°, Shift-click for 5°, or hold to repeat with gradually larger steps and shorter intervals. Direct decimal entry remains available. Adjustments clamp to 0–180° in stages 1–5 and 0–360° in stage 6. Endpoints stay at their limits, so 0° and 360° remain explicitly selectable. If the field contains invalid text, the next adjustment uses the last valid angle.

Arrow keys adjust by 1° or 5° with Shift. In the editable field, Left and Right keep their normal caret behavior while Up and Down adjust the angle. Enter launches and R retries with the current angle. Retry and Launch end an active hold. Angle adjustment updates the HUD without drawing a preview.

All 15 automated tests passed, including the new decimal and range test. TypeScript, the Vite production build, and the offline export passed. Desktop Chrome played all six stages from the standalone HTML. It also verified both hold directions, stable release, Shift-click, arrow adjustments, both upper limits, decimal entry, Enter, and Retry during flight. In one desktop test, holding Plus for about 1.55 seconds moved 20° to 79° before fine adjustment to 85°. The Phase 2.1 controls have not been tested on iPad or desktop Safari.

Phase 2.1 is ready for owner playtest.

## Phase 2.2 — UI & Visual Polish

Unified the title, island map, HUD and results with parchment surfaces, forest ink, amber actions, serif display type, consistent line icons and shared focus and animation styles. Refined the logo, paper plane, clouds, grass, crystal rim and wind trail. PIP now celebrates a hit with a short hop and has a separate expression when a wall stops the plane.

Play opens an illustrated route with one landmark per existing stage. The map groups stages by world and draws a flexible route from their positions. All six islands are available immediately. The HUD has a map return and a sound toggle synchronized with Settings. The final stage returns to the map, where stars show the best result per island for the active session.

Results use five distinct badges and preserve the existing submitted angle, target angle, error and score. Next Level and Retry stay together. A successful result carries the submitted angle itself, so the stepper can disappear until the next stage or retry. The reference ray, angular arc, collision rim and flight endpoint still use the established board coordinates. Reduced Motion removes decorative effects and preserves gameplay timing.

- All 15 automated tests, the production build and the standalone HTML export passed.
- Desktop Chrome tested the title and settings, island selection, all six stage solutions, all five result ratings, Retry and the last stage's return to the map. It verified the angled reference ray and result geometry on the final build.
- Chrome at 400% verified the two-column scrolling map and reachable result actions. At that extreme zoom the board gets small to keep the HUD and result legible. The final result was also checked in desktop Safari after the aiming controls were removed from the success state.
- Desktop Safari opened the final offline file, selected the first island, adjusted the angle and displayed a Perfect result with Next Level and Retry. Touch hardware was not checked.

Phase 2.2 is ready for owner playtest.

KOKO — MathEd32 KU

## Phase 2.3 — Feedback & Challenge Integrity

Misses and blocked flights show the submitted angle, a short status, the actual flight segment and its impact marker. A geometric close pass can display “So Close!”. Revealing the target angle, exact angular error, accuracy score, target-center ray and submitted-angle arc now requires a hit.

After a miss or block, the angle field and stepper are ready for immediate adjustment. Retry retains the last valid angle and resets the display. Launch starts a fresh flight and clears the previous result and flight segment. The six puzzles, collision math, scoring, flight model and angle controls retain their existing rules.

- All 20 automated tests passed. The new regression tests run the production script with DOM and Canvas test doubles and verify failure text, actual impact, hidden solution geometry, retry and relaunch behavior, and post-hit feedback for all six stages.
- TypeScript, the Vite production build, and the standalone HTML export passed.
- Desktop Chrome opened the final offline file and verified a near miss, a blocked attempt, a hit and Retry retaining the angle. This revision was not rerun in Safari.

Phase 2.3 is ready for owner playtest.

KOKO — MathEd32 KU

## Phase 3 — Campaign Expansion

The approved Phase 2.3 baseline was committed as `3535910` and tagged `approved-phase-2.3` before implementation. Workspace permissions blocked creating the conventional `.git` entry, so the Git repository metadata is in `ANGLE_HISTORY`.

The campaign contains 30 stages, six in each of five worlds. The original six puzzles return at stages 1, 4, 6, 13, 19 and 26 with their geometry preserved. The 38 active crystals cover estimation, equal-angle configurations, rotated references, obstacle passages, reflex turns and full rotation. Each crystal has an integer-angle solution that earns Perfect. Four new hand-drawn Canvas environments extend the approved Meadow of Light palette and typography. Background artwork never enters hit testing.

The illustrated map switches between worlds and tracks locked, unlocked and cleared islands. Clearing a stage with one star unlocks the next. Ordered stages reuse the same shot engine for one active crystal at a time. Their level score averages the successful crystal scores, and level stars use the lowest crystal rating. Best score and best stars are kept independently during the session. The development-only URL preview is omitted from both production exports.

### Verification

- The 20 existing regressions and six expanded campaign cases passed as a 26-test suite. Validation exhausts the legal integer angles for every crystal and checks stage bounds, clear centerlines, full-turn equivalence, sequential targets, first-collision behavior, best records, unlocking and failure-feedback isolation.
- TypeScript, the Vite production Web Build and standalone HTML export passed.
- Desktop Chrome played the offline build through all 30 stages and reached the campaign finale at 90/90 stars. It also verified the five-world map and access to completed stages at 300% zoom.
- Desktop Safari opened the final offline build and cleared the first stage. The map showed the best score, awarded three stars, unlocked stage 2 and kept stage 3 locked. A second full campaign run in Safari, physical touch-device testing and frame-rate measurement were outside the performed checks.

Phase 3 is ready for owner playtest.

KOKO — MathEd32 KU

## Phase 3.1 — Level Design & Difficulty Audit

Audited all 30 levels and 38 crystals against their intended concepts, reference bearings, target distance and width, integer hit angles, and continuous angular tolerance with and without walls. Full results and the progression notes are in `LEVEL_DESIGN_AUDIT.md`.

Only three Crystal Cavern layouts changed. Twin Lanterns now has a wall that intercepts the upper end of the approach to crystal 2. Prism Arches now trims one formerly viable integer angle from each crystal, with a different wall responsible for each. Grotto Switchback now clips both outer integer angles of the second crystal while keeping the first crystal open. The four affected crystals retain Perfect hits at the intended angle and at ±1°. Among the 17 crystals in levels with obstacles, walls now remove viable integer inputs for 12 crystals, up from 8. World 1–2 and the other 27 stages retain their previous data.

All 27 automated tests passed, including an explicit wall-on/wall-off regression, exhaustive integer-degree validation for all crystals, and the 30-stage production-script walkthrough. TypeScript, the Web Build and the offline HTML export passed. The browser and physical touch-device playtests were not rerun for this data-only revision.

Phase 3.1 is ready for owner playtest.

KOKO — MathEd32 KU

## Phase 3.2 — Endless Mode and Persistent Save

Tagged the owner-approved Phase 3.1 checkpoint `53ca146` as `approved-phase-3.1` before implementation. Verified that campaign level data, shot resolution, geometry, paper-plane rendering, angle controls and flight code have no diff against that tag.

Endless runs share the existing aim and feedback views. They start with three lives, advance on each hit, and retain the active crystal and submitted angle on a failure. A loss of the last life stops input while leaving the final flight visible. Run Results opens Play Again and Main Menu and reports score, hits, best streak and average error across hits. Generation uses early, intermediate and advanced campaign templates, tries at most eight varied layouts, verifies a Perfect integer center shot and at least three nearby integer hits, and has validated fallbacks.

Version 1 of the local save tracks campaign records by ID, derives safe sequential unlocks and total stars, and stores Endless records and sound and motion preferences. Updates preserve higher scores and star counts. Settings asks before resetting progress and preserves preferences. Storage denial falls back to the active page session.

### Verification

- All 38 automated tests passed, including exhaustive integer scans of 1,500 generated Endless layouts, the 30-stage production-script campaign walkthrough, failure feedback, save recovery and fallback behavior.
- TypeScript, Production Web Build and standalone HTML export passed.
- Desktop Chrome opened a byte-identical copy of the offline export. It verified the three-life run, Game Over and Play Again. A scored Endless hit retained its high score after reload, and campaign stage 1 retained its stars and stage 2 unlock after reload.
- Desktop Safari opened the delivered offline HTML and verified that an Endless miss spent one life, kept the entered angle and withheld the solution. Safari persistence across reloads and a physical touch-device test were not performed for this revision.

Phase 3.2 is ready for owner playtest.

## v1.0 Release Candidate — Endless life recovery and web release preparation

- Checkpoint before edits: tag `approved-phase-3.2` on commit `09c40a0`. The approved campaign data and mathematical, collision, scoring, rendering and save modules were not modified.
- Endless still begins with three lives. Each MISS/BLOCKED spends one life. Any HIT (GOOD, GREAT or PERFECT) refills to three, adds the existing score, and advances on Next Crystal. Adjusting an angle and the campaign Retry do not restore lives. The Retry button and R shortcut have no effect in Endless; failed shots remain visible until the next launch. A subtle heart pulse appears when lives actually refill, subject to reduced motion. Three consecutive failures end the run.
- Vite production base is `/angle-shot/`. The offline exporter explicitly uses relative `./` paths and embeds CSS and JavaScript under a no-network CSP. `npm run prepare:pages` verifies referenced assets, offline structure and developer-preview absence, then copies the web output into `github-pages/` with top-level `index.html`. Nothing was published.
- Automated suite: 39/39 tests passed, including all 30 campaign stages, 1,500 generated Endless challenges, all three HIT ratings, life depletion, score preservation, save/load, fallback and failure secrecy. TypeScript check, production build, offline export and Pages asset validation passed.
- Desktop Safari opened the latest `file://` HTML. An Endless MISS showed only the submitted angle and cost a life; an estimated HIT restored three lives and displayed the success metrics. Desktop Chrome opened the same file; a miss cost a life, preserved the angle and result, and pressing R did not erase them. The generated CSS includes existing responsive rules and touch-sized buttons; automated viewport geometry tests passed.
- Local preview server could not bind `127.0.0.1:4173` (`EPERM`), so the actual HTTPS GitHub Pages route and website LocalStorage were not tested. No physical touch device, mobile Safari, or narrow browser viewport was tested in this pass. Chrome/Safari offline play is verified, but Safari persistence across reload was not repeated.

See `FINAL_TEST_REPORT.md` for release evidence and limitations. Await final owner approval before publishing.

KOKO — MathEd32 KU
