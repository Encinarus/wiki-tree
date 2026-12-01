# WikiTree: Visual Design Language Specification

**Scope:** Paleolithic (`Era 1`, 5 m/tile) through Classical Antiquity (`Era 5`, 10 km/tile) + Post-Antiquity Energy/Emissions Extension Hooks  
**Aligned Datasets:** [simulator_config.json](file:///Users/alek/projects/wiki_tree/data/simulator_config.json) (11 biomes, 19 resources), [tech_society_tree.json](file:///Users/alek/projects/wiki_tree/data/tech_society_tree.json) (71 nodes, 5 eras, 7 divergent `branch_groups`), [asset_inventory.json](file:///Users/alek/projects/wiki_tree/data/asset_inventory.json) (108 assets)

---

## 1. Core Art Direction & 2:1 Isometric Readability

### 1.1 Projection Geometry & Tile Coordinate System
WikiTree uses an orthographic **2:1 dimetric ("pixel-clean isometric") projection** with an exact `2:1` horizontal-to-vertical tile footprint ratio (`26.565°` dimetric pitch, `atan(0.5)`):

- **Logical Base Tile:** `W = 64 px`, `H = 32 px` (rendered at `2×` HiDPI = `128 × 64 px` native sprite authoring grid for crisp sub-tile props and bevels).
- **World-to-Screen Projection:**
  - `screenX = originX + (tx - ty) * (W / 2)`
  - `screenY = originY + (tx + ty) * (H / 2) - elevZ * Z_SCALE`
  - **Vertical Elevation Ratio:** `Z_SCALE = 1.0 px / logical unit` (`16 px` = `1` standard single-story structural module height in Era 2–3; `8 px` = `1` terrain cliff/terrace step).
- **Edge Snapping & Anti-Aliasing:** All ground tile diamonds, canal lips, road edges, and building footprints align to integer `2:1` pixel slopes (`±2 px horizontal, ±1 px vertical`) to eliminate stair-step shimmer during camera pan and zoom.

### 1.2 Silhouette Clarity & Street-Canyon Discipline
A player must be able to read a civilization's tech tier, climate, and institutional state from **silhouette alone** before reading tooltips:
1. **Top-25% Crown Rule:** Every functional structure reserves its upper `25%` of vertical height for an unmistakable silhouette marker (chimney stack, *badgir* windcatcher, upturned *dougong* eave, stepped ziggurat tier, domed granary cap, columned pediment, or *chahar taq* fire dome).
2. **Minimum Circulation Margin (Anti-Occlusion):** Buildings occupy at most `72%` of their tile diamond width (`<= 46 px` footprint inside a `64 px` tile), leaving a guaranteed `>= 9 px` apron on the front-left (`SW`) and front-right (`SE`) faces so covered sewers, irrigation channels, roads, and walking agents remain visible even in dense `density >= 0.75` cities.
3. **Front-Face Transparency Cutaway:** Tall landmarks (walls, aqueducts, libraries) above `48 px` height automatically trigger a soft circular `alpha: 0.35` dithered cutaway when an agent, boat, or active crisis marker passes directly behind their northern shadow cone.

### 1.3 Strict 3-Tier Value & Saturation Hierarchy

| Visual Tier | Scene Elements | HSL Saturation Band | Lightness (`L`) Band | Contrast & Outline Rule |
|---|---|---|---|---|
| **Tier 1: Terrain Floor** | Base biome ground, soil, grass, water bodies, distant foliage mats | **15% – 38%** *(muted)* | **28% – 62%** *(snow/salt capped at `88%` with cool `#B8C9D9` shadow)* | Zero dark outlines; soft `1 px` feathered dithering or alpha ramps between adjacent biomes. |
| **Tier 2: Architectural Fabric & Terrain Mods** | Walls, roofs, terraces, canals, quarries, roads, fences, docked hulls | **25% – 52%** *(mid-contrast)* | **32% – 76%** *(3 distinct plane values)* | Crisp `1 px` internal bevel highlights (`+12% L`) on NW edges; muted warm-dark `1 px` ambient occlusion (`-25% L`) along ground contact seams. |
| **Tier 3: Active Foreground, FX & Telemetry** | Humans, beasts, moving boats/caravans, furnace glow, smoke/soot, banners, crisis beacons | **65% – 95%** *(high-contrast)* | **45% – 92%** *(punchy focal pops)* | `1 px` dark tinted silhouette rim (`#1E1A18` at `75%` opacity, never pure `#000000`) + subtle ground contact shadow oval (`#1A222B` at `35%` opacity). |

**Canonical Biome Floor Anchor Palette** *(directly extending `simulator_config.json -> isometric_palette_notes`)*:
- `river_floodplain`: Silt `#4E4335`, channel `#5A8B82`, reeds `#62944B`, bank `#C9B996`
- `temperate_woodland`: Floor `#4C6B3C`, canopy `#2F522B` / `#688A3F`, leaf `#9C6B32`, limestone `#8C908E`
- `arid_piedmont`: Gravel `#B98B63`, scrub `#7D8052`, cliffs `#D0C3AE`
- `grassland_steppe`: Feathergrass `#C2A65B`, sod `#7D874B`, loess `#D2BA8A`
- `high_mountain_puna`: Basalt `#6B6E74`, bunchgrass `#A89458`, salar `#EAE8E1`, tarn `#346B8C`
- `shallow_lake_wetland`: Shallows `#4B7D6D`, cattails `#4A7C3A`, chinampa muck `#353028`
- `tropical_forest`: Deep canopy `#1E4D2B` / `#346E33`, laterite `#99482F`
- `tropical_savanna`: Grass `#C79F46`, acacia `#556B32`, ferricrete `#9F4D30`
- `coastal_archipelago`: Reef `#2EA6A4`, deep sea `#1E3D66`, coral sand `#EFE4C8`, basalt `#48484D`, scrub `#5E7843`
- `cold_tundra_boreal`: Lichen `#8E9B87`, snowdrift `#EAEFF2`, spruce `#243A32`, icy braid `#7CA0B2`
- `hyper_arid_desert`: Erg dune `#DFA76C`, hamada `#5C5249`, salt pan `#F2EFE9`, oasis palm `#477A3B`

### 1.4 Daylight, Seasonal Tinting & Shadow Rules
- **Key Light Vector:** Fixed **Upper-Left (North-West)** at `45°` azimuth and `38°` elevation.
  - **Sunlit Plane (NW / Left wall & NW roof slope):** `+12% L`, warm `#FFF3DC` `10%` multiply/screen tint.
  - **Mid Plane (NE / Top horizontal terraces):** Base material value.
  - **Shadow Plane (SE / Right wall & SE roof slope):** `-22% L`, cool `#2E3E5C` `25%` multiply tint (never muddy grey).
- **Cast Ground Shadows:** Projected toward **Lower-Right (SE)** along a `2:1` diagonal at `0.65×` structure height, rendered at `#1A2336` (`28%` opacity) so terrain mods underneath remain readable.
- **Seasonal Modulation (4 Phases per Cycle):**
  - *Spring / Wet Monsoon:* Water turbidity shifts `#5A8B82 -> #748E72`; floodplain tiles expand water margin `+3 px`; vegetation saturation `+6%`.
  - *Summer / High Sun:* Key light warmth `#FFF0C8`; arid dust haze `+4%` atmospheric fade on distant tiles.
  - *Autumn / Harvest:* Temperate canopies shift `#688A3F -> #9C6B32`; cereal plots shift emerald `#5B8C42` -> golden `#D4AF4F`.
  - *Winter / Cold Snap:* Wherever `meanWinterTempC <= 2°C` (or in `cold_tundra_boreal` / alpine `high_mountain_puna`), activates `snow_pitched` snowcaps, frosts terrain ridges (`#D8E3EA`), and turns hearth/furnace smoke warmer and denser.

---

## 2. Climate & Biome Architectural Morphology (Environmental Adaptation)

Regardless of cultural track or technology tier, every building resolves its **Structural Envelope & Roof Morphology** from local climate (`biome` + `meanWinterTempC` + `moisture_band`), ensuring environmental adaptation is immediately visible.

### 2.1 Deterministic Biome-to-Morphology Mapping (All 11 Biomes)

| Climate Morphology | Primary Biomes | Seasonal / Elevation Triggers | Core Structural Signature |
|---|---|---|---|
| **`snow_pitched`** | `cold_tundra_boreal` | Also overrides `high_mountain_puna` (`> 3800 m`) and winter `temperate_woodland` / `grassland_steppe` when `meanWinterTempC <= 0°C` | Steep `45–55°` timber/slate pitched roofs, thick rounded snowcaps (`#EAEFF2` / `#B8C9D9` shadow), `1.2 m` (`5 px`) overhanging eaves, thick stone-corbelled smoking chimneys, dog/reindeer sledges parked by doors, agents in fur-trimmed parkas (`bone_needles_clothing`). |
| **`arid_flat`** | `arid_piedmont`, `hyper_arid_desert` | Also applies to dry leeward `coastal_archipelago` masonry | Flat `0–5°` mudbrick/lime-plaster roofs with `3 px` crenellated parapet drain spouts, deeply recessed shade porticoes (`-30% L` interior), tall **badgir** windcatcher shafts with dark louver slots, sunken courtyard shadows, protruding roof-beam stubs (or stone corbels if `timber_forest == 0`). |
| **`wet_stilt`** | `river_floodplain`, `shallow_lake_wetland`, `tropical_forest` | Also applies to tidal shoreline tiles of `coastal_archipelago` | Raised `1.2–2.2 m` (`6–10 px`) timber/bamboo pilings lifting floors above floodlines, wide `30–40°` monsoon palm/reed thatch overhangs with split-ridge steam vents, stepped stone/brick quay embankments, wooden/stone sluice gates, raised boardwalks. |
| **`highland_stone`** | `high_mountain_puna` | Default below snowline (`2600–3800 m`) or steep rocky ridges (`slopeDeg > 12°`) | Battered (`8–12°` inward-leaning) dry-stone polygonal basalt ashlar walls (`#6B6E74`), trapezoidal recessed doorways, low wind-hugging `15–22°` turf/slate hipped roofs weighted by river stones, stepped *andenes* retaining walls, zero exterior wood waste. |
| **`temperate_gable`** | `temperate_woodland`, `grassland_steppe`, `tropical_savanna` | Default moderate-moisture inland zones; `tropical_savanna` blends wider thatch eaves + earthen compound walls; `grassland_steppe` includes felt-yurt/half-timber hybrids when `timber_forest` is low | Timber-framed wattle-and-daub or rammed-earth walls, `30–38°` gabled shingle/thatch/tile roofs, stone foundations (`3 px` plinth), framed casement shutters, hedged or low stone property walls (`sedentism_and_property`). |

### 2.2 Resource-Substituted Material Rules (No-Timber / No-Clay Safeguards)
Consistent with `simulator_config.json` anti-soft-lock rules:
- **If `timber_forest == 0` in `arid_flat` / `highland_stone`:** Roof beams disappear; flat mudbrick roofs convert to **corbelled mudbrick/stone beehive domes or barrel vaults**, and campfires emit pale scrub/dung smoke (`#C7BFA8`) instead of dense woodsmoke (`#8D939B`).
- **If `clay_beds == 0` in `highland_stone` / `coastal_archipelago`:** Kilns and fired brick walls swap to **dry-laid stone ashlar or coral-limestone blocks** (`#EFE4C8` / `#6B6E74`), and pottery racks swap to woven wool/reed baskets and carved stone bowls.

---

## 3. Combinatorial Visual Grammar (Tech × Resource × Society Readability)

Buildings and tiles compose dynamically from **Agriculture State × Extractive Tier × Waterway/Maritime Tier × Cultural Track × Society Props**.

### 3.1 Domesticated Animals × Plowing & Agrarian Counterparts

| Progression State | Triggering Nodes & Resources | Tile Surface & Field Geometry | Active Props & Agent/Animal Animation |
|---|---|---|---|
| **0. Wild Gatherable Flora** | Baseline (`wild_cereals`, `wild_wetland_tubers`, `wild_maize_squash`) | Untamed mottled biome floor with irregular golden grass tufts, broad tuber leaves, or wild teosinte clusters. | Era 1 foragers bend with digging sticks/baskets (`broad_spectrum_and_storage` adds reed drying racks). |
| **1. Hand-Hoed Irregular Plots** | `plant_domestication` (no plow / early Era 2) | Organic, non-orthogonal amoeba-shaped cleared patches (`#5B4B39` tilled earth) with mixed polyculture rows. | Work-crews chop with stone/wood hoes; clay/stone boundary markers (`sedentism_and_property`). |
| **2. Standalone Livestock Pens** | `animal_domestication` (plus `pastoral_transhumance`) | Trampled ochre mud pens fenced by woven wattle hurdles or dry-stone walls at village outskirts. | Biome-matched fauna: humped zebu/cattle (`draft_cattle_oxen`), sheep/goats or Andean llamas/alpacas (`herd_sheep_goat_camelid`). *Transhumance* adds mobile felt tents & seasonal herd trails across steppe/puna. |
| **3. Yoked Oxen & Ard Plows** | `animal_domestication` + `ox_drawn_plow` (`draft_cattle_oxen` present) + optional `canal_irrigation` | Fields snap to **long, straight parallel furrow strips** bordered by linear mud/brick irrigation canals (`#5A8B82`) when `canal_irrigation` is unlocked. | **Paired yoked oxen** pull timber **ard plows** leaving fresh dark soil stripes (`#3E3124`); counterweighted **shadoof** water-levers dip beside canal banks. |
| **4. Cast-Iron Moldboards & Seed Drills** | `cast_iron_and_blast_furnace` + `dujiangyan_chinese_agritech` | Precision hyper-dense furrow grids fed by **bamboo-gabion fish-mouth levees** splitting river channels; flood siltation cleared. | Iron-tipped curved moldboard plows turn deep soil ridges; **multi-tube iron seed drills** (3-spout hopper silhouette) sow neat green rows; **single-wheel wheelbarrows** haul grain sacks. |
| **Counterpart A: Chinampa Lake Beds** *(Ox-Free Wetland)* | `chinampa_raised_fields` (`shallow_lake_wetland` / `wild_maize_squash`, zero oxen) | **Rectangular emerald garden islands** (`#4A7C3A` / `#353028`) anchored at corners by slender green **willow trees**, interlaced by straight turquoise canal lanes. | Zero draft animals; farmers pole narrow **dugout canoes** laden with muck, maize, squash, and flowers between island plots. |
| **Counterpart B: Chakitaklla Foot-Plow Terraces** *(Ox-Free Highland)* | `andean_terracing_puquios` (`high_mountain_puna`, zero oxen) | Steep hillside contours carved into **stepped dry-stone *andenes* retaining walls** (`8–12 px` vertical risers) + **spiral *puquio* stone access funnels** watering arid valley floors. | Teams of 2–3 farmers work shoulder-to-shoulder plunging **vertical *chakitaklla* foot-plows** into dark highland tuber beds while llamas haul freeze-dried *chuño* sacks. |

### 3.2 Extractive & Industrial Footprint (+ Energy & Emissions Visual Tier)

Resource extraction scars the terrain directly at pinned `(u, v)` deposit anchors (`simulator_config.json`) while metallurgy/energy nodes drive vertical silhouette and atmospheric emissions:

| Industrial Tier | Triggering Nodes & Resources | Terrain Mod / Scar Layer | Kiln / Furnace Silhouette | VFX & Emissions Profile |
|---|---|---|---|---|
| **Tier 0: Surface Gathering** | `stone_tools_oldowan_acheulean` (`flint_chert`, `obsidian`) | Loose pale flint/black obsidian scree pebbles on river bars or talus slopes. | Open stone-ringed knapping circle + hearth stones (`controlled_fire`). | Tiny bright-orange flint **spark bursts** (`2 px`); thin white hearth wisp (`opacity: 0.35`, `height: 14 px`). |
| **Tier 1: Shallow Pits & Mound Kilns** | `pottery_ceramics`, `polished_stone_woodworking` (`clay_beds`, `timber_forest`) | Shallow `4 px`-deep terraced clay/flint scrapes (`#8C6F56`) + visible **cleared timber stump rings** (`timber_forest` depletion visual). | Earth-mound dome pottery kilns (`12 px` tall) with glowing arch vents + stacked jar shelves. | Steady cream-grey woodsmoke plume (`#A8ACB0`, `opacity: 0.45`, `height: 22 px`). |
| **Tier 2: Open-Cast Quarries, Charcoal Mounds & Foundries** | `shaft_and_opencast_mining`, `bronze_metallurgy`, `african_iron_metallurgy`, `iron_smelting`, `brickmaking_and_monuments` (`copper_ore`, `tin_ore`, `iron_ore`, `limestone_pozzolana`) | **Terraced open-cast strip mines** (`3` concentric `6 px` rock steps exposing rust `#99482F` / malachite `#3B8E7A` / white `#D0C3AE` veins) + timber-headframe shaft adits + **hydraulic *ruina montium* sluice scars**. | • **Charcoal Mounds:** Smoking clay-sealed wood cones at forest edges.<br>• **Bronze Foundry:** Mudbrick cupola + oxhide ingot stacks.<br>• **Shaft Furnace:** Tall tapered clay cylinder (`20 px`) with twin **pot-bellows** (`african_iron_metallurgy` / `iron_smelting`). | Dense charcoal haze (`#75787E`, `opacity: 0.60`, `height: 32 px`) + rhythmic orange tuyere sparks (`#FF8C2A`). |
| **Tier 3: Bloomeries, Blast Furnaces & Crucible Mills** | `bloomery_wrought_iron`, `cast_iron_and_blast_furnace`, `wootz_crucible_steel`, `glassblowing`, `watermills_mechanical_engineering` | Deep terraced quarry shafts with timber crane hoists, black **vitreous slag heaps**, and charcoal wagon ruts. | • **Bloomery:** Open-fronted forge + glowing anvil & quench trough.<br>• **Blast Furnace:** **Tall flared brick/stone chimney stack (`32 px`)** + waterwheel bellows + rows of liquid-iron plowshare molds.<br>• **Wootz / Glass:** Wind-aligned crucible pit domes vs. domed beehive glassblowing furnace & cullet bins. | Thick dark grey-brown soot plume (`#4E5056`, `opacity: 0.72`, `height: 44 px`), bright molten `#FFD257` pour glow pulsing at tap-hole. |

#### Forward-Compatible Energy & Emissions Visual Hook (Post-Antiquity Extensions)
To ensure seamless extensibility beyond Era 5 without redesigning the sprite stack, every industrial tile reserves a normalized `emission_tier` (`0..6`) and `stack_height_px` slot (`ind_industrial_smokestack_slot`):

| Future Tier | Energy Source | Silhouette Plug-In (`Structure Base`) | Terrain / Prop Plug-In | Atmospheric & VFX Plug-In (`Layer 6`) |
|---|---|---|---|---|
| **Tier 4 (Coal / Steam)** | Coal & Early Steam | Twin/quad tapered brick **boiler smokestacks (`44–56 px`)** + sawtooth factory roofs + iron water towers. | Black coal-spoil heaps + iron rail spurs & pithead winding wheels. | Heavy opaque black-charcoal soot ribbon (`#2B2D33`, `opacity: 0.85`, drifting downwind `60 px`), local foliage desaturation (`-12% S`). |
| **Tier 5 (Oil / Petrochemical)** | Petroleum & Gas | Steel lattice **derricks (`48 px`)**, silver cylindrical tank farms, cracking towers. | Asphalt pads, pipeline manifolds. | Orange **gas-flare flame tip** + thin amber-grey thermal shimmer haze. |
| **Tier 6 (Clean / Renewables)** | Hydro, Wind, Solar, Grid | Sleek concrete arch **hydro-dams**, tall white **3-blade turbines**, deep-blue **angled PV arrays**. | High-voltage pylon lines, restored green buffer belts. | **Zero soot (`opacity: 0.0`)**; white clean steam condensers only; restores `+10%` ambient sky clarity & foliage saturation. |

### 3.3 Waterway × Maritime Tech Sizing Matrix

Watercraft and port structures scale multiplicatively across **Waterway Tier** (`navigable_waterway` width/flow vs. `coastal_monsoon_sea`) and **Maritime Tech Tier**:

| Maritime Tech Tier | `stream` *(Shallow Creek / Canal, `8–12 px` wide)* | `navigable_river` *(Major Alluvial River, `20–30 px` wide)* | `coastal_monsoon_sea` *(Open Reef / Monsoon Sea, `> 40 px`)* | Port & Harbor Infrastructure |
|---|---|---|---|---|
| **1. Pre-Sail** (`broad_spectrum_and_storage`, `polished_stone_woodworking`) | **Reed Raft / Bark Skiff:** `8 × 3 px` hull; 1 poled/paddled agent; zero wake (`1 px` ripple). | **Dugout Canoe:** `12 × 4 px` dark hollowed log; 2 paddlers; subtle V-ripple. | **Outrigger Dugout** *(coastal hugging only)*: `14 × 5 px` with bamboo outrigger float. | **Mudbank Landing -> Marsh Plank Jetty:** Weathered wooden posts (`Sweet Track` walkway) + reed fish-weirs. |
| **2. River Sail** (`sail_and_river_shipping`) | **Pole-Towed Canal Flatboat:** `11 × 4 px` low-draft timber hull (no mast, passes under footbridges). | **Square-Sailed River Barge:** `20 × 7 px` wide-beam plank/papyrus hull, 1 tall mast + ochre/cream square sail (`14 px` tall), cargo jars visible on deck. | **Coastal Square-Rigged Galley:** `24 × 8 px` high-prow hull, single broad square sail + 4–6 animated oar strokes along flanks. | **Tidal Brick Dockyard** *(Lothal-inspired)*: Baked-brick basin with flood-lock sluice gate, stone mooring bollards, timber derrick crane. |
| **3. Axial Maritime** (`alphabetic_writing` + `standardized_coinage` + `iron_smelting`) | **Stone-Quayed Cargo Lighter:** `12 × 5 px` beamed skiff carrying coin/metal crates. | **Twin-Banked River Freighter:** `24 × 8 px` decked barge with steering oarhouse & stern awning. | **Bireme / Early Monsoon Merchantman:** `30 × 10 px` flared bow/stern, painted eye-oculus on prow, striped sail, distinct white bow-wave (`3 px`). | **Quayside Counting-House & Warehouses:** Colonnaded customs portico + amphora/ingot stacks + stone sea-wall. |
| **4. Deep-Hull Monsoon** (`intercontinental_trade_networks` + `lodestone_magnetic_compass` + `roman_concrete_aqueducts`) | **Canal Lock-Barge:** `14 × 5 px` standardized grain/brick scow. | **Heavy Imperial Grain Barge:** `28 × 9 px` deep-draft twin-rudder barge towed or rigged with lugsail. | **Oceanic Monsoon Ship** *(Dhow / Junk / Roman Round-Ship)*: `38 × 13 px` deep-bellied hull, **2 masts** (lateen triangles, battened bamboo lugsails, or square + artemon foresail), bright cultural pennant, crisp `5 px` foaming wake. | **Concrete Harbor Mole & Lighthouse:** Pozzolana concrete breakwater pier, multi-tier grain *horrea*, customs basilica, and a **3-tier Pharos/Adulis stone lighthouse** with glowing Tier-3 beacon flame (`#FFB830`). |

### 3.4 Divergent Cultural Track Visual Identities

Cultural Track is determined by a society's dominant `branch_group` unlocks (and regional origin), governing **Material Palette, Structural Silhouette, and Tier-3 Accent Color**. Climate morphology (`§2`) shapes the *roof angle, stilts, or stone batter*, while Cultural Track shapes the *ornament, masonry bond, and color identity*:

| Cultural Track | Primary & Secondary Materials | Architectural Silhouette & Roof Ornament | Tier-3 Accent Palette | Signature Landmarks |
|---|---|---|---|---|
| **East Asia** (`east_asia_timber_hangtu`) | *Hangtu* rammed earth (`#B89F78`), dark grey-fired clay tiles (`#595E66`), red-lacquered timber columns (`#8E2D24`) | Sweeping **upturned roof eaves**, exposed bracketed *dougong* beam-ends, raised *hangtu* courtyard platforms, curved moon-gates | Lacquer Vermilion (`#C83728`) & Celadon Jade (`#59A68A`) | Piece-mold bronze hall, towering brick-stone blast furnace, Dujiangyan bamboo-gabion levee, Taixue stone-classics quad |
| **South Asia** (`south_asia_fired_brick`) | Kiln-fired red/terracotta brick (`#A9523B`), cream/buff sandstone (`#D8BE94`), dark carved teak | Horseshoe **chaitya barrel-arch** gables, stepped *shikhara* / dome *stupa* silhouettes, pillared open *mandapa* pavilions, sunken water tanks | Saffron Ochre (`#E59424`) & Indigo Lapis (`#2B4D8C`) | Mohenjo-daro Great Bath & covered brick street sewers, Ashokan lion-capital pillar, Nalanda multi-story monastic quad |
| **Near East / Persia** (`near_east_mudbrick`) | Sun-dried & kiln-baked mudbrick (`#C7A579`), pale limestone (`#DED4C1`), glazed brick friezes | Stepped **ziggurat terraces**, monumental recessed **iwan** arches, bulbous **chahar taq** fire domes, tall **badgir** windcatchers | Cobalt-Turquoise Glaze (`#1E8C99`) & Ochre Gold (`#D9A738`) | Stepped temple ziggurat, linear qanat crater chains, *pairidaeza* four-part garden, columned Apadana audience hall |
| **Sub-Saharan / Nubian-Aksumite Africa** (`african_laterite_stone`) | Rust-red laterite terracotta (`#9F4D30`), pale coral-stone (`#EAE0C8`), dark granite (`#5E5A58`) | Cylindrical clay shaft furnaces, **steep-angle (`60–70°`) Meroitic pyramids**, layered timber-and-stone *monkey-head* Aksumite wall ties, monolithic carved stelae | Terracotta Crimson (`#B83B28`) & Ivory Gold (`#E6C465`) | Twin-bellows Nok/Meroë iron shaft furnace, steep Meroitic pyramid field, monolithic Aksumite stele, Adulis coral-stone wharf |
| **Mediterranean** (`mediterranean_ashlar`) | Warm travertine/limestone (`#E2D7C0`), grey pozzolana concrete (`#A29F96`), terracotta pantiles (`#B85D3B`) | Low-pitched (`18–24°`) **triangular pediments**, fluted Doric/Corinthian colonnades, **semicircular concrete arches**, open central *atrium/peristyle* | Tyrian Purple (`#7D295B`) / Pompeian Red (`#B5382B`) & Aegean Blue (`#2868A6`) | Coastal pillared *stoa*, multi-tiered arch aqueduct, Colonnaded Forum, Alexandria lighthouse & library colonnade |
| **Andes** (`andean_dry_stone`) | Interlocking polygonal grey/tan granite ashlar (`#73757A` / `#9E9586`), ichu-grass thatch (`#B39E63`) | Battered inward-sloping walls, **trapezoidal doorways & niches**, sunken circular plazas, contoured dry-stone *andenes* | Cochineal Carmine (`#B82B3B`) & Alpaca Cream/Indigo (`#EAE5D5` / `#2F4C7A`) | Sunken plaza with dyed *quipu* racks, stepped dry-stone *andenes*, spiral *puquio* stone well-funnels, camelid corrals |
| **Mesoamerica** (`mesoamerican_stucco`) | White/cream lime stucco (`#EDE7D9`), dark red volcanic tezontle (`#7D3D35`), obsidian/jade inlays | Crisp **talud-tablero** (sloped apron + framed vertical panel) pyramid platforms, soaring perforated **roof combs**, flat-roofed courtyard apartment grids | Maya Blue (`#2E8BA6`) & Jade Green (`#339966`) | Willow-anchored *chinampa* grid, Teotihuacan stucco apartment compounds, I-shaped stone ballcourt, Long Count stelae |

> **Syncretic Cultural Exchange Rule:** When a society unlocks a foreign `branch_group` node via `neighbor_diffusion` ("Cultural Exchange"), that specific landmark renders with its **origin cultural silhouette** perched on the host society's **local climate base/foundation**.

### 3.5 Visualizing Intangible Society Nodes (Plazas, Props & Agent Loops)

Every societal institution manifests as a distinct **spatial prop cluster** in civic plazas/highways plus a **readable 2–4 second agent behavioral loop**:

| Era | Society Node ID | Isometric Spatial Prop Signature | Observable Agent / Crowd Loop |
|---|---|---|---|
| **1** | `band_reciprocity` | Woven central sharing mat beside the stone-ringed hearth (`controlled_fire`). | Returning hunters drop meat haunches on the central mat; 3–4 band members collect equal portions. |
| **1** | `cave_art_and_ritual` | Torchlit rock overhang with ochre handprints + red-ochre dusted burial mound. | Elder plays a pale bone flute while 2 agents grind ochre by torchlight. |
| **2** | `village_councils` | Central communal longhouse opening onto a circular stone-benched plaza. | 4–5 elder sprites sit in a semi-circle gesturing toward 2 disputing farmers. |
| **2** | `lunar_calendars_and_tokens` | Standing horizon-alignment stone on ridge + wooden table with geometric clay tokens/bullae. | Token-keeper sorts clay cones beside granary sacks; sky-watcher sights over the stone marker. |
| **3** | `cuneiform_and_hieroglyphs` / `oracle_bone_script` / `andean_quipu_and_ayllu` | **Cuneiform/Hieroglyph:** Tablet drying racks & papyrus pigeonholes.<br>**Oracle Bone:** Bronze tripod & scorched tortoise plastrons.<br>**Quipu:** Sunken plaza racks draped with multi-colored knotted cords. | Scribes press styluses into wet clay; diviners poke glowing plastron pits; *quipucamayoc* knot-keepers run fingers down hanging cords while *ayllu* porters share baskets. |
| **3** | `codified_law` | Tall **carved black-basalt law stele** (`16 px`) in front of a pillared magistrate porch. | Magistrate points to the stele as two litigants bow and exchange a sealed clay tablet. |
| **3** | `taxation_and_granaries` | Row of domed mudbrick silos / ventilated brick granaries + **giant tripod balance scale**. | Grain porters empty baskets onto the scale pan while a steward tallies onto a board. |
| **4** | `alphabetic_writing` | Open-air portside **inscribed reading wall** + merchant desk stalls (no locked temple cloister). | Sailors, artisans, and merchants read posted notices together and sign short bills. |
| **4** | `standardized_coinage` | Guarded stone **mint courtyard** (hammer/die anvil or cast coin-tree molds) + shaded bazaar stalls. | Moneychangers weigh gleaming gold/silver/bronze coin stacks on small hand-balances. |
| **4** | `chinese_axial_philosophy` / `indian_axial_philosophy` / `zoroastrian_ethics` / `greek_presocratic_philosophy` | **Chinese:** Bamboo pavilion + bamboo-slip racks. **Indian:** Banyan tree + brick *vihara* debate ring. **Zoroastrian:** *Chahar taq* fire altar in *pairidaeza* garden. **Greek:** Coastal *stoa* + sand-pit boards. | Scholars unroll slips; monks debate in rings; priests tend pure water channels & sacred flame; citizens trace circles in sand. |
| **5** | `imperial_civil_service_china` | **Taixue Academy** walled courtyard + stone-classics tablet row + *yamen* magistrate gate. | Rows of scholars sit at individual wooden desks holding brush/paper exams; mounted couriers depart through red gates. |
| **5** | `roman_law_republic_democracy` | Open-air **Forum / Pnyx terrace** displaying gleaming **bronze Twelve Tables** + terracotta voting urns. | Citizens in bordered togas queue to drop ballot disks into urns while advocates gesture at the bronze tablets. |
| **5** | `mauryan_statecraft_ashoka_dhamma` | Polished **sandstone Ashokan lion-capital pillars** lining shaded highways + roadside clinic rest-houses. | Travelers drink from shaded water jars while *dhamma* officials read pillar edicts to crowds. |
| **5** | `persian_satrapy_governance` | Tall fluted-column **Apadana audience hall** + stone stair reliefs + royal relay stable. | Envoys in diverse regional attire walk side-by-side bearing provincial tribute gifts. |
| **5** | `libraries_academies_higher_learning` / `classical_geometry_and_astronomy` / `empirical_medicine_and_surgery` | **Alexandrian colonnaded library** or **Nalanda brick quad** + bronze armillary sphere + herb garden & surgical clinic bays. | Scholars carry scrolls between lecture porticoes and meridian sundials while physicians tend warded patients. |
| **5** | `urban_sanitation_welfare_granaries` | Vaulted **stone sewer outfalls**, steaming public **thermae / Great Bath** pools, and walled **Ever-Normal Granary** compounds. | Sweepers lift drain slabs; citizens bathe; clerks distribute steady grain rations without bread-riot sparks. |

---

## 4. Layered Sprite Composition Pipeline & 5-Era LOD Continuity

### 4.1 Deterministic 7-Layer Render Stack

```mermaid
flowchart LR
    L0["Layer 0: Biome Base Tile (11 Biomes + Season Tint)"] --> L1["Layer 1: Terrain Modifiers (Canals, Strip Mines, Andenes, Chinampas, Roads)"]
    L1 --> L2["Layer 2: Structure Base x Cultural Track (7 Palettes)"]
    L2 --> L3["Layer 3: Climate Roof Overlay (snow_pitched | arid_flat | wet_stilt | highland_stone | temperate_gable)"]
    L3 --> L4["Layer 4: Tech & Society Props (Ox Plows, Bellows, Basalt Stelae, Quipu Racks)"]
    L4 --> L5["Layer 5: Dynamic Actors & Watercraft (Waterway x Tech Boats, Caravans, Sledges)"]
    L5 --> L6["Layer 6: VFX, Smoke & Crisis Overlays (Furnace Soot, Miasma, 4-Tick Threat Arcs)"]
```

**Painter's Sort & Socket Anchor Rules:**
- **Depth Key:** `sortKey = (tx + ty) * 1024 + layerIndex * 64 + subTileYOffset`.
- **Socket Anchoring:** Every `Structure Base` sprite exports three deterministic pixel sockets: `roofAnchor(x, y)` (aligns Layer 3 roof overhang over walls), `emissionAnchor(x, y)` (pins Layer 6 chimney/furnace smoke & glow), and `plazaAnchor(x, y)` (places Layer 4 society steles/scales on the front apron).

### 4.2 Simulation Snapshot Bitmask Mapping
The main-thread renderer translates compact per-tile simulation fields from the Web Worker into layers with zero gameplay coupling:
- `biomeId` + `seasonPhase` + `winterTempFlag` -> **Layer 0** + **Layer 3** (`climateMorphology` override).
- `terrainModFlags` (`canal | paved_road | qanat_line | chinampa | andenes | quarry_tier_0..3`) -> **Layer 1**.
- `culturalTrackId` + `buildingArchetypeId` -> **Layer 2** & **Layer 3**.
- `agriState` + `extractionTier` + `societyPropMask` -> **Layer 4** & **Layer 5**.
- `crisisPulseFlags` (`famine | epidemic | admin_overload | 4_tick_military_threat`) + `emissionTier` -> **Layer 6**.

### 4.3 5-Era "Powers of Ten" LOD Continuity
Pinned `(u, v)` coordinates (`society_simulator_design.md`) guarantee that river bends, ore veins, and monumental landmarks stay anchored in the same spatial location as the camera zooms out across all 5 Eras:

| Era | Map Grid & Scale | Visual Abstraction Unit | Settlement & Landmark Continuity Rule | Telemetry & World Visibility (`player_observability_by_era`) |
|---|---|---|---|---|
| **1. Paleolithic** | `24 × 24` local clearing<br>`1 tile = 5 m` | `1 actor = 1 named human` (visible skin, parka, flint/bow tool in hand). | Brushwood lean-tos, flint-knapping circle, central hearth, hide frames. Camp relocates cleanly on `BAND_MIGRATED`. | Fog radius: `3` macro tiles. Distant bands appear as rising **campfire smoke plumes** + scout tracks. |
| **2. Neolithic** | `32 × 32` valley sector<br>`1 tile = 15 m` | `1 actor ≈ 5–10 people` (household work-crews, small sheep/ox groups). | Individual houses cluster into compounds; wells, kilns, longhouses, and hilltop megaliths become permanent pinned anchors. | Fog radius: `6` macro tiles. Neighbors appear as **barter bearers** arriving at gatehouses and ridge solstice markers. |
| **3. Bronze Age** | `40 × 40` river-basin grid<br>`1 tile = 60 m` | `1 actor ≈ 25–50 people` (ambient street crowds, ox-carts, river barges). | Houses merge into cultural city blocks inside crenellated city walls; ziggurat/pyramid/*hangtu* centerpiece rises `2.5×` surrounding roof height. | Fog radius: `14` macro tiles. **Caravan splines** and **foreign envoy sprites** trace active trade routes. |
| **4. Iron & Axial Age** | `48 × 48` regional map<br>`1 tile = 1 km` | `1 tile = entire town/fort/mine`; animated trade caravans & ships glide along splines. | Capital renders as a **composite citadel cluster** (wall ring + central wonder + blast-furnace/mint silhouettes); strip mines read as terraced scars. | Fog radius: `26` macro tiles. Colored **kingdom border ribbons**, **4-tick pulsing red military threat arcs**, and `need` crisis beacons overlay terrain. |
| **5. Classical Antiquity** | `64 × 48` continental map<br>`1 tile = 10 km` *(+ District Drill-Down)* | `1 tile = metropolitan region`; macro imperial fleets, Silk Road camel trains, wonder emblems. | Capitals display an **iconic 3-element macro cluster** (Cultural Wonder + Hydraulic/Industrial Signature + Library/Academy dome). **District Drill-Down** zooms into Era 3 (`60 m`) using pinned `(u, v)` seeds. | Full `64 × 48` **Global Civilizations Atlas**. Monsoon & Silk Road trade ribbons, embassies, and comparative cultural track badges across all societies. |

### 4.4 Crisis, Need & Cultural Exchange Overlay Grammar (`Layer 6`)
- **Urgent `need` Trigger (`trigger_type: "need"`):** Renders a crisp floating diamond beacon over the afflicted district:
  - *Sanitation Crisis (`health_sanitation < 0.45`):* Sickly green-ochre miasma & flies (`#8FD14F`) rising from wells/alleys.
  - *Drought / Famine (`food_surplus < 0`):* Parched cracked earth & withered brown stalks (`#C78D44`).
  - *Admin Overload (`admin_load > 0.85`):* Overflowing amber scroll/grain-spillage pulse (`#F5A623`).
  - *Cohesion / Unrest (`social_cohesion < 0.40`):* Crimson protest banners (`#D9383A`) above council plazas.
- **4-Tick Telegraphed Military Threat:** Escalating amber -> orange -> red dashed arc sweeping from aggressor to threatened frontier tile.
- **Neighbor Diffusion ("Cultural Exchange") Aura:** Luminous gold-indigo particles drifting along trade routes to academies when foreign tech exposure is active.
