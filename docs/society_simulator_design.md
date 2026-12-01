# WikiTree: Multi-Society Ecological & World Simulator Design

**Companion Dataset:** [simulator_config.json](file:///Users/alek/projects/wiki_tree/data/simulator_config.json)  
**Tech & Society Graph:** [tech_society_tree.json](file:///Users/alek/projects/wiki_tree/data/tech_society_tree.json) | [tech_and_society_tree.md](file:///Users/alek/projects/wiki_tree/docs/tech_and_society_tree.md)

---

## 1. System Architecture Overview

WikiTree simulates **12–25 coexisting societies** (1 player society + 11–24 autonomous AI societies) across a **randomized, non-Earth procedural world** (`64 × 48` macro tiles at `10 km × 10 km` resolution, deterministically subdivided down to `5 m × 5 m` Era 1 clearings).

Unlike rigid linear tech trees, **where a society starts determines what technologies it can invent locally, what scarcities it suffers, and which Wikipedia articles appear**. A society without clay will not locally invent pottery (`pottery_ceramics`) or clay-tablet cuneiform (`cuneiform_and_hieroglyphs`); a treeless arid society will not pioneer charcoal blast furnaces (`cast_iron_and_blast_furnace`). Instead, ecological constraints steer societies down authentic divergent tracks—or pull them into **trade** (`imported_input`) and **Cultural Exchange** (`neighbor_diffusion`) when they encounter neighbors advancing along different paths at different speeds.

```mermaid
flowchart TD
    Seed["Seeded World Generator (64x48 Macro Grid + Sub-LOD)"] -->|"Biomes & 19 Resource Stocks"| SimWorker["Headless World Sim (Web Worker: 8-Stage Tick)"]
    Tree["71-Node Tech & Society Tree (tech_society_tree.json)"] --> Affordance["Ecological Affordance & Capability Engine"]
    Config["Simulator Config (simulator_config.json)"] --> Affordance
    SimWorker <-->|"Metrics, Crises & Neighbor Contacts"| Affordance
    Affordance -->|"Eligible Local, Imported, Diffusion & Need Nodes"| UI["Wikipedia Reader & 3-5Q Quiz Modal (Auto-Pauses Sim)"]
    UI -->|"Pass Quiz -> UnlockNode Command"| SimWorker
    SimWorker -->|"Zero-Copy Tile Buffers + Snapshot"| Iso["Isometric Renderer (5 LOD Scales + Foreign Envoys)"]
```

---

## 2. Procedural Non-Earth World & Ecology Model

### 2.1 Seeded 6-Layer World Generation Pipeline
All layers derive deterministically from a 64-bit `world_seed` via `hash64(world_seed, layer_id, x, y)`:
1. **Layer 1 — Tectonics & Lithology:** Voronoi/domain-warped tectonic plates (`3–5` plates) generate convergent mountain belts (`2500–5200 m`, granitic `tin_ore`), volcanic subduction arcs (`obsidian`, `limestone_pozzolana`), Precambrian shields (`iron_ore`, `copper_ore`, `flint_chert`), and sedimentary basins (`salt_and_shells`, `subsurface_aquifer`).
2. **Layer 2 — Wind, Rain Shadows & Temperature:** Prevailing trade/westerly winds + seasonal monsoon reversals march moisture from oceans across terrain. Windward slopes receive heavy precipitation; leeward basins carve rain shadows (`arid_piedmont`, `hyper_arid_desert`). Areas with `mean_winter_temp <= 5 C` trigger Era 1 `bone_needles_clothing`; areas with `evaporation > 60%` surface Era 4 `qanat_underground_aqueducts`.
3. **Layer 3 — River Watersheds & Floodplains:** Priority-Flood depression-filling and D8 runoff create `navigable_waterway` channels (`slope < 2.5 deg`) and silt-rich `river_floodplain` basins (`clay_beds`, `wild_cereals`, `wild_wetland_tubers`).
4. **Layer 4 — Shallow Lakes & Subsurface Aquifers:** Endorheic basins form `shallow_lake_wetland` tiles (enabling Era 5 `chinampa_raised_fields`) or evaporite salt playas (`salt_and_shells`). Piedmont alluvial fans recharge hidden `subsurface_aquifer` tables tapped by `wells_and_sanitation`, `qanat_underground_aqueducts`, and `andean_terracing_puquios`.
5. **Layer 5 — Coastlines & Monsoon Seas:** Sea level (`E = 0 m`) defines volcanic/coral `coastal_archipelago` chains and `coastal_monsoon_sea` wind corridors (`Δwind_angle >= 90 deg`).
6. **Layer 6 — Deterministic 5-Era Zoom-In LOD:** Sub-grids (`24×24 @ 5 m` in Era 1 up to `64×48 @ 10 km` in Era 5) derive from `hash64(world_seed, lod_level, parent_x, parent_y)` with bicubic elevation continuity, Catmull-Rom river meanders, and pinned `(u, v)` deposit anchors so ore veins and cities never drift across zoom levels.

### 2.2 The 11 Canonical Biomes

| Biome ID | Name | Starting Viable | Key Native Resources | Ecological Role & Tracks Favored |
|---|---|---|---|---|
| `river_floodplain` | Alluvial River Floodplain | Yes | `navigable_waterway`, `clay_beds`, `wild_cereals`, `draft_cattle_oxen`, `fiber_flax_cotton_silk` | Agrarian cradles; drives early literacy, brick monuments, plows, and urban drainage. |
| `temperate_woodland` | Temperate Broadleaf & Mixed Woodland | Yes | `timber_forest`, `flint_chert`, `clay_beds`, `iron_ore`, `limestone_pozzolana` | Wood, charcoal, and iron hubs; supports blast furnaces, watermills, and concrete. |
| `arid_piedmont` | Arid Piedmont & Alluvial Foothills | Yes | `subsurface_aquifer`, `herd_sheep_goat_camelid`, `wild_cereals`, `copper_ore`, `limestone_pozzolana` | Timber-poor cradle; favors pastoralism, `qanat_underground_aqueducts`, and caravan relays. |
| `grassland_steppe` | Temperate & Semiarid Steppe | Yes | `herd_sheep_goat_camelid`, `draft_cattle_oxen`, `wild_cereals`, `salt_and_shells` | Drives `pastoral_transhumance`, horse chariots, and overland cavalry logistics. |
| `high_mountain_puna` | High Mountain Puna & Altiplano | Yes | `herd_sheep_goat_camelid`, `obsidian`, `copper_ore`, `tin_ore`, `wild_wetland_tubers` | Clay-poor & ox-free; drives `andean_quipu_and_ayllu`, wool weaving, and `andean_terracing_puquios`. |
| `shallow_lake_wetland` | Shallow Lake Basin & Wetland | Yes | `wild_wetland_tubers`, `clay_beds`, `wild_maize_squash`, `navigable_waterway`, `salt_and_shells` | Ox-free high-yield polyculture via `chinampa_raised_fields` and canal canoe transport. |
| `tropical_forest` | Tropical Moist & Seasonal Forest | Yes | `timber_forest`, `iron_ore`, `wild_wetland_tubers`, `clay_beds`, `fiber_flax_cotton_silk` | Tin-scarce & ox-scarce; drives `polished_stone_woodworking` and direct `african_iron_metallurgy`. |
| `tropical_savanna` | Tropical Savanna & Dry Woodland | Yes | `wild_cereals`, `iron_ore`, `timber_forest`, `herd_sheep_goat_camelid`, `draft_cattle_oxen` | Bridges direct ironworking (`bloomery_wrought_iron`) with sorghum farming and caravan statecraft. |
| `coastal_archipelago` | Volcanic & Coral Archipelago | Yes | `coastal_monsoon_sea`, `salt_and_shells`, `timber_forest`, `limestone_pozzolana`, `obsidian` | Clay/ox-poor islands; drives `sail_and_river_shipping`, `alphabetic_writing`, and maritime trade. |
| `cold_tundra_boreal` | Cold Boreal Taiga & Tundra | No *(gated)* | `flint_chert`, `timber_forest` (taiga), `herd_sheep_goat_camelid`, `iron_ore` | Requires `bone_needles_clothing` to expand into; low agricultural density. |
| `hyper_arid_desert` | Hyper-Arid Erg & Rock Desert | No *(gated)* | `salt_and_shells`, `flint_chert`, `limestone_pozzolana`, `subsurface_aquifer` | Requires `qanat_underground_aqueducts` or `andean_terracing_puquios` to settle beyond oases. |

### 2.3 The 19 Canonical Resources & Scarcity Design
- **Non-Renewable Minerals & Ores:** `flint_chert`, `obsidian`, `clay_beds` *(tiny alluvial silt regen `0.003`)*, `copper_ore`, `tin_ore`, `iron_ore`, `limestone_pozzolana`, `magnetite`.
- **Renewable Biomass, Crops & Fauna:** `timber_forest`, `wild_cereals`, `wild_wetland_tubers`, `wild_maize_squash`, `draft_cattle_oxen`, `herd_sheep_goat_camelid`, `fiber_flax_cotton_silk`, `salt_and_shells`.
- **Non-Tradeable Geography:** `navigable_waterway`, `coastal_monsoon_sea`, `subsurface_aquifer`.

**Realistic Scarcity & Anti-Correlation Rules:**
1. **`tin_ore` vs. `copper_ore` Separation:** `tin_ore` spawns only in `2–6%` granitic belts and never within `40 km` of `river_floodplain` cradles, forcing Bronze Age states to trade (`sail_and_river_shipping`) or collapse into `iron_smelting` when tin routes break.
2. **Charcoal Deforestation:** Kilns, bronze foundries, and iron furnaces drain `timber_forest` faster than its `0.025` regen rate, raising `resource_pressure` and driving siltation floods (`dujiangyan_chinese_agritech`) or water-powered bellows (`watermills_mechanical_engineering`).
3. **Biogeographic Faunal & Clay Gaps:** `draft_cattle_oxen` is excluded from `high_mountain_puna`, `coastal_archipelago`, and isolated `no_draft_animal_lake_basin` continents; `clay_beds` is near-zero on rocky `high_mountain_puna` and coral islets.

### 2.4 Six Starting Location Archetypes
1. `river_floodplain_cradle`: Rich clay/cereals/oxen/river; lacks local `tin_ore` & `copper_ore` -> excels at farming, scripts, drainage, and trade.
2. `timber_poor_arid_piedmont`: Rich aquifers/caprines/copper/limestone; lacks `timber_forest` & rivers -> relies on dung/scrub fuel, mudbrick, and `qanat_underground_aqueducts`.
3. `clay_poor_highland_puna`: Rich camelids/tubers/obsidian/Cu+Sn; lacks `clay_beds`, `timber_forest`, `draft_cattle_oxen` -> excels at wool weaving, `andean_quipu_and_ayllu`, bronze, and `andean_terracing_puquios`.
4. `no_draft_animal_lake_basin`: Rich maize/tubers/clay/obsidian/lake; lacks `draft_cattle_oxen`, `tin_ore`, `iron_ore` -> excels at `chinampa_raised_fields`, positional zero, and `mesoamerican_calendrics_urbanism`.
5. `tin_scarce_tropical_iron_forest`: Rich hardwoods/laterite `iron_ore`/tubers; lacks `tin_ore`, `copper_ore`, `draft_cattle_oxen` -> bypasses Bronze Age directly via `african_iron_metallurgy`.
6. `coastal_archipelago`: Rich monsoon sea/salt/shells/timber/pozzolana/obsidian; lacks `clay_beds` (on coral islets), oxen, and bulk ores -> excels at `sail_and_river_shipping`, `alphabetic_writing`, coinage, and maritime empires.

---

## 3. Resource Affordances, Unlock Channels & Anti-Soft-Lock Capabilities

Every node in [simulator_config.json](file:///Users/alek/projects/wiki_tree/data/simulator_config.json) defines `hard_local_resources`, `trade_substitutable_resources`, `ecological_affinities`, `provides_capabilities`, `requires_capabilities`, `diffusion_difficulty`, and `alternative_substitutes_note`.

### 3.1 Four Unlock Channels
1. **`local_invention`:** Prerequisites (or Capability Fallback) met, `hard_local_resources` present locally, `ecological_affinities[biome] > -1.0`, and `trigger_condition` satisfied. Affinity score scales discovery momentum (`0.15x` to `2.5x`).
2. **`imported_input`:** Non-tradeable geography (`navigable_waterway`, `subsurface_aquifer`, industrial `timber_forest` for iron smelting) must still exist locally, while missing `trade_substitutable_resources` (`tin_ore`, `copper_ore`, `clay_beds`, `obsidian`, `fiber_flax_cotton_silk`, `magnetite`, `limestone_pozzolana`) are supplied via an active trade route. Severing that route triggers `+0.20 resource_pressure` per broken import dependency.
3. **`neighbor_diffusion` (Cultural Exchange):** Contact with a neighbor holding `node_id` surfaces the Wikipedia article for the player (`"Observed Abroad"` badge) even without local invention prerequisites. Governed by `diffusion_difficulty`:
   - `easy` (`3` ticks): Portable tools & norms; full effects immediately.
   - `moderate` (`6` ticks): Crafts, scripts, coinage; physical output activates when inputs exist locally or via import.
   - `hard` (`10` ticks): Governance, law, axial philosophy, complex steel; requires literacy/cohesion floor and applies brief `-0.08 social_cohesion` institutional friction.
   - `biome_bound` (`8` ticks / `4` if matching biome): Hydraulics & terrain farming (`qanat_underground_aqueducts`, `chinampa_raised_fields`, `andean_terracing_puquios`, `dujiangyan_chinese_agritech`, `canal_irrigation`, `ox_drawn_plow`, `sail_and_river_shipping`); player can always read/quiz the Wikipedia article for Cultural Exchange knowledge, while physical yield bonuses apply only on compatible terrain (or at `-50%` efficiency).
4. **`crisis_adaptation`:** External military raids, trade collapses, epidemics, or climate shocks immediately elevate matching `need` nodes (`trigger_type: "need"`), waiving secondary prerequisites (bounded to `<= player.era + 1`, with a 6-tick per-domain cooldown and `-15%` 4-tick output penalty until backfilled) so the player can learn their way out of the crisis.

### 3.2 Anti-Soft-Lock Functional Capability Tags (10 Tags)
To prevent resource-constrained starts from ever stalling, `local_invention` allows a missing prerequisite `P` to be **waived** if `P` is locally resource-blocked and the target node's `requires_capabilities` are satisfied by an alternative node:

| Capability ID | Satisfied By Nodes | Problem Solved |
|---|---|---|
| `food_preservation_capable` | `broad_spectrum_and_storage`, `pottery_ceramics`, `permanent_housing_granaries`, `taxation_and_granaries`, `urban_sanitation_welfare_granaries` | Clayless societies advance past Era 2 without `pottery_ceramics`. |
| `sedentary_agriculture_capable` | `plant_domestication`, `pastoral_transhumance`, `canal_irrigation`, `ox_drawn_plow`, `qanat_underground_aqueducts`, `dujiangyan_chinese_agritech`, `andean_terracing_puquios`, `chinampa_raised_fields` | Steppe, highland, and wetland societies advance without oxen or cereals. |
| `craft_and_textile_capable` | `bone_needles_clothing`, `polished_stone_woodworking`, `pottery_ceramics`, `weaving_and_sericulture` | Treeless or clayless regions satisfy Era 2–3 craft gates via hides/wool/fibers. |
| `urban_water_capable` | `wells_and_sanitation`, `urban_grid_and_drainage`, `qanat_underground_aqueducts`, `roman_concrete_aqueducts`, `andean_terracing_puquios`, `urban_sanitation_welfare_granaries` | Unifies wells, sewers, qanats, aqueducts, and puquios. |
| `early_metallurgy_capable` | `bronze_metallurgy`, `african_iron_metallurgy` | Tin-scarce regions enter Era 3–4 via direct ironworking; wind-drafted *huayrachina* dung/scrub furnaces avoid hard timber locks in highland *puna*. |
| `iron_steel_capable` | `african_iron_metallurgy`, `iron_smelting`, `bloomery_wrought_iron`, `cast_iron_and_blast_furnace`, `wootz_crucible_steel` | Connects African direct iron into Era 5 steel and statecraft. |
| `recordkeeping_capable` | `lunar_calendars_and_tokens`, `cuneiform_and_hieroglyphs`, `oracle_bone_script`, `andean_quipu_and_ayllu`, `alphabetic_writing`, `papermaking_writing_media`, `positional_decimal_zero` | Knotted quipus and tally sticks unlock law, taxation, and math without clay. |
| `civic_governance_capable` | `sedentism_and_property`, `village_councils`, `chiefdoms_and_specialization`, `andean_quipu_and_ayllu`, `codified_law`, `taxation_and_granaries` | Bridges kin reciprocity and councils into Era 4–5 institutions. |
| `axial_ethics_capable` | `chinese_axial_philosophy`, `indian_axial_philosophy`, `zoroastrian_ethics`, `greek_presocratic_philosophy` | Any Era 4 ethical revolution unlocks Era 5 statecraft. |
| `imperial_statecraft_capable` | `persian_satrapy_governance`, `roman_law_republic_democracy`, `mauryan_statecraft_ashoka_dhamma`, `imperial_civil_service_china`, `aksumite_kushite_african_trade_states`, `mesoamerican_calendrics_urbanism` | Capstone Era 5 governance parity across all global tracks. |

---

## 4. Multi-Society Divergence & Asymmetric Interactions

Each AI society runs the exact same 10 simulation metrics plus `endemic_pathogen_load` and `discovery_momentum[nodeId]`. Every tick, an AI allocates `70%` / `30%` of its `M_total` budget to its top two eligible nodes scored by:
$$W(S, n) = \text{TriggerUrgency}(S, n) \times \text{EcologicalAffinity}(S, n) \times \text{CulturalInertia}(S, n) \times (1 + 0.40 \cdot \text{DiffusionExposure}(S, n))$$
Active `need` crises get `2.5x–6.0x` priority, matching biome/resource endowments get up to `2.2x`, and staying within an already-chosen `branch_group` lineage gets `1.8x` (`0.55x` penalty for independently inventing a rival branch).

```mermaid
flowchart LR
    Unequal["Unequal Endowments (Tinless Forest vs Clay River Cradle)"] -->|"Complementary Surplus/Deficit"| Trade["Caravan & Maritime Trade Routes"]
    Trade -->|"Supplies imported_input + Exposure"| Diff["Neighbor Diffusion (Cultural Exchange Badges)"]
    Trade -->|"Monetized Coins vs Barter"| EconShock["Admin & Debt Strain -> Surfaces Law/Coinage Need"]
    Trade -->|"High Density + Livestock Pathogens"| BioShock["First-Contact Epidemic -> Surfaces Sanitation/Medicine Need"]
    Unequal -->|"Era 4 Iron Kingdom > Era 2/3 Neighbor"| MilAsym["4-Tick Telegraphed Threat -> Tribute or Fortification Race"]
    MilAsym -->|"Tribute Vassalage (2x Reverse Diffusion)"| CatchUp["Vassal Learns Iron/Law -> Sovereignty Reclamation"]
```

### 4.1 Five Asymmetric Interaction Mechanisms & Safeguards
1. **Trade & Resource Complementarity (Schmitt-Trigger Hysteresis & Acyclic Native Surplus):** Unequal stocks of the `7` `imported_inputs` (`tin_ore`, `iron_ore`, `clay_beds`, `timber_forest`, `obsidian`, `fiber_flax_cotton_silk`, `salt_and_shells`) generate overland/maritime routes weighted by terrain distance cost (`0.45` river/coastal, `2.20` high mountain) and Era reach (`2` tiles in Era 1 -> `64` in Era 5). Routes open at `flow >= 0.20`, close only if `flow < 0.10` for `2` consecutive ticks after `4` minimum persistence ticks, and strictly ban import re-export (`no_reexport_of_imports: true`). Imports relieve `resource_pressure` (`-0.25`) while increasing `admin_load` (`+0.12 * delta_trade`).
2. **Tech & Institutional Diffusion:** Border contact (`0.45`), trade flow (`0.55`), diplomatic ties (`0.30`), and Great Libraries (`+0.25`) fill `CumulativeExposure` toward `neighbor_diffusion` unlocks (`<= player.era + 1`). Adopting a rival `branch_group` node via Cultural Exchange awards a **Syncretic Mastery** bonus (`+0.05 trade_volume` or `+0.05 scholar_leisure`).
3. **Military, Tribute & Territorial Asymmetry (Anti-Frustration Safeguards):**
   - When `PowerRatio = MilPower(Aggressor) / (MilPower(Defender) * TerrainDefenseMult)` reaches `1.4x`, frontier raids begin; at `2.2x`, **Tributary Vassalage** (`15%` surplus tithe + `+0.65` diplomatic tie + **`2.0x` reverse diffusion** of overlord Iron/Law techs); at `3.5x`, peripheral border tiles may be contested, spawning refugee waves.
   - **Hard Safeguards:** The player's **capital tile can never be annexed** (zero instant game-over); threats telegraph `4` ticks ahead to surface defensive `need` Wikipedia cards; `pastoral_transhumance` & Era 1 bands evade `65%` of raid plunder; and any vassal reaching `0.70` of the overlord's `MilPower` (or if overlord `social_cohesion < 0.35`) can reclaim sovereignty cleanly.
4. **Epidemiological & Economic Spillovers:** Dense livestock societies accumulate `endemic_pathogen_load`. First contact across a `> 0.20` resistance gap triggers a `4`-tick outbreak (mortality capped at `22%`, immediately surfacing `wells_and_sanitation`, `urban_grid_and_drainage`, or `empirical_medicine_and_surgery`), followed by `8`-tick immunity adaptation. Similarly, trading with a `standardized_coinage` empire inflicts `MonShock <= 0.30` on uncoined barter societies unless buffered by `andean_quipu_and_ayllu` or `codified_law`, surfacing monetary/legal `need` articles.
5. **Observability Across Expanding Eras:** Fog-of-war radius expands from `3` macro tiles in Era 1 (campfire plumes & scouts) -> `6` in Era 2 (barter bearers) -> `14` in Era 3 (river barges & Track Comparison drawer) -> `26` in Era 4 (kingdom borders & threat arcs) -> full `64×48` continental Global Civilizations Atlas in Era 5 with District Drill-Down.

---

## 5. Multi-Scale Engine, Time Pacing & TypeScript Architecture

### 5.1 Web Worker 8-Stage Deterministic Tick Loop
The headless world engine runs in `sim.worker.ts` using explicit `SplitMix32` / `Mulberry32` PRNG state inside `WorldState` (`< 10 ms` per tick across `3,072` tiles, `25` societies, and `71` nodes; zero-copy `Transferable` typed-array buffers + closed-form `simulation_equations` sent to the main-thread isometric renderer):
1. `ResourceRegen`: Logistic recovery of renewables + charcoal deforestation & irrigation salinization hysteresis + seasonal phase modulation; non-renewable ores deplete permanently.
2. `ProductionAndMetrics`: Aggregates controlled tile yields + node `metric_modifiers` into all `10` normalized metrics; executes Era 1 nomadic band migration when `resource_pressure > 0.65`.
3. `NeedCrisisEval`: Evaluates the `24` `need` `trigger_predicate` expressions and tracks `breachDurationTicks`.
4. `EligibilityAndAffordanceEval`: Runs all `71` nodes across Channels A–D (`local_invention`, `imported_input`, `neighbor_diffusion`, `crisis_adaptation`) + Capability Fallback.
5. `AISocietyAdvancement`: Allocates AI `discovery_momentum` using `W(S, n)` and rubber-band pacing.
6. `TerritoryAndContact`: Expands controlled macro tiles by Era and establishes `BilateralRelation` edges within sight radius.
7. `TradeDiffusionSpillovers`: Solves complementary trade flows, diffusion exposure, pathogen shocks, monetization strain, and visiting envoy summaries.
8. `EraTransitionCheck`: Checks `eras[].advancement_rules` and emits `ERA_TRANSITIONED` LOD zoom events.

### 5.2 Time Synchronization & Bounded AI Rubber-Banding
- **Non-Linear Historical Clock:** `1 tick` compresses from `2,500 yrs` (Era 1) -> `150 yrs` (Era 2) -> `25 yrs` (Era 3) -> `5 yrs` (Era 4) -> `1 yr` (Era 5), ticking at `3.0s` (`1x`), `1.5s` (`2x`), or `0.75s` (`4x`) during `LIVE_SIM`.
- **Hard Freeze on Learning (`SimClockState`):** Opening any Wikipedia reader (`ARTICLE_READING_PAUSED`) or quiz modal (`QUIZ_MODAL_PAUSED`) freezes ticks and PRNG draws completely (`0` ticks advance while the player reads for 5–15 minutes). Critical crises or ready era transitions enter `CRISIS_DECISION_HOLD` until acknowledged (with a `5`-tick cooldown).
- **Bounded Asymmetric Pacing (`[-1.5, +2.0]` Era Band + Anti-Camping):** AI `eraScore` is bounded to `[playerEraScore - 1.5, playerEraScore + 2.0]` (`soft_lead_damping_start: 1.0`, `hard_era_lead_ceiling: 2.0`). Leading AI scales down to `0.08x` unlock pace; trailing AI receives up to `2.0x` catch-up momentum; stalling for `25+` ticks without unlocks applies stagnation `resource_pressure` (`+0.02/tick`). Societies separated by `>= 2` eras have zero lethal conquest actions.

### 5.3 Core TypeScript Interfaces

```typescript
export type EraNumber = 1 | 2 | 3 | 4 | 5;
export type SimClockState =
  | 'LIVE_SIM'
  | 'ARTICLE_READING_PAUSED'
  | 'QUIZ_MODAL_PAUSED'
  | 'CRISIS_DECISION_HOLD';

export type UnlockChannel =
  | 'local_invention'
  | 'imported_input'
  | 'neighbor_diffusion'
  | 'crisis_adaptation'
  | 'ai_autonomous';

export type BiomeId =
  | 'river_floodplain'
  | 'temperate_woodland'
  | 'arid_piedmont'
  | 'grassland_steppe'
  | 'high_mountain_puna'
  | 'shallow_lake_wetland'
  | 'tropical_forest'
  | 'tropical_savanna'
  | 'coastal_archipelago'
  | 'cold_tundra_boreal'
  | 'hyper_arid_desert';

export type ResourceId =
  | 'flint_chert' | 'obsidian' | 'clay_beds' | 'timber_forest'
  | 'wild_cereals' | 'wild_wetland_tubers' | 'wild_maize_squash'
  | 'draft_cattle_oxen' | 'herd_sheep_goat_camelid' | 'fiber_flax_cotton_silk'
  | 'copper_ore' | 'tin_ore' | 'iron_ore' | 'limestone_pozzolana'
  | 'magnetite' | 'navigable_waterway' | 'coastal_monsoon_sea'
  | 'subsurface_aquifer' | 'salt_and_shells';

export type CapabilityId =
  | 'food_preservation_capable' | 'sedentary_agriculture_capable'
  | 'craft_and_textile_capable' | 'urban_water_capable'
  | 'early_metallurgy_capable' | 'iron_steel_capable'
  | 'recordkeeping_capable' | 'civic_governance_capable'
  | 'axial_ethics_capable' | 'imperial_statecraft_capable';

export type ResourceStock = Record<ResourceId, {
  current: number;
  max: number;
  regenRate: number;
  depletedTicks: number;
}>;

export interface RegionTile {
  index: number;
  x: number;
  y: number;
  biome: BiomeId;
  elevationM: number;
  slopeDeg: number;
  meanWinterTempC: number;
  evaporationRatio: number;
  ownerSocietyId: string | null;
  resources: ResourceStock;
}

export interface SocietyState {
  id: string;
  name: string;
  isPlayer: boolean;
  era: EraNumber;
  eraScore: number;
  capitalTileIdx: number;
  controlledTileIndices: number[];
  metrics: Record<string, number>;
  unlockedNodes: Record<string, { nodeId: string; unlockedTick: number; channel: UnlockChannel }>;
  capabilities: CapabilityId[];
  importedInputs: Partial<Record<ResourceId, number>>;
  endemicPathogenLoad: number;
  pathogenResistance: number;
  discoveryMomentum: Record<string, number>;
}

export interface BilateralRelation {
  key: string; // `${min(a,b)}:${max(a,b)}`
  societyA: string;
  societyB: string;
  discoveredTick: number | null;
  posture: 'uncontacted' | 'neutral' | 'trade_pact' | 'rivalry' | 'tributary';
  tradeFlow: number;
  borderFriction: number;
}

export interface TechEligibilityResult {
  nodeId: string;
  status: 'locked' | 'eligible' | 'urgent_need' | 'cultural_exchange' | 'unlocked';
  channel: UnlockChannel | null;
  missingResources: ResourceId[];
  missingReasons: string[];
  diffusionProgress: number;
}

export type SimulationEvent =
  | { type: 'NODE_UNLOCKED'; tick: number; societyId: string; nodeId: string; channel: UnlockChannel }
  | { type: 'CRISIS_TRIGGERED'; tick: number; societyId: string; nodeId: string; severity: 'warning' | 'critical' }
  | { type: 'BAND_MIGRATED'; tick: number; societyId: string; fromTileIdx: number; toTileIdx: number }
  | { type: 'SOCIETY_CONTACT'; tick: number; societyA: string; societyB: string }
  | { type: 'ERA_TRANSITIONED'; tick: number; societyId: string; fromEra: EraNumber; toEra: EraNumber };

export interface WorldState {
  version: number;
  seed: number;
  prngState: number;
  tick: number;
  historicalYear: number;
  clockState: SimClockState;
  tiles: RegionTile[];
  societies: Record<string, SocietyState>;
  relations: Record<string, BilateralRelation>;
  eligibilityCache: Record<string, TechEligibilityResult>;
}
```

---

## 6. Three Worked Simulation Walkthroughs (Randomized World Seed)

1. **Clay-Poor Highland Puna (`clay_poor_highland_puna`) vs. Floodplain Empire:**
   - *Era 1–2:* Cold `T_winter <= 5 C` triggers `bone_needles_clothing` (`craft_and_textile_capable`). With `clay_beds = 0`, `pottery_ceramics` is **blocked locally**; the player stores freeze-dried tubers via `broad_spectrum_and_storage` + `permanent_housing_granaries` (dry-stone silos), unlocking `food_preservation_capable` without clay.
   - *Era 3–5:* Camelid wool + cotton unlock `weaving_and_sericulture` and `andean_quipu_and_ayllu` (`recordkeeping_capable` + `civic_governance_capable`), while local `copper_ore` + `tin_ore` unlock `bronze_metallurgy`. Steep terrain triggers `andean_terracing_puquios`. Later contact with a lowland floodplain empire opens `pottery_ceramics` via `imported_input` (clay) and `roman_law_republic_democracy` via `neighbor_diffusion`.

2. **Timber-Poor Arid Piedmont (`timber_poor_arid_piedmont`) Under Resource Scarcity:**
   - *Era 1–3:* Scrub fuel + livestock dung sustain `controlled_fire` and mudbrick silos, while `polished_stone_woodworking` is **blocked locally** (no `timber_forest`). `pastoral_transhumance` (`sedentary_agriculture_capable`) and `wells_and_sanitation` grow a highland oasis town without draft-ox river plows (`ox_drawn_plow` and `sail_and_river_shipping` blocked).
   - *Era 4–5:* High evaporation (`> 60%`) triggers urgent `need` node `qanat_underground_aqueducts` tapping `subsurface_aquifer` foothills. Because charcoal is scarce, `iron_smelting` and `cast_iron_and_blast_furnace` remain **blocked locally**; instead, trade caravans swap dried fruit, copper, and wool with a wooded neighbor to unlock `standardized_coinage`, `zoroastrian_ethics`, `imperial_roads_postal_relay`, and `persian_satrapy_governance`.

3. **Tin-Scarce Tropical Iron Forest (`tin_scarce_tropical_iron_forest`) Meeting an Era 4 River Empire:**
   - *Era 1–3:* Dense hardwoods + laterite `iron_ore` + zero `tin_ore` block `bronze_metallurgy`, but forest-clearing `resource_pressure >= 0.55` triggers `african_iron_metallurgy` directly in Era 3 (`early_metallurgy_capable` + `iron_steel_capable`), progressing into `bloomery_wrought_iron`.
   - *Era 4 Contact & Safeguards:* When a faster `river_floodplain_cradle` neighbor expands to Era 4 with `standardized_coinage` and `standing_armies_and_logistics`, two spillovers fire: (a) a mild `MonShock` raises `admin_load` and surfaces `standardized_coinage` via `neighbor_diffusion`, and (b) a `4`-tick telegraphed frontier threat triggers `crisis_adaptation` on `iron_weaponry_and_fortifications`. Tropical forest terrain gives `1.45x` defense, enabling parity and peaceful `intercontinental_trade_networks` -> `aksumite_kushite_african_trade_states`.
