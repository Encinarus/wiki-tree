# WikiTree: Player-Simulator UI Trial Report

**Test Harness:** [run_ui_trials.mjs](file:///Users/alek/projects/wiki_tree/scripts/run_ui_trials.mjs) (`playwright-core` driving `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome` at `1440×900`)  
**Player Simulator:** [playerBot.ts](file:///Users/alek/projects/wiki_tree/src/playerSim/playerBot.ts) (`#btn-toggle-simbot` interacting exclusively via real DOM buttons, modal `<dialog>`s, radio inputs matched against rendered article text, and Canvas `PointerEvent`s)  
**Raw Telemetry:** [ui_trial_results.json](file:///Users/alek/projects/wiki_tree/trials/ui_trial_results.json)

---

## 1. Issues Discovered During UI Trials & Fixes Applied

| # | Severity | Issue Observed in Initial Trial / Diagnostics | Root Cause | Fix Applied | Verified Outcome After Fix |
|---|---|---|---|---|---|
| **1** | **Console Error** | `Failed to load resource: the server responded with a status of 404 (Not Found)` on initial load (`Trial 1` baseline `anomalies: 1`). | Browser requested `/favicon.ico` with no icon declared in `index.html`. | Added inline SVG data-URI favicon in `index.html` + response-status listener in `run_ui_trials.mjs`. | `consoleErrors: []`, `pageErrors: []`, `0` anomalies across all 4 trials. |
| **2** | **Sluggishness / Overdraw** | Canvas renderer processed `1,190 – 1,369` tiles per frame (`p95 = 3.0–3.6 ms`, `max = 4.2 ms`) and re-rasterized SVGs on draw. | Isometric diagonal bounding box included off-screen corners without screen-space viewport culling; `AssetLoader` returned raw `HTMLImageElement` vectors. | Added exact screen-space frustum culling in `IsoRenderer` + one-time `128×112` offscreen bitmap baking in `AssetLoader`. | Rendered tiles dropped **56%** (`478 – 616` tiles/frame); `p95FrameMs` cut nearly in half (`1.7 – 1.9 ms`, sustained `60 FPS`). |
| **3** | **Simulation Clock Starvation** | Opening & closing Wikipedia quizzes faster than `750 ms` reset `clearTimeout` in `sim.worker.ts`, stalling `clay_poor_highland_puna` and `timber_poor_arid_piedmont` at `Tick 2` (`Era 1`). | `scheduleNextTick()` discarded elapsed active time whenever `ARTICLE_READING_PAUSED` cleared the timer. | Tracked `accumulatedActiveMs` across pause/resume cycles in `sim.worker.ts` and tuned `4x` cadence to `450 ms`. | Tick progress increased cleanly from `2–6` ticks to **`12–22` ticks** per trial. |
| **4** | **Era 1 Food Bottleneck (Highland / Arid)** | Even after unlocking all 8/8 Era 1 nodes, `clay_poor_highland_puna` and `timber_poor_arid_piedmont` remained trapped in Era 1 at Tick 14 (`food_surplus < 0.15` at `pop ~ 35`). | Era 1 single-tile `baseForage` (`~15`) fell below `popDemand` (`~35`) on `0.65`–`0.75` biome food factors. | Raised Era 1 baseline forage weights and added `1.25×` `controlled_fire` cooking multiplier in `simEngine.ts`. | **4/4 archetypes** cleanly advanced to **`Era 2: Sedentary Farming Village`**. |
| **5** | **DOM Thrash Risk & Year Overflow** | `#node-list.innerHTML` rebuilt on every tick; prolonged Era 1 play pushed `historicalYear` past `0 CE` before Era 2 transition. | Missing list signature memoization in `HudAndTree` and missing upper historical year bound per Era in `simEngine.ts`. | Added `lastNodeListSig` memoization + `scrollTop` preservation in `HudAndTree` (`scrollResetWhileTicking: false`) and per-Era historical year caps in `simEngine.ts`. | `river_floodplain_cradle` finishes Era 2 at **`~8,900 BCE · Tick 22`**, with zero scroll resets. |

---

## 2. Quantitative Trial Results (Final Verified Run vs. Baseline)

| Archetype (Seed) | Unlocked Nodes | Final Era & Historical Clock | Avg FPS | `p95` Frame (`Before -> After`) | `max` Frame | Tiles / Frame (`Before -> After`) | Worker Tick | Modal Open / Quiz Submit | Ecological Block Verified |
|---|---|---|---|---|---|---|---|---|---|
| **`river_floodplain_cradle`** (`202604`) | **14** | `Era 2: Sedentary Farming Village` (`~8,900 BCE · Tick 22`) | **60** | `3.5 ms ->` **`1.8 ms`** | `2.3 ms` | `1,369 ->` **`580`** | `3.7 ms` | `38 ms` / `1 ms` | `bronze_metallurgy`: `Missing resource locally: copper_ore, tin_ore` |
| **`clay_poor_highland_puna`** (`202605`) | **9** | `Era 2: Sedentary Farming Village` (`~9,650 BCE · Tick 13`) | **60** | `3.0 ms ->` **`1.7 ms`** | `2.9 ms` | `1,190 ->` **`608`** | `6.3 ms` | `2 ms` / `2 ms` | `pottery_ceramics`: `Missing resource locally: clay_beds` |
| **`timber_poor_arid_piedmont`** (`202606`) | **10** | `Era 2: Sedentary Farming Village` (`~9,500 BCE · Tick 13`) | **60** | `3.6 ms ->` **`1.9 ms`** | `2.4 ms` | `1,190 ->` **`584`** | `3.6 ms` | `3 ms` / `1 ms` | `polished_stone_woodworking`: `Missing resource locally: timber_forest` |
| **`tin_scarce_tropical_iron_forest`** (`202607`) | **11** | `Era 2: Sedentary Farming Village` (`~9,350 BCE · Tick 12`) | **60** | `3.3 ms ->` **`1.8 ms`** | `2.1 ms` | `1,369 ->` **`616`** | `3.9 ms` | `3 ms` / `1 ms` | `bronze_metallurgy`: `Missing resource locally: copper_ore, tin_ore` |

### Functional UI Assertions Verified on Real Controls
- **Pause-While-Reading (`pausedWhileReadingVerified: true`):** Simulation tick froze cleanly (`0` ticks elapsed during `1,650 ms` wait at `4×` speed) while `#reader-dialog` was open.
- **Zero-Punishment Wrong-Answer Retry (`wrongAnswerHighlightWorked: true`):** Submitting an incorrect attempt highlighted the corresponding `.wiki-section-card.highlighted` anchor card with an explanation and kept the quiz recoverable.
- **Atlas Modal (`atlasOpenLatencyMs: 45 ms`):** Opened and closed cleanly via `#btn-atlas` / `#btn-close-atlas` with discovered societies populated.
- **Scroll Stability (`scrollResetWhileTicking: false`):** `#node-list` maintained scroll offset cleanly across incoming worker ticks.
- **Runtime Errors:** `0` console errors, `0` page errors, `0` bot anomalies across all 4 trials (`116` total bot UI actions).
