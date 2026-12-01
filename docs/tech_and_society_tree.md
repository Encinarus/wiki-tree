# WikiTree: Global Tech & Society Progression Design (Paleolithic to Classical Antiquity)

**Scope:** Paleolithic (`~3.3M BCE`) through Classical Antiquity (`~500 CE`)  
**Anchor Reference:** [Timeline of historic inventions](https://en.wikipedia.org/wiki/Timeline_of_historic_inventions)  
**Machine-Readable Dataset:** [tech_society_tree.json](file:///Users/alek/projects/wiki_tree/data/tech_society_tree.json)

---

## 1. Overview & Era Scope Progression

WikiTree is an isometric educational civilization game where societal progress is driven by **player learning**. Rather than unlocking technologies via passive research timers, the civilization advances when the player reads curated English Wikipedia articles and completes a short conceptual quiz.

As the civilization progresses through **5 eras**, the game smoothly zooms out across spatial scales ("Powers of Ten" LOD transitions) so the player experiences the expanding scope of human organization—from following ~25 named individuals around a Paleolithic hearth to governing millions across continental trade corridors and knowledge centers.

| Era | Name & Timespan | Population Range | Isometric Map Scale & Camera Abstraction | Active Citizen / Agent Roles Unlocked | Settlement Visual Evolution | Advancement Criteria |
|---|---|---|---|---|---|---|
| **1** | **Paleolithic**<br>*(Nomadic Foraging Band)*<br>`~3.3M – 10,000 BCE` | **15 – 45** | **1 tile = 5 m × 5 m** (`24×24` local clearing). Tight close-up: every human is individually named, animated, and trackable. | Flintknapper, Butcher, Fire-Keeper, Cook, Storyteller, Scout, Forager-Gatherer, Meat-Distributor, Bowyer-Fletcher, Ranged Hunter, Hide-Tanner, Seamster, Artisan-Painter, Ritual Elder / Musician, Seed-Gatherer, Fisher / Trapper | Brushwood lean-tos, flint-knapping circle, central stone-ringed hearth, hide-tanning frames, cave murals, reed fish-weirs, and capped storage pits. Band relocates if local forage depletes. | Unlock `controlled_fire`, `composite_projectiles`, and `broad_spectrum_and_storage`; sustain `population >= 35` and `food_surplus >= +0.15` for 3 ticks. |
| **2** | **Mesolithic & Neolithic**<br>*(Sedentary Farming Village)*<br>`~10,000 – 3,300 BCE` | **50 – 450** | **1 tile = 15 m × 15 m** (`32×32` valley sector). Medium village isometric view: households/work-crews represent ~5–10 people each. | *Retains Era 1 +* Carpenter, Woodcutter, Farmer, Seed-Selector, Herder, Dairy-Maker, Plot-Holder, Boundary-Keeper, Potter, Kiln-Tender, Mason / Brickmaker, Granary-Warden, Spinner, Weaver / Sericulturist, Nomadic Herder, Caravan Guide, Well-Digger, Sanitation Keeper, Council Elder, Arbiter, Barter Trader, Pack-Bearer, Stone-Hauler, Ritual Specialist, Token-Keeper, Sky-Watcher, Chief / Lineage Head, Master Craftsperson | Rectangular mudbrick or timber stilt houses, checkered/terraced crop plots (wheat, rice, taro, maize, sorghum), livestock pens, clay kilns, warp-weighted looms, lined wells, edge refuse middens, council longhouse, hilltop megaliths, and chief's compound. | Satisfy all 6 Neolithic capabilities (`sedentary_agriculture_capable`, `food_preservation_capable`, `craft_and_textile_capable`, `urban_water_capable`, `civic_governance_capable`, `recordkeeping_capable`); reach `population >= 300`, `food_surplus >= +0.25`, `health_sanitation >= 0.45`. |
| **3** | **Chalcolithic & Bronze Age**<br>*(Walled City-State & River Valley)*<br>`~3,300 – 1,200 BCE` | **500 – 15,000** | **1 tile = 60 m × 60 m** (`40×40` river-basin grid). District-scale view: `1 visual actor ≈ 25–50 people`; buildings render as functional blocks and districts. | *Retains Era 2 +* Bronzesmith, Ore Prospector, Bloomery Smelter, Iron Smith, Canal Engineer, Sluice Warden, Plowman, Yoke-Maker, Shaft Miner, Quarryman, Wheelwright, Charioteer, River Pilot, Maritime Merchant, Master Mason, Sanitation Inspector, Civic Surveyor, Scribe, Archivist, Royal Diviner, Court Chronicler, Quipucamayoc, Ayllu Labor Coordinator, Royal Magistrate, Contract Witness, Tax Assessor, Granary Steward, Temple Priest, Astronomer-Calendar Keeper | City walls and gates, terraced open-cast quarries & mine shafts, bronze foundries or Meroitic/Nok iron shaft furnaces, irrigation canals, ox-carts & chariots, tidal brick docks, stepped ziggurats/pyramids/hangtu platforms, covered brick street sewers, scribal halls, basalt law steles, and domed/raised state granaries. | Satisfy `early_metallurgy_capable`, `recordkeeping_capable`, `civic_governance_capable`, `sedentary_agriculture_capable` + >= 1 Era 3 script/quipu (`>= 5` Era 3 nodes); reach `population >= 8,000`, `trade_volume >= 0.45`, `literacy >= 0.08`. |
| **4** | **Iron Age & Axial Age**<br>*(Kingdom & Regional Network)*<br>`~1,200 – 500 BCE` | **20,000 – 250,000** | **1 tile = 1 km × 1 km** (`48×48` regional map). Multi-settlement kingdom view: capital + satellite towns, mines, qanat lines, border forts, and road/river trade splines. | *Retains Era 3 +* Iron Smelter, Charcoal Burner, Master Bladesmith, Furnace Master, Iron Caster, Siege Engineer, Garrison Sapper, Muqanni (Subterranean Surveyor), Water-Share Arbiter, Merchant Bookkeeper, Public Letter-Writer, Royal Mintmaster, Moneychanger, Professional Spearman, Quartermaster, Scholar-Official, Philosopher-Tutor, Monastic Scholar, Meditation Teacher, Magi Fire-Priest, Imperial Moral Arbiter, Natural Philosopher, Geometrician | Iron shaft/blast furnaces, open smithies, crenellated double walls, linear qanat crater chains, portside counting houses, guarded state mints, royal arsenals & cavalry stables, bamboo-grove academies, vihara monasteries, fire sanctuaries, and coastal stoas. | Satisfy `axial_ethics_capable`, `recordkeeping_capable`, `iron_steel_capable` OR `early_metallurgy_capable` + coinage/script/numeral milestone; reach `population >= 150,000`, `literacy >= 0.15`, `scholar_leisure >= 0.25`. |
| **5** | **Classical Antiquity**<br>*(Empire & Cosmopolitan Civilization)*<br>`~500 BCE – 500 CE` | **300,000 – 2,000,000+** | **1 tile = 10 km × 10 km** (`64×48` continental/sea-basin map). Macro imperial view with toggleable **District Drill-Down** into capitals, ports, and academies. | *Retains Era 4 +* Aquarius, Concrete Mason, Hydraulic Weir Warden, Row-Planter Agronomist, Terrace Engineer, Puquio Cleaner, Chinampa Agronomist, Canal Canoe Transporter, Imperial Courier, Road Surveyor, Waystation Master, Master Mechanician, Royal Astronomer-Engineer, Papermaker, Archival Scribe, Geomancer-Surveyor, Crucible Steelmaster, Glassblower, Geometer-Cartographer, Empirical Physician / Vaidya, Satrap, King's Eye Inspector, Aramaic Chancery Scribe, Jurist / Praetor, Tribune of the Plebs, Citizen Juror, Dhamma Mahamatra, Arthashastra Revenue Intendant, Scholar-Official (Shi), Commandery Recommender, Censorate Auditor, Head Librarian / Acharya, Translating Polymath, Caravanserai Master, Monsoon Sea Captain, Moneychanger-Banker, Adulis Port Factor, Geʽez Chronicler, Daykeeper Astronomer-Priest, Obsidian Guild Artisan, Aedile / Sewer Inspector, Grain Fleet Prefect, Ever-Normal Granary Factor | Multi-tiered arch aqueducts, Dujiangyan fish-mouth levees, Andean andenes & spiral puquios, Mesoamerican chinampas, paved/rammed-earth highways with relay stations, watermills, paper-drying walls, Wootz crucible & glassblowing shops, Taixue/Nalanda/Alexandria libraries, Silk Road caravanserais, Aksumite stelae, and Teotihuacan apartment grids. | **Capstone Era:** satisfy `imperial_statecraft_capable`, `urban_water_capable`, `sedentary_agriculture_capable` + Libraries/Academies + Science/Medicine/Zero; sustain `population >= 1,000,000`, `literacy >= 0.30`, `scholar_leisure >= 0.50`, `health_sanitation >= 0.70`, `social_cohesion >= 0.65` for 5 ticks. |

---

## 2. Core Simulation Mechanics: Readiness vs. Need Feedback Loops

Every node in the tree has a `trigger_type`:
- **`readiness` (47 nodes / 66.2%):** Unlocked organically when the civilization achieves prerequisite tools, surpluses, literacy, or scholar leisure.
- **`need` (24 nodes / 33.8%):** Surfaced urgently with simulation pressure alerts (and bonus resilience/efficiency rewards when solved) because an upstream `readiness` breakthrough broke ecological, sanitary, administrative, or social equilibrium.

### Core Simulation State Metrics

| Metric ID | Range | Primary Drivers | Need-Node Triggers |
|---|---|---|---|
| `population` | `15 – 2,000,000+` | Grows when `food_surplus > 0` and `health_sanitation > 0.35`. | Era transitions, shelter needs (`permanent_housing_granaries`), megacity doles (`urban_sanitation_welfare_granaries`). |
| `density` | `[0.0, 1.0]` | `population / (habitable_area * housing_capacity)`. | `> 0.50` triggers `wells_and_sanitation`; `> 0.70` triggers `urban_grid_and_drainage` or `chinampa_raised_fields`. |
| `food_surplus` | `[-1.0, +1.0]` | `(food_produced - demand) / demand`. | `< 0` triggers storage/pastoral needs; `> +0.20` frees craft specialists; `> +0.35` feeds `scholar_leisure`. |
| `health_sanitation` | `[0.0, 1.0]` | Clean water + waste mitigation minus `density * disease_pressure`. | `< 0.45` highlights `wells_and_sanitation`, `urban_grid_and_drainage`, `qanat_underground_aqueducts`, or `urban_sanitation_welfare_granaries`. |
| `social_cohesion` | `[0.0, 1.0]` | Trust, shared ritual/ethics, legal fairness, inequality balance. | `< 0.45` triggers `village_councils`, `codified_law`, `roman_law_republic_democracy`, or `persian_satrapy_governance`. |
| `admin_load` | `[0.0, 1.5]` | `(transactions + taxes + grain_logistics) / record_legal_capacity`. | `> 0.70` triggers `lunar_calendars_and_tokens`; `> 0.80` triggers `standardized_coinage`, `papermaking_writing_media`, `imperial_roads_postal_relay`, `imperial_civil_service_china`. |
| `literacy` | `[0.0, 1.0]` | Active scripts × schooling infrastructure × writing media factor. | `>= 0.08` enables Bronze bureaucracy; `>= 0.20` unlocks Axial thought, Formal Sciences, and Higher Learning. |
| `scholar_leisure` | `[0.0, 1.0]` | Non-subsistence inquiry capacity: surplus + trade wealth minus crisis drag. | `> 0.30` enables Philosophy & Math (`positional_decimal_zero`); `>= 0.50` unlocks `libraries_academies_higher_learning`. |
| `trade_volume` | `[0.0, 1.0]` | Transport speed × craft specialization × monetary velocity. | `> 0.45` accelerates `alphabetic_writing` and `standardized_coinage`. |
| `resource_pressure` | `[0.0, 1.0]` | Depletion of game, firewood, tin/copper, grazing land, or water. | `> 0.45` triggers `broad_spectrum_and_storage`, `pastoral_transhumance`; `> 0.55–0.65` triggers `iron_smelting`, `african_iron_metallurgy`, `qanat_underground_aqueducts`, `dujiangyan_chinese_agritech`, `andean_terracing_puquios`. |

### Feedback Loops Connecting Tech and Society

```mermaid
flowchart LR
    A["Plant & Animal Domestication (Readiness)"] -->|"Food Surplus & Sedentism"| B["Population Boom & High Density"]
    B -->|"Waste & Water Contamination"| C["Sanitation Crisis (health_sanitation < 0.45)"]
    C -->|"Triggers Need"| D["Wells & Sanitation Pits / Urban Drainage / Aqueducts"]
    D -->|"Restores Health & Density Cap"| B

    A -->|"Surplus Frees Specialists"| E["Craft Specialization & Trade"]
    E -->|"Transactions Outgrow Memory"| F["Admin Overload (admin_load > 0.80)"]
    F -->|"Triggers Need"| G["Tokens, Writing Systems, Coinage & Codified Law"]
    G -->|"Lowers Admin Load & Builds Trust"| E

    H["Bronze Metallurgy (Readiness)"] -->|"Tin/Copper Scarcity"| I["Resource Bottleneck (resource_pressure > 0.65)"]
    I -->|"Triggers Need"| J["Iron Smelting / Direct African Iron"]
    J -->|"Cheap Tools Expand Farms & Territory"| K["Wide-Area Kingdoms & Distance Lag"]
    K -->|"Triggers Need"| L["Imperial Roads, Postal Relays & Civil Service"]

    G -->|"Rising Literacy"| M["High Surplus + Low Crisis = Scholar Leisure"]
    M -->|"Curiosity Readiness"| N["Axial Philosophy, Math & Empirical Medicine"]
    N -->|"Studying for Its Own Sake"| O["Libraries, Universities & Formal Sciences"]
    O -->|"Improves Health, Math & Engineering"| M
```

---

## 3. Tech & Society Dependency & Divergent Branch Overview

Rather than forcing a single Eurocentric trunk, WikiTree organizes major historical forks into **7 Divergent Branch Groups** (`branch_groups`), allowing players to pursue non-Western ecological, technological, and political paths—or synthesize multiple traditions via Cultural Exchange.

```mermaid
flowchart TD
    subgraph E1["Era 1: Paleolithic"]
        st["stone_tools_oldowan_acheulean"] --> cf["controlled_fire"]
        cf --> cp["composite_projectiles"]
        st --> cp
        cp --> bn["bone_needles_clothing (Need)"]
        lk["language_and_kinship"] --> br["band_reciprocity"]
        lk --> ca["cave_art_and_ritual"]
        cf --> ca
        br --> bs["broad_spectrum_and_storage (Need)"]
        cp --> bs
    end

    subgraph E2["Era 2: Mesolithic & Neolithic"]
        cp --> pw["polished_stone_woodworking"]
        bs --> pd["plant_domestication"]
        pw --> pd
        bs --> ad["animal_domestication"]
        pd --> sp["sedentism_and_property"]
        cf --> pc["pottery_ceramics (Need)"]
        bs --> pc
        sp --> ph["permanent_housing_granaries (Need)"]
        pw --> ph
        ph --> ws["wells_and_sanitation (Need)"]
        sp --> vc["village_councils (Need)"]
        pd --> ws2["weaving_and_sericulture"]
        ad --> ws2
        ad --> pt["pastoral_transhumance (Need)"]
        sp --> ldb["long_distance_barter"]
        pc --> lct["lunar_calendars_and_tokens (Need)"]
        ph --> lct
        vc --> ch["chiefdoms_and_specialization"]
        ldb --> ch
        lct --> ch
    end

    subgraph E3["Era 3: Divergent Metallurgy & Writing"]
        pc --> bmet["bronze_metallurgy (Branch: early_metallurgy)"]
        ldb --> bmet
        pc --> aim["african_iron_metallurgy (Need, Branch: early_metallurgy)"]
        pw --> aim
        pd --> ci["canal_irrigation"]
        pd --> oxp["ox_drawn_plow"]
        ad --> oxp
        pw --> som["shaft_and_opencast_mining (Need)"]
        ws --> ugd["urban_grid_and_drainage (Need, Indus/Minoan)"]
        lct --> ch_w["cuneiform_and_hieroglyphs (Branch: writing_systems)"]
        bmet --> obs["oracle_bone_script (Branch: writing_systems)"]
        ws2 --> aqu["andean_quipu_and_ayllu (Branch: writing_systems)"]
        ch --> claw["codified_law (Need)"]
        ph --> tax["taxation_and_granaries"]
    end

    subgraph E4_5["Eras 4–5: Divergent Hydraulics, Iron, Philosophy & Statecraft"]
        bmet --> ism["iron_smelting (Need)"]
        som --> ism
        ism --> bwi["bloomery_wrought_iron (Branch: iron_steel_methods)"]
        aim --> bwi
        ism --> cib["cast_iron_and_blast_furnace (Branch: iron_steel_methods)"]
        bwi --> wcs["wootz_crucible_steel (Branch: iron_steel_methods)"]
        ldb --> glb["glassblowing"]
        som --> qan["qanat_underground_aqueducts (Need, Branch: hydraulic_engineering)"]
        ci --> rca["roman_concrete_aqueducts (Branch: hydraulic_engineering)"]
        cib --> duj["dujiangyan_chinese_agritech (Need, Branch: hydraulic_engineering)"]
        ci --> duj
        pd --> atp["andean_terracing_puquios (Need, Branch: hydraulic_engineering)"]
        ph --> chi["chinampa_raised_fields (Need, Branch: hydraulic_engineering)"]
        obs --> cax["chinese_axial_philosophy (Branch: axial_philosophy)"]
        ch --> iax["indian_axial_philosophy (Branch: axial_philosophy)"]
        claw --> zax["zoroastrian_ethics (Branch: axial_philosophy)"]
        ch_w --> alp["alphabetic_writing (Branch: writing_systems)"]
        alp --> gax["greek_presocratic_philosophy (Branch: axial_philosophy)"]
        cax --> ics["imperial_civil_service_china (Need, Branch: imperial_governance)"]
        iax --> msa["mauryan_statecraft_ashoka_dhamma (Branch: imperial_governance)"]
        zax --> psg["persian_satrapy_governance (Need, Branch: imperial_governance)"]
        gax --> rlr["roman_law_republic_democracy (Need, Branch: imperial_governance)"]
        aim --> aks["aksumite_kushite_african_trade_states (Branch: imperial_governance)"]
    end
```

---

## 4. Detailed Era-by-Era Node Catalog (71 Nodes)

### Era 1: Paleolithic — Nomadic Foraging Band (`~3.3M – 10,000 BCE`, 8 Nodes: 4 Tech, 4 Society)

1. **`stone_tools_oldowan_acheulean`** — *Oldowan & Acheulean Stone Tools* (`tech`, `readiness`)
   - **Prerequisites:** None
   - **Wikipedia:** [Oldowan](https://en.wikipedia.org/wiki/Oldowan) (primary), [Acheulean](https://en.wikipedia.org/wiki/Acheulean), [Lomekwi](https://en.wikipedia.org/wiki/Lomekwi)
   - **Global Origins:** Africa (Lomekwi 3 & Olduvai Gorge, `3.3M–1.76M BCE`), South Asia (Attirampakkam, `1.5M–1.0M BCE`), East Asia (Bose Basin, `800,000 BCE`).
   - **Simulation & Visuals:** +25% foraging/butchery yield, unlocks `Flintknapper` & `Butcher`; river cobble piles and knapping circles appear with spark bursts.

2. **`controlled_fire`** — *Controlled Fire & Cooking* (`tech`, `readiness`)
   - **Prerequisites:** `stone_tools_oldowan_acheulean`
   - **Wikipedia:** [Control of fire by early humans](https://en.wikipedia.org/wiki/Control_of_fire_by_early_humans) (primary), [Cooking](https://en.wikipedia.org/wiki/Cooking), [Timeline of historic inventions](https://en.wikipedia.org/wiki/Timeline_of_historic_inventions)
   - **Global Origins:** Africa (Wonderwerk Cave & Koobi Fora, `1.5M–1.0M BCE`), Near East (Gesher Benot Ya'aqov, `780,000 BCE`), East Asia (Zhoukoudian, `780,000–400,000 BCE`).
   - **Simulation & Visuals:** +30% caloric efficiency, +0.15 `health_sanitation`, -20% nocturnal predator loss; central stone-ringed hearth glows at dusk with roasting spits.

3. **`language_and_kinship`** — *Symbolic Language & Kinship Bands* (`society`, `readiness`)
   - **Prerequisites:** None
   - **Wikipedia:** [Origin of language](https://en.wikipedia.org/wiki/Origin_of_language) (primary), [Kinship](https://en.wikipedia.org/wiki/Kinship), [Band society](https://en.wikipedia.org/wiki/Band_society)
   - **Global Origins:** Africa (`300,000–70,000 BCE`), Oceania (Aboriginal Australians, `65,000–50,000 BCE`), Mediterranean/Europe (`50,000–30,000 BCE`).
   - **Simulation & Visuals:** +20% coordinated hunt success, +0.15 `social_cohesion`, band cap 20 → 40; brush windbreaks cluster by kin-group and elders share lore by firelight.

4. **`band_reciprocity`** — *Generalized Reciprocity & Egalitarian Norms* (`society`, `readiness`)
   - **Prerequisites:** `language_and_kinship`
   - **Wikipedia:** [Reciprocity (cultural anthropology)](https://en.wikipedia.org/wiki/Reciprocity_(cultural_anthropology)) (primary), [Gift economy](https://en.wikipedia.org/wiki/Gift_economy), [Hunter-gatherer](https://en.wikipedia.org/wiki/Hunter-gatherer)
   - **Global Origins:** Africa (`100,000–10,000 BCE`), Oceania (Sundaland/Sahul, `45,000–10,000 BCE`), Americas (`14,000–10,000 BCE`).
   - **Simulation & Visuals:** -40% household starvation variance, +0.20 `social_cohesion`; hunters drop meat onto a central sharing mat rather than private shelters.

5. **`composite_projectiles`** — *Hafting, Spear-Thrower (Atlatl) & Bow* (`tech`, `readiness`)
   - **Prerequisites:** `stone_tools_oldowan_acheulean`, `controlled_fire`
   - **Wikipedia:** [Hafting](https://en.wikipedia.org/wiki/Hafting) (primary), [Spear-thrower](https://en.wikipedia.org/wiki/Spear-thrower), [Bow and arrow](https://en.wikipedia.org/wiki/Bow_and_arrow)
   - **Global Origins:** Africa (Sibudu Cave, `72,000–60,000 BCE`), Oceania (woomera, `40,000–10,000 BCE`), Americas (`18,000–11,000 BCE`).
   - **Simulation & Visuals:** +45% hunting yield, -35% hunter mortality, increases megafauna depletion (`resource_pressure`); hunters launch darts/arrows and heat resin adhesive pots.

6. **`bone_needles_clothing`** — *Eyed Bone Needles & Tailored Clothing* (`tech`, **`need`** — triggered by cold exposure)
   - **Prerequisites:** `stone_tools_oldowan_acheulean`, `composite_projectiles`
   - **Wikipedia:** [Sewing needle](https://en.wikipedia.org/wiki/Sewing_needle) (primary), [History of clothing and textiles](https://en.wikipedia.org/wiki/History_of_clothing_and_textiles), [Sungir](https://en.wikipedia.org/wiki/Sungir)
   - **Global Origins:** Mediterranean/Europe (Sungir, `45,000–25,000 BCE`), East Asia (Zhoukoudian Upper Cave, `30,000–18,000 BCE`), Americas (`13,000–10,000 BCE`).
   - **Simulation & Visuals:** -60% winter hypothermia mortality, unlocks cold tundra biomes; hide-stretching frames appear and sprites upgrade to stitched fur parkas.

7. **`cave_art_and_ritual`** — *Cave Art, Music & Ritual Burial* (`society`, `readiness`)
   - **Prerequisites:** `language_and_kinship`, `controlled_fire`
   - **Wikipedia:** [Prehistoric painting](https://en.wikipedia.org/wiki/Prehistoric_painting) (primary), [Burial](https://en.wikipedia.org/wiki/Burial), [Caves in the Maros-Pangkep karst](https://en.wikipedia.org/wiki/Caves_in_the_Maros-Pangkep_karst), [Prehistoric music](https://en.wikipedia.org/wiki/Prehistoric_music)
   - **Global Origins:** Oceania/Island SE Asia (Sulawesi Maros-Pangkep, `45,500–40,000 BCE`), Near East (Skhul/Qafzeh, `90,000–20,000 BCE`), Mediterranean/Europe (Chauvet & Swabian Alb flutes, `40,000–15,000 BCE`).
   - **Simulation & Visuals:** +0.25 `social_cohesion`, -20% faction split risk; rock walls display torchlit murals while agents play bone flutes near an ochre-dusted burial mound.

8. **`broad_spectrum_and_storage`** — *Broad-Spectrum Foraging & Seasonal Storage* (`society`, **`need`** — triggered by `resource_pressure >= 0.45` megafauna decline)
   - **Prerequisites:** `band_reciprocity`, `composite_projectiles`
   - **Wikipedia:** [Broad spectrum revolution](https://en.wikipedia.org/wiki/Broad_spectrum_revolution) (primary), [Food storage](https://en.wikipedia.org/wiki/Food_storage), [Ohalo II](https://en.wikipedia.org/wiki/Ohalo_II), [Natufian culture](https://en.wikipedia.org/wiki/Natufian_culture)
   - **Global Origins:** Near East (Ohalo II & Natufian, `21,000–9,500 BCE`), East Asia (Incipient Jōmon & Yangtze, `18,000–10,000 BCE`), Americas (Monte Verde, `12,500–10,000 BCE`).
   - **Simulation & Visuals:** +0.35 `food_surplus` seasonal stability, -50% winter starvation, enables Era 2 transition; reed fish-weirs, saddle querns, smoked-fish racks, and stone-capped storage pits appear.

---

### Era 2: Mesolithic & Neolithic — Sedentary Farming Village (`~10,000 – 3,300 BCE`, 14 Nodes: 7 Tech, 7 Society)

9. **`polished_stone_woodworking`** — *Polished Stone Axes, Adzes & Woodworking* (`tech`, `readiness`)
   - **Prerequisites:** `stone_tools_oldowan_acheulean`, `composite_projectiles`
   - **Wikipedia:** [Ground stone](https://en.wikipedia.org/wiki/Ground_stone) (primary), [Adze](https://en.wikipedia.org/wiki/Adze), [Sweet Track](https://en.wikipedia.org/wiki/Sweet_Track)
   - **Global Origins:** East Asia (Hemudu stepped adzes & mortise-and-tenon joinery, `10,000–5,000 BCE`), Near East (`9,000–6,500 BCE`), Mediterranean/Europe (Sweet Track, `6,000–3,800 BCE`).
   - **Simulation & Visuals:** +60% timber clearing, unlocks carpentry & dugout canoes; wet grinding slabs, stacked logs, marsh plank footbridges, and river canoes appear.

10. **`plant_domestication`** — *Multi-Center Plant Domestication* (`tech`, `readiness`)
    - **Prerequisites:** `broad_spectrum_and_storage`, `polished_stone_woodworking`
    - **Wikipedia:** [Neolithic Revolution](https://en.wikipedia.org/wiki/Neolithic_Revolution) (primary), [History of agriculture](https://en.wikipedia.org/wiki/History_of_agriculture), [Kuk Early Agricultural Site](https://en.wikipedia.org/wiki/Kuk_Early_Agricultural_Site), [History of rice cultivation](https://en.wikipedia.org/wiki/History_of_rice_cultivation)
    - **Global Origins:** Near East (wheat/barley/lentils, `9,500–8,500 BCE`), East Asia (Yangtze rice & Yellow River millet, `8,000–6,000 BCE`), Oceania (Kuk Swamp taro/banana ditches, `8,000–5,000 BCE`), Americas (Balsas maize & Andean potato, `7,000–5,000 BCE`), Africa (Sahel sorghum/yams, `5,000–3,000 BCE`).
    - **Simulation & Visuals:** +120% calorie yield (+0.30 `food_surplus`), triples population cap, drives sedentism & density; cleared plots turn into biome-matched terraces, rice paddies, taro ditches, or milpas.

11. **`animal_domestication`** — *Animal Domestication & Mixed Husbandry* (`tech`, `readiness`)
    - **Prerequisites:** `broad_spectrum_and_storage`, `band_reciprocity`
    - **Wikipedia:** [Domestication of vertebrates](https://en.wikipedia.org/wiki/Domestication_of_vertebrates) (primary), [Animal husbandry](https://en.wikipedia.org/wiki/Animal_husbandry), [Mehrgarh](https://en.wikipedia.org/wiki/Mehrgarh)
    - **Global Origins:** Near East (Zagros/Anatolia goats, sheep, pigs, cattle, `9,000–8,000 BCE`), South Asia (Mehrgarh zebu cattle, `7,000–5,500 BCE`), East Asia (Jiahu pigs/dogs, `7,000–6,000 BCE`), Americas (Andean llamas/alpacas, `4,500–3,500 BCE`).
    - **Simulation & Visuals:** +0.15 `food_surplus`, +20% manure crop boost, -0.10 `health_sanitation` (zoonotic pressure); wattle pens, flocks, and guard dogs appear at village outskirts.

12. **`sedentism_and_property`** — *Sedentism & Land/Property Norms* (`society`, `readiness`)
    - **Prerequisites:** `broad_spectrum_and_storage`, `plant_domestication`
    - **Wikipedia:** [Sedentism](https://en.wikipedia.org/wiki/Sedentism) (primary), [Land tenure](https://en.wikipedia.org/wiki/Land_tenure), [Jericho](https://en.wikipedia.org/wiki/Jericho)
    - **Global Origins:** Near East (Jericho, `9,500–8,000 BCE`), East Asia (Jiahu & Yangshao, `7,000–5,000 BCE`), Americas (`5,000–3,500 BCE`).
    - **Simulation & Visuals:** +35% birth rate, +25% household plot investment, triggers boundary disputes; low stone boundary walls, hedgerows, and packed dirt lanes appear.

13. **`pottery_ceramics`** — *Pottery & Fired Ceramics* (`tech`, **`need`** — triggered by grain/liquid spoilage)
    - **Prerequisites:** `controlled_fire`, `broad_spectrum_and_storage`
    - **Wikipedia:** [History of pottery](https://en.wikipedia.org/wiki/History_of_pottery) (primary), [Xianren Cave](https://en.wikipedia.org/wiki/Xianren_Cave), [Jōmon pottery](https://en.wikipedia.org/wiki/J%C5%8Dmon_pottery)
    - **Global Origins:** East Asia (Xianren Cave `18,000 BCE` & Incipient Jōmon `14,500 BCE`), Africa (Ounjougou Mali, `9,500–8,000 BCE`), Americas (Taperinha Amazonia, `6,000–5,000 BCE`).
    - **Simulation & Visuals:** -45% spoilage (+0.10 `food_surplus`), +20% infant survival; earth-mound firing kilns and shelves of coiled jars appear near river clay banks.

14. **`permanent_housing_granaries`** — *Mudbrick/Timber Housing & Granaries* (`tech`, **`need`** — triggered by `population >= 45` & shelter/spoilage stress)
    - **Prerequisites:** `polished_stone_woodworking`, `sedentism_and_property`
    - **Wikipedia:** [Neolithic architecture](https://en.wikipedia.org/wiki/Neolithic_architecture) (primary), [Mudbrick](https://en.wikipedia.org/wiki/Mudbrick), [Granary](https://en.wikipedia.org/wiki/Granary), [Çatalhöyük](https://en.wikipedia.org/wiki/%C3%87atalh%C3%B6y%C3%BCk), [Banpo](https://en.wikipedia.org/wiki/Banpo)
    - **Global Origins:** Near East (Jericho & Çatalhöyük, `8,500–5,700 BCE`), East Asia (Hemudu stilt-houses & Banpo moated timber/mud villages, `5,500–3,600 BCE`), South Asia (Mehrgarh granaries, `7,000–4,500 BCE`).
    - **Simulation & Visuals:** +50% shelter insulation, -65% bulk harvest spoilage, pushes `density > 0.55`; flat-roofed mudbrick or timber stilt houses cluster around elevated granaries.

15. **`weaving_and_sericulture`** — *Spinning, Loom Weaving & Sericulture* (`tech`, `readiness`)
    - **Prerequisites:** `bone_needles_clothing`, `plant_domestication`, `animal_domestication`
    - **Wikipedia:** [Weaving](https://en.wikipedia.org/wiki/Weaving) (primary), [Loom](https://en.wikipedia.org/wiki/Loom), [History of silk](https://en.wikipedia.org/wiki/History_of_silk), [Jiahu](https://en.wikipedia.org/wiki/Jiahu), [Sericulture](https://en.wikipedia.org/wiki/Sericulture)
    - **Global Origins:** East Asia (Jiahu silk fibroin `6,500 BCE` & Yangshao sericulture), South Asia (Mehrgarh cotton, `5,500–4,500 BCE`), Americas (Guitarrero Cave & Andean backstrap looms, `6,000–3,500 BCE`).
    - **Simulation & Visuals:** +30% clothing supply, +0.15 `trade_volume`; upright looms with hanging clay weights and mulberry silkworm trays appear under verandas.

16. **`pastoral_transhumance`** — *Pastoralism & Seasonal Transhumance* (`society`, **`need`** — triggered by overgrazing/drought)
    - **Prerequisites:** `animal_domestication`, `sedentism_and_property`
    - **Wikipedia:** [Pastoralism](https://en.wikipedia.org/wiki/Pastoralism) (primary), [Pastoral Neolithic](https://en.wikipedia.org/wiki/Pastoral_Neolithic), [Nabta Playa](https://en.wikipedia.org/wiki/Nabta_Playa)
    - **Global Origins:** Africa (Sahara Nabta Playa & East African Pastoral Neolithic, `7,000–3,300 BCE`), Near East (Zagros transhumance, `6,000–3,300 BCE`), Americas (Andean Puna camelids, `4,000–3,300 BCE`).
    - **Simulation & Visuals:** +50% arid/steppe food yield, -0.20 `resource_pressure`; tent camps and mobile corrals dot plateaus as herders drive seasonal herds to market.

17. **`wells_and_sanitation`** — *Water Wells & Village Sanitation Pits* (`tech`, **`need`** — triggered by `density >= 0.50` & `health_sanitation < 0.45`)
    - **Prerequisites:** `sedentism_and_property`, `permanent_housing_granaries`
    - **Wikipedia:** [History of water supply and sanitation](https://en.wikipedia.org/wiki/History_of_water_supply_and_sanitation) (primary), [Well](https://en.wikipedia.org/wiki/Well), [Midden](https://en.wikipedia.org/wiki/Midden), [Atlit Yam](https://en.wikipedia.org/wiki/Atlit_Yam), [Skara Brae](https://en.wikipedia.org/wiki/Skara_Brae)
    - **Global Origins:** Near East (Kissonerga-Mylouthkia & Atlit Yam stone wells, `8,400–6,900 BCE`), East Asia (Hemudu timber-framed wells, `5,000–4,000 BCE`), Mediterranean/Europe (Skara Brae indoor drains, `3,200–2,500 BCE`).
    - **Simulation & Visuals:** +0.30 `health_sanitation` ceiling, -60% waterborne disease mortality; a stone/timber-lined well with windlass anchors the plaza while stone gutters lead to fenced edge middens.

18. **`village_councils`** — *Village Councils & Dispute Resolution* (`society`, **`need`** — triggered by `population >= 55` & boundary unrest)
    - **Prerequisites:** `sedentism_and_property`, `band_reciprocity`
    - **Wikipedia:** [Consensus decision-making](https://en.wikipedia.org/wiki/Consensus_decision-making) (primary), [Sedentism](https://en.wikipedia.org/wiki/Sedentism), [Banpo](https://en.wikipedia.org/wiki/Banpo)
    - **Global Origins:** East Asia (Banpo central meeting hall, `4,700–3,600 BCE`), Near East (`8,000–6,000 BCE`), Africa (`5,000–3,300 BCE`).
    - **Simulation & Visuals:** +0.25 `social_cohesion`, -50% fission risk; a central communal longhouse and benched plaza host elders arbitrating disputes.

19. **`long_distance_barter`** — *Long-Distance Obsidian & Shell Barter* (`society`, `readiness`)
    - **Prerequisites:** `polished_stone_woodworking`, `sedentism_and_property`
    - **Wikipedia:** [Obsidian](https://en.wikipedia.org/wiki/Obsidian) (primary), [Barter](https://en.wikipedia.org/wiki/Barter), [Shell money](https://en.wikipedia.org/wiki/Shell_money)
    - **Global Origins:** Near East (Anatolian obsidian, `9,000–5,700 BCE`), South Asia (Mehrgarh lapis/shell imports, `6,500–4,000 BCE`), Oceania (Melanesian Talasea seaborne obsidian, `6,000–3,300 BCE`).
    - **Simulation & Visuals:** +0.20 `trade_volume`, +25% tool quality; a gatehouse barter plaza displays obsidian cores, lapis beads, and cowrie shell baskets.

20. **`megalithic_ritual_centers`** — *Megalithic Sanctuaries & Ancestor Veneration* (`society`, `readiness`)
    - **Prerequisites:** `cave_art_and_ritual`, `village_councils`
    - **Wikipedia:** [Göbekli Tepe](https://en.wikipedia.org/wiki/G%C3%B6bekli_Tepe) (primary), [Megalith](https://en.wikipedia.org/wiki/Megalith), [Newgrange](https://en.wikipedia.org/wiki/Newgrange), [Veneration of the dead](https://en.wikipedia.org/wiki/Veneration_of_the_dead)
    - **Global Origins:** Near East (Göbekli Tepe, `9,500–8,000 BCE`), Africa (Nabta Playa stone circle, `5,000–4,000 BCE`), Mediterranean/Europe (Newgrange, `4,500–3,100 BCE`).
    - **Simulation & Visuals:** +0.20 `social_cohesion` across multi-village alliances; teams haul standing stones to a solstice-aligned hilltop sanctuary.

21. **`lunar_calendars_and_tokens`** — *Seasonal Calendars & Clay Accounting Tokens* (`society`, **`need`** — triggered by `admin_load >= 0.70`)
    - **Prerequisites:** `plant_domestication`, `permanent_housing_granaries`, `pottery_ceramics`
    - **Wikipedia:** [History of accounting](https://en.wikipedia.org/wiki/History_of_accounting) (primary), [Bulla (seal)](https://en.wikipedia.org/wiki/Bulla_(seal)), [History of calendars](https://en.wikipedia.org/wiki/History_of_calendars), [Ishango bone](https://en.wikipedia.org/wiki/Ishango_bone), [Warren Field](https://en.wikipedia.org/wiki/Warren_Field)
    - **Global Origins:** Africa (Ishango bone & Nabta Playa, `20,000–5,000 BCE`), Near East (clay tokens & bullae, `8,000–3,300 BCE`), Mediterranean/Europe (Warren Field, `8,000 BCE`).
    - **Simulation & Visuals:** +20% harvest timing yield, -0.25 `admin_load`; a ridge solstice marker and granary tally pavilion appear with geometric clay counters.

22. **`chiefdoms_and_specialization`** — *Craft Specialization & Early Chiefdoms* (`society`, `readiness`)
    - **Prerequisites:** `village_councils`, `long_distance_barter`, `lunar_calendars_and_tokens`
    - **Wikipedia:** [Chiefdom](https://en.wikipedia.org/wiki/Chiefdom) (primary), [Division of labour](https://en.wikipedia.org/wiki/Division_of_labour), [Prehistoric counting](https://en.wikipedia.org/wiki/Prehistoric_counting)
    - **Global Origins:** East Asia (Yangshao, Hongshan & Liangzhu jade elites, `4,500–3,300 BCE`), Near East (Ubaid Mesopotamia, `4,500–3,300 BCE`), Mediterranean/Europe (Varna, `4,500–3,300 BCE`).
    - **Simulation & Visuals:** +35% craft quality/speed, enables Era 3 transition; an elevated chief's compound overlooks zoned artisan quarters inside a palisaded perimeter.

---

### Era 3: Chalcolithic & Bronze Age — Walled City-State & River Valley (`~3,300 – 1,200 BCE`, 13 Nodes: 7 Tech, 6 Society)

23. **`bronze_metallurgy`** — *Copper & Bronze Metallurgy* (`tech`, `readiness`, Branch: `early_metallurgy`)
    - **Prerequisites:** `pottery_ceramics`, `long_distance_barter`
    - **Wikipedia:** [Bronze Age](https://en.wikipedia.org/wiki/Bronze_Age) (primary), [Arsenical bronze](https://en.wikipedia.org/wiki/Arsenical_bronze), [Chinese ritual bronzes](https://en.wikipedia.org/wiki/Chinese_ritual_bronzes), [Metallurgy in pre-Columbian America](https://en.wikipedia.org/wiki/Metallurgy_in_pre-Columbian_America)
    - **Global Origins:** Near East (`~3,300 BCE`), East Asia (Erlitou/Shang piece-mold casting, `~2,000–1,200 BCE`), Americas (Andean arsenical/tin bronze, `~1,400 BCE`).
    - **Simulation & Visuals:** +20% artisan/mining output, +0.15 `trade_volume`, increases tin/copper `resource_pressure`; mudbrick foundries cast molten bronze beside oxhide ingot caravans.

24. **`african_iron_metallurgy`** — *Sub-Saharan Direct Iron Metallurgy* (`tech`, **`need`**, Branch: `early_metallurgy`)
    - **Prerequisites:** `pottery_ceramics`, `polished_stone_woodworking`
    - **Wikipedia:** [Iron metallurgy in Africa](https://en.wikipedia.org/wiki/Iron_metallurgy_in_Africa) (primary), [Nok culture](https://en.wikipedia.org/wiki/Nok_culture), [Meroë](https://en.wikipedia.org/wiki/Mero%C3%AB)
    - **Global Origins:** Africa (Nok culture, Central African sites & Kush/Meroë, `~1,500–500 BCE`).
    - **Simulation & Visuals:** +25% forest/savanna clearing, +0.10 `food_surplus`, bypasses Bronze Age tin dependency entirely; cylindrical clay shaft furnaces with twin pot-bellows glow beside slag mounds.

25a. **`canal_irrigation`** — *Canal, Basin & Lever-Lift Irrigation* (`tech`, `readiness`)
    - **Prerequisites:** `plant_domestication`, `polished_stone_woodworking` *(capability: `sedentary_agriculture_capable`)*
    - **Wikipedia:** [Irrigation](https://en.wikipedia.org/wiki/Irrigation) (primary), [Canal](https://en.wikipedia.org/wiki/Canal), [Shadoof](https://en.wikipedia.org/wiki/Shadoof)
    - **Global Origins:** Near East (Sumer, `~3,500–3,000 BCE`), Africa (Egypt shadoof & dikes, `~3,100–1,500 BCE`), Americas (Caral–Supe & Formative Mesoamerica without draft oxen, `~3,000–1,000 BCE`).
    - **Simulation & Visuals:** +30% irrigated yield (+0.20 `food_surplus`), +25% population cap; linear blue gravity canals, sluice gates, and dipping shadoof levers feed checkered plots.

25b. **`ox_drawn_plow`** — *Animal-Drawn Ard & Scratch Plow* (`tech`, `readiness`)
    - **Prerequisites:** `plant_domestication`, `animal_domestication` *(requires local or traded `draft_cattle_oxen`)*
    - **Wikipedia:** [Ard (plough)](https://en.wikipedia.org/wiki/Ard_(plough)) (primary), [Plough](https://en.wikipedia.org/wiki/Plough), [Ox](https://en.wikipedia.org/wiki/Ox)
    - **Global Origins:** Near East (Sumer, `~3,500–3,000 BCE`), South Asia (Kalibangan furrowed fields, `~2,600–1,900 BCE`), Mediterranean/Europe (`~3,500–2,500 BCE`).
    - **Simulation & Visuals:** +35% cereal acreage (+0.18 `food_surplus`), +20% population cap; yoked oxen carve long parallel furrows across grain fields.

27b. **`shaft_and_opencast_mining`** — *Shaft Mining, Quarrying & Hydraulic Extraction* (`tech`, **`need`** — triggered by `resource_pressure >= 0.50`)
    - **Prerequisites:** `polished_stone_woodworking`, `long_distance_barter`
    - **Wikipedia:** [Mining](https://en.wikipedia.org/wiki/Mining) (primary), [Open-pit mining](https://en.wikipedia.org/wiki/Open-pit_mining), [Grime's Graves](https://en.wikipedia.org/wiki/Grime%27s_Graves), [Ruina montium](https://en.wikipedia.org/wiki/Ruina_montium), [Ngwenya Mine](https://en.wikipedia.org/wiki/Ngwenya_Mine)
    - **Global Origins:** Africa (Ngwenya Mine ochre/hematite, `~40,000–1,000 BCE`), Mediterranean/Europe (Grime's Graves flint shafts & Roman *ruina montium* at Las Médulas), East Asia (Tonglushan copper/iron shafts, `~1,200–200 BCE`).
    - **Simulation & Visuals:** -0.30 `resource_pressure`, +40% ore/stone extraction; terraced open-cast strip mines, timber-braced adits, and hydraulic sluice gullies scar hillsides.

26. **`wheel_and_chariot`** — *Wheel, Cart & Spoked Chariot* (`tech`, `readiness`)
    - **Prerequisites:** `pottery_ceramics`, `animal_domestication`, `polished_stone_woodworking`
    - **Wikipedia:** [Wheel](https://en.wikipedia.org/wiki/Wheel) (primary), [Chariot](https://en.wikipedia.org/wiki/Chariot)
    - **Global Origins:** Near East (`~3,500–3,000 BCE`), Mediterranean/Europe (Funnelbeaker & Sintashta steppe, `~3,400–2,000 BCE`), East Asia (Late Shang, `~1,250 BCE`).
    - **Simulation & Visuals:** +0.15 `trade_volume`, +25% elite military mobility; timber wheelwright yards build carts and spoked chariots patrolling city perimeters.

27. **`sail_and_river_shipping`** — *Sail & River/Coastal Shipping* (`tech`, `readiness`)
    - **Prerequisites:** `polished_stone_woodworking`, `long_distance_barter`
    - **Wikipedia:** [Sailing](https://en.wikipedia.org/wiki/Sailing) (primary), [Reed boat](https://en.wikipedia.org/wiki/Reed_boat), [Indus Valley Civilisation](https://en.wikipedia.org/wiki/Indus_Valley_Civilisation)
    - **Global Origins:** Africa (Egypt Nile sails, `~3,100 BCE`), South Asia (Indus Lothal tidal dockyard, `~2,600–1,900 BCE`), Mediterranean/Europe (Minoan Crete, `~2,000–1,400 BCE`).
    - **Simulation & Visuals:** +0.25 `trade_volume`, +10% coastal city growth; brick-lined dockyards receive square-sailed cargo vessels.

28. **`brickmaking_and_monuments`** — *Brickmaking & Monumental Architecture* (`tech`, `readiness`)
    - **Prerequisites:** `permanent_housing_granaries`, `pottery_ceramics`
    - **Wikipedia:** [Mudbrick](https://en.wikipedia.org/wiki/Mudbrick) (primary), [Ziggurat](https://en.wikipedia.org/wiki/Ziggurat), [Egyptian pyramids](https://en.wikipedia.org/wiki/Egyptian_pyramids), [Rammed earth](https://en.wikipedia.org/wiki/Rammed_earth)
    - **Global Origins:** Near East (Sumer ziggurats, `~3,000–2,100 BCE`), Africa (Old Kingdom pyramids, `~2,650–2,500 BCE`), East Asia (Erlitou/Shang *hangtu* rammed earth, `~2,000–1,300 BCE`).
    - **Simulation & Visuals:** +0.15 `social_cohesion`, +15% urban housing capacity; stepped ziggurats, limestone pyramids, or towering *hangtu* palace walls dominate the skyline.

29. **`urban_grid_and_drainage`** — *Urban Grid Planning & Covered Drainage* (`tech`, **`need`** — triggered by `density >= 0.70` & `health_sanitation < 0.45`, Branch: `urban_sanitation`)
    - **Prerequisites:** `wells_and_sanitation`, `brickmaking_and_monuments`
    - **Wikipedia:** [Sanitation of the Indus Valley Civilisation](https://en.wikipedia.org/wiki/Sanitation_of_the_Indus_Valley_Civilisation) (primary), [Mohenjo-daro](https://en.wikipedia.org/wiki/Mohenjo-daro), [Knossos](https://en.wikipedia.org/wiki/Knossos), [Urban planning](https://en.wikipedia.org/wiki/Urban_planning)
    - **Global Origins:** South Asia (Indus Valley Mohenjo-daro/Harappa, `~2,600–1,900 BCE`), Mediterranean/Europe (Minoan Knossos, `~2,000–1,400 BCE`), Near East (Ur/Eshnunna, `~2,500–2,000 BCE`).
    - **Simulation & Visuals:** +0.35 `health_sanitation`, -60% urban epidemic mortality; orthogonal streets with removable stone sewer slabs connect baked-brick houses and a Great Bath.

30. **`cuneiform_and_hieroglyphs`** — *Clay & Papyrus Bureaucracy: Cuneiform & Hieroglyphs* (`society`, `readiness`, Branch: `writing_systems`)
    - **Prerequisites:** `pottery_ceramics`, `lunar_calendars_and_tokens`, `long_distance_barter`
    - **Wikipedia:** [Cuneiform](https://en.wikipedia.org/wiki/Cuneiform) (primary), [Egyptian hieroglyphs](https://en.wikipedia.org/wiki/Egyptian_hieroglyphs), [History of writing](https://en.wikipedia.org/wiki/History_of_writing)
    - **Global Origins:** Near East (Sumerian Uruk, `~3,200 BCE`), Africa (Egyptian hieroglyphs & papyrus hieratic, `~3,200 BCE`).
    - **Simulation & Visuals:** -0.35 `admin_load`, +0.12 `literacy`; scribal schoolhouses and papyrus archive rooms fill with styluses, clay tablets, and cylinder seals.

31. **`oracle_bone_script`** — *Dynastic & Divinatory Script: Oracle Bone Script* (`society`, `readiness`, Branch: `writing_systems`)
    - **Prerequisites:** `cave_art_and_ritual`, `bronze_metallurgy`
    - **Wikipedia:** [Oracle bone script](https://en.wikipedia.org/wiki/Oracle_bone_script) (primary), [Shang dynasty](https://en.wikipedia.org/wiki/Shang_dynasty)
    - **Global Origins:** East Asia (Late Shang Dynasty at Anyang, `~1,250 BCE`).
    - **Simulation & Visuals:** -0.30 `admin_load`, +0.12 `literacy` across dialects, +0.15 `social_cohesion`; royal ancestral halls house diviners carving incised ox scapulae and tortoise plastrons.

32. **`andean_quipu_and_ayllu`** — *Andean Quipu Knot-Records & Ayllu Reciprocity* (`society`, `readiness`, Branch: `writing_systems`)
    - **Prerequisites:** `weaving_and_sericulture`, `long_distance_barter`
    - **Wikipedia:** [Quipu](https://en.wikipedia.org/wiki/Quipu) (primary), [Ayllu](https://en.wikipedia.org/wiki/Ayllu), [Caral–Supe civilization](https://en.wikipedia.org/wiki/Caral%E2%80%93Supe_civilization)
    - **Global Origins:** Americas (Caral–Supe & Central Andes, `~2,600 BCE – 500 CE`).
    - **Simulation & Visuals:** -0.30 `admin_load` with zero paper/clay cost, +30% multi-altitude mutual-aid resilience; sunken plazas and stone storehouses display racks of dyed knotted cords.

33. **`codified_law`** — *Codified Law & Royal Justice* (`society`, **`need`** — triggered by `social_cohesion < 0.45` + urban disputes)
    - **Prerequisites:** `chiefdoms_and_specialization`, `lunar_calendars_and_tokens` *(also requires any Era 3 writing/recording system)*
    - **Wikipedia:** [Code of Hammurabi](https://en.wikipedia.org/wiki/Code_of_Hammurabi) (primary), [Code of Ur-Nammu](https://en.wikipedia.org/wiki/Code_of_Ur-Nammu), [Cuneiform law](https://en.wikipedia.org/wiki/Cuneiform_law)
    - **Global Origins:** Near East (Ur III, Old Babylonian & Hittite Kingdoms, `~2,100–1,750 BCE`), Africa (Ancient Egypt Ma'at judicial records, `~2,500–1,500 BCE`).
    - **Simulation & Visuals:** +0.25 `social_cohesion`, -30% internal feuding; a carved black-basalt law stele stands outside a pillared civic courthouse.

34. **`taxation_and_granaries`** — *Taxation, Census & State Granary Redistribution* (`society`, `readiness`)
    - **Prerequisites:** `lunar_calendars_and_tokens`, `chiefdoms_and_specialization`, `permanent_housing_granaries`
    - **Wikipedia:** [Granary](https://en.wikipedia.org/wiki/Granary) (primary), [Tax](https://en.wikipedia.org/wiki/Tax), [Census](https://en.wikipedia.org/wiki/Census)
    - **Global Origins:** Africa (Egypt Cattle Count & silos, `~3,000–2,000 BCE`), South Asia (Indus granary platforms & chert weights, `~2,600–1,900 BCE`), Near East (Ur III *bala*, `~2,100 BCE`).
    - **Simulation & Visuals:** -50% drought famine mortality, +30% state grain reserves; rows of domed silos or ventilated brick granary halls fill beside balance scales.

35. **`priesthood_and_calendars`** — *Organized Priesthood, Temples & Lunar-Solar Calendars* (`society`, `readiness`)
    - **Prerequisites:** `megalithic_ritual_centers`, `lunar_calendars_and_tokens`, `brickmaking_and_monuments`
    - **Wikipedia:** [Ancient Mesopotamian religion](https://en.wikipedia.org/wiki/Ancient_Mesopotamian_religion) (primary), [Ancient Egyptian religion](https://en.wikipedia.org/wiki/Ancient_Egyptian_religion), [Babylonian calendar](https://en.wikipedia.org/wiki/Babylonian_calendar), [Chinese calendar](https://en.wikipedia.org/wiki/Chinese_calendar)
    - **Global Origins:** Near East (`~3,000–1,800 BCE`), Africa (Egypt 365-day calendar, `~2,800 BCE`), East Asia (Shang lunisolar sexagenary cycle, `~1,300 BCE`).
    - **Simulation & Visuals:** +15% harvest timing, +0.20 `social_cohesion`, unlocks astronomy; painted temples with rooftop stargazing terraces and stone gnomons rise above plazas.

---

### Era 4: Iron Age & Axial Age — Kingdom & Regional Network (`~1,200 – 500 BCE`, 12 Nodes: 5 Tech, 7 Society)

36. **`iron_smelting`** — *Iron Smelting & Ferrous Metallurgy* (`tech`, **`need`** — triggered by `resource_pressure >= 0.65` tin/copper scarcity)
    - **Prerequisites:** `bronze_metallurgy`, `shaft_and_opencast_mining`
    - **Wikipedia:** [Ferrous metallurgy](https://en.wikipedia.org/wiki/Ferrous_metallurgy) (primary), [Iron Age](https://en.wikipedia.org/wiki/Iron_Age), [Iron Age in India](https://en.wikipedia.org/wiki/Iron_Age_in_India)
    - **Global Origins:** Near East (Anatolia/Levant, `~1,300–1,100 BCE`), South Asia (Vedic/Painted Grey Ware Ganges basin, `~1,200–800 BCE`), East Asia (Zhou China, `~900–700 BCE`).
    - **Simulation & Visuals:** -0.45 `resource_pressure`, +25% heavy-soil clearing; tall clay shaft furnaces and smoky charcoal earth mounds line woodland edges.

37. **`bloomery_wrought_iron`** — *Bloomery Wrought Iron & Carburized Steel Forging* (`tech`, `readiness`, Branch: `iron_steel_methods`)
    - **Prerequisites:** `iron_smelting` OR `african_iron_metallurgy` (`any_of_prerequisites`, capability: `iron_steel_capable`)
    - **Wikipedia:** [Bloomery](https://en.wikipedia.org/wiki/Bloomery) (primary), [History of metallurgy in the Indian subcontinent](https://en.wikipedia.org/wiki/History_of_metallurgy_in_the_Indian_subcontinent)
    - **Global Origins:** Near East (`~1,100–600 BCE`), Africa (Nok/Urewe high-heat bloomeries, `~800–400 BCE`), South Asia (crucible steel precursors, `~600–500 BCE`).
    - **Simulation & Visuals:** +30% elite blade durability, low decentralized smithy cost; open-fronted blacksmith forges ring with hammers beside stone anvils and quenching troughs.

38. **`cast_iron_and_blast_furnace`** — *Cast Iron & Blast Furnace* (`tech`, `readiness`, Branch: `iron_steel_methods`)
    - **Prerequisites:** `iron_smelting`
    - **Wikipedia:** [Cast iron](https://en.wikipedia.org/wiki/Cast_iron) (primary), [Blast furnace](https://en.wikipedia.org/wiki/Blast_furnace), [History of metallurgy in China](https://en.wikipedia.org/wiki/History_of_metallurgy_in_China), [Iron Age China](https://en.wikipedia.org/wiki/Iron_Age_China)
    - **Global Origins:** East Asia (Spring & Autumn / Warring States China, `~550–450 BCE`, ~1,800 years before Europe).
    - **Simulation & Visuals:** +45% mass tool output, +0.15 `food_surplus` (cheap cast-iron plowshares); towering blast furnaces tap liquid iron into rows of identical plowshare molds.

39. **`iron_weaponry_and_fortifications`** — *Iron Weaponry, Siegecraft & City Fortifications* (`tech`, `readiness`)
    - **Prerequisites:** `iron_smelting`, `brickmaking_and_monuments`
    - **Wikipedia:** [Defensive wall](https://en.wikipedia.org/wiki/Defensive_wall) (primary), [Siege engine](https://en.wikipedia.org/wiki/Siege_engine), [Battering ram](https://en.wikipedia.org/wiki/Battering_ram)
    - **Global Origins:** Near East (Neo-Assyrian/Babylonian, `~900–600 BCE`), East Asia (Spring & Autumn border walls, `~700–500 BCE`), South Asia (Mahajanapada cyclopean ramparts, `~600–500 BCE`).
    - **Simulation & Visuals:** +40% city defense, +25% siege speed; crenellated double walls, bastions, and moats guard monumental gatehouses while wheeled rams drill outside.

40. **`qanat_underground_aqueducts`** — *Qanat Underground Aqueducts* (`tech`, **`need`** — triggered by arid evaporation `> 60%`, Branch: `hydraulic_engineering`)
    - **Prerequisites:** `wells_and_sanitation`, `shaft_and_opencast_mining`
    - **Wikipedia:** [Qanat](https://en.wikipedia.org/wiki/Qanat) (primary), [Achaemenid Empire](https://en.wikipedia.org/wiki/Achaemenid_Empire)
    - **Global Origins:** Near East (Urartu & Achaemenid Iran, `~1,000–500 BCE`).
    - **Simulation & Visuals:** +35% arid arable yield, -70% evaporation, +0.20 `health_sanitation`; linear chains of ringed vertical shaft mounds run from foothills to oasis cisterns.

41. **`alphabetic_writing`** — *Phoenician Alphabet & Vernacular Literacy* (`society`, `readiness`, Branch: `writing_systems`)
    - **Prerequisites:** `cuneiform_and_hieroglyphs`, `sail_and_river_shipping`
    - **Wikipedia:** [Phoenician alphabet](https://en.wikipedia.org/wiki/Phoenician_alphabet) (primary), [Alphabet](https://en.wikipedia.org/wiki/Alphabet), [Greek alphabet](https://en.wikipedia.org/wiki/Greek_alphabet)
    - **Global Origins:** Near East (Phoenician 22-letter abjad & Aramaic, `~1,050–600 BCE`), Mediterranean/Europe (Greek vocalized alphabet, `~800 BCE`).
    - **Simulation & Visuals:** +0.20 `literacy`, +25% ledger/contract speed; portside merchant counting-houses and open reading walls replace elite palace cloisters.

42. **`standardized_coinage`** — *Standardized Coinage & Monetary Economies* (`society`, **`need`** — triggered by `trade_volume >= 0.50` & `admin_load >= 0.80`)
    - **Prerequisites:** `taxation_and_granaries`, `long_distance_barter` *(capability: `early_metallurgy_capable`)*
    - **Wikipedia:** [History of coins](https://en.wikipedia.org/wiki/History_of_coins) (primary), [Lydia](https://en.wikipedia.org/wiki/Lydia), [Ancient Chinese coinage](https://en.wikipedia.org/wiki/Ancient_Chinese_coinage), [Punch-marked coins](https://en.wikipedia.org/wiki/Punch-marked_coins)
    - **Global Origins:** Near East (Lydian electrum coins, `~630–600 BCE`), East Asia (Zhou cast bronze spade/knife money, `~650–500 BCE`), South Asia (silver *karshapana* punch-marked coins, `~600–500 BCE`).
    - **Simulation & Visuals:** +0.25 `trade_volume`, -0.25 `admin_load`; guarded state mints strike/cast coins beside covered market bazaars with moneychangers.

43. **`standing_armies_and_logistics`** — *Standing Armies, Cavalry & Imperial Logistics* (`society`, `readiness`)
    - **Prerequisites:** `iron_weaponry_and_fortifications`, `taxation_and_granaries`
    - **Wikipedia:** [Standing army](https://en.wikipedia.org/wiki/Standing_army) (primary), [Military history of the Neo-Assyrian Empire](https://en.wikipedia.org/wiki/Military_history_of_the_Neo-Assyrian_Empire), [Neo-Assyrian Empire](https://en.wikipedia.org/wiki/Neo-Assyrian_Empire)
    - **Global Origins:** Near East (Neo-Assyrian & Achaemenid armies, `~745–500 BCE`), East Asia (Zhou mass infantry & crossbows, `~600–400 BCE`).
    - **Simulation & Visuals:** +45% standing military readiness, +20% border pacification; fortified arsenals and cavalry stables dispatch drilled infantry and mule trains.

44. **`chinese_axial_philosophy`** — *Chinese Axial Thought: Confucianism, Daoism & Legalism* (`society`, `readiness`, Branch: `axial_philosophy`)
    - **Prerequisites:** `oracle_bone_script`, `priesthood_and_calendars`
    - **Wikipedia:** [Hundred Schools of Thought](https://en.wikipedia.org/wiki/Hundred_Schools_of_Thought) (primary), [Confucianism](https://en.wikipedia.org/wiki/Confucianism), [Taoism](https://en.wikipedia.org/wiki/Taoism), [Legalism (Chinese philosophy)](https://en.wikipedia.org/wiki/Legalism_(Chinese_philosophy)), [Axial Age](https://en.wikipedia.org/wiki/Axial_Age)
    - **Global Origins:** East Asia (Spring & Autumn / Warring States China, `~550–350 BCE`).
    - **Simulation & Visuals:** +0.15 `social_cohesion`, +25% merit recruitment; bamboo-grove academy pavilions house scholars debating over bound bamboo-slip books.

45. **`indian_axial_philosophy`** — *Indian Axial Thought: Upanishads, Buddhism & Jainism* (`society`, `readiness`, Branch: `axial_philosophy`)
    - **Prerequisites:** `priesthood_and_calendars`, `chiefdoms_and_specialization`
    - **Wikipedia:** [Śramaṇa](https://en.wikipedia.org/wiki/%C5%9Arama%E1%B9%87a) (primary), [Upanishads](https://en.wikipedia.org/wiki/Upanishads), [Buddhism](https://en.wikipedia.org/wiki/Buddhism), [Jainism](https://en.wikipedia.org/wiki/Jainism)
    - **Global Origins:** South Asia (Late Vedic & Mahajanapada Cities, `~800–480 BCE`).
    - **Simulation & Visuals:** +0.20 `social_cohesion` (*ahimsa*), +0.10 `literacy`; peaceful *vihara* monastic courtyards and shaded banyan debate groves rise near city gates.

46. **`zoroastrian_ethics`** — *Persian Axial Thought: Zoroastrianism & Cosmic Ethics* (`society`, `readiness`, Branch: `axial_philosophy`)
    - **Prerequisites:** `priesthood_and_calendars`, `codified_law`
    - **Wikipedia:** [Zoroastrianism](https://en.wikipedia.org/wiki/Zoroastrianism) (primary), [Zoroaster](https://en.wikipedia.org/wiki/Zoroaster), [Axial Age](https://en.wikipedia.org/wiki/Axial_Age)
    - **Global Origins:** Near East (Eastern Iranian Plateau & Achaemenid Persia, `~1,000–550 BCE`).
    - **Simulation & Visuals:** +0.20 `social_cohesion`, +0.10 `health_sanitation` (water-purity norms); stone *chahar taq* fire sanctuaries sit inside irrigated *pairidaeza* gardens.

47. **`greek_presocratic_philosophy`** — *Mediterranean Axial Thought: Pre-Socratic Natural Philosophy* (`society`, `readiness`, Branch: `axial_philosophy`)
    - **Prerequisites:** `alphabetic_writing`, `sail_and_river_shipping`
    - **Wikipedia:** [Pre-Socratic philosophy](https://en.wikipedia.org/wiki/Pre-Socratic_philosophy) (primary), [Ionian school (philosophy)](https://en.wikipedia.org/wiki/Ionian_school_(philosophy)), [Axial Age](https://en.wikipedia.org/wiki/Axial_Age)
    - **Global Origins:** Mediterranean/Europe (Ionian & Magna Graecia *poleis*, `~600–450 BCE`).
    - **Simulation & Visuals:** +0.15 `scholar_leisure`, +20% surveying/math accuracy; colonnaded coastal *stoas* and assembly terraces host citizens sketching proofs in sand.

---

### Era 5: Classical Antiquity — Empire & Cosmopolitan Civilization (`~500 BCE – 500 CE`, 22 Nodes: 13 Tech, 9 Society)

48. **`roman_concrete_aqueducts`** — *Roman Concrete & Arch Aqueducts* (`tech`, `readiness`, Branch: `hydraulic_engineering`)
    - **Prerequisites:** `brickmaking_and_monuments`, `canal_irrigation`, `shaft_and_opencast_mining`
    - **Wikipedia:** [Roman concrete](https://en.wikipedia.org/wiki/Roman_concrete) (primary), [Roman aqueduct](https://en.wikipedia.org/wiki/Roman_aqueduct), [Arch bridge](https://en.wikipedia.org/wiki/Arch_bridge)
    - **Global Origins:** Mediterranean/Europe (Roman Republic & Empire, `c. 300 BCE–200 CE`).
    - **Simulation & Visuals:** +30% urban cap, +0.20 `health_sanitation`, +25% monument speed; multi-tiered arch aqueducts feed *castellum* water towers and concrete harbor moles.

49. **`dujiangyan_chinese_agritech`** — *Dujiangyan Hydraulics & Han Agritech* (`tech`, **`need`** — triggered by monsoon floods & rural labor demand, Branch: `hydraulic_engineering`)
    - **Prerequisites:** `cast_iron_and_blast_furnace`, `canal_irrigation`
    - **Wikipedia:** [Dujiangyan](https://en.wikipedia.org/wiki/Dujiangyan) (primary), [Seed drill](https://en.wikipedia.org/wiki/Seed_drill), [Wheelbarrow](https://en.wikipedia.org/wiki/Wheelbarrow)
    - **Global Origins:** East Asia (State of Qin & Han Dynasty, `c. 256 BCE–150 CE`).
    - **Simulation & Visuals:** +40% river-plain food (+0.25 `food_surplus`), -65% flood risk, +25% worker haulage; a bamboo-gabion fish-mouth levee feeds paddies worked with multi-tube iron seed drills and central-wheel wheelbarrows.

50. **`andean_terracing_puquios`** — *Andean Terracing (Andenes) & Puquios* (`tech`, **`need`** — triggered by mountain slopes/coastal deserts, Branch: `hydraulic_engineering`)
    - **Prerequisites:** `plant_domestication`, `wells_and_sanitation`, `brickmaking_and_monuments`
    - **Wikipedia:** [Puquios](https://en.wikipedia.org/wiki/Puquios) (primary), [Terrace (earthworks)](https://en.wikipedia.org/wiki/Terrace_(earthworks)), [Inca agriculture](https://en.wikipedia.org/wiki/Inca_agriculture)
    - **Global Origins:** Americas (Nazca, Wari & Central Andean polities, `c. 500 BCE–500 CE`).
    - **Simulation & Visuals:** +45% mountain/desert yield (+0.20 `food_surplus`), -80% erosion; contoured dry-stone *andenes* terraces and spiral *puquio* access funnels green arid valleys.

51. **`chinampa_raised_fields`** — *Chinampa & Mesoamerican Raised Fields* (`tech`, **`need`** — triggered by dense lake-basin settlement, Branch: `hydraulic_engineering`)
    - **Prerequisites:** `plant_domestication`, `weaving_and_sericulture`, `permanent_housing_granaries`
    - **Wikipedia:** [Chinampa](https://en.wikipedia.org/wiki/Chinampa) (primary), [Agriculture in Mesoamerica](https://en.wikipedia.org/wiki/Agriculture_in_Mesoamerica)
    - **Global Origins:** Americas (Teotihuacan & Classic Mesoamerican lake/wetland polities, `c. 200 BCE–500 CE`).
    - **Simulation & Visuals:** +50% wetland food yield (+0.25 `food_surplus`), +20% fish protein; willow-anchored green agricultural islands interlock with dugout-plied lake canals.

52. **`imperial_roads_postal_relay`** — *Imperial Roads & Postal Relay Networks* (`tech`, **`need`** — triggered by territorial span `> 500 km` & `admin_load >= 0.85`)
    - **Prerequisites:** `wheel_and_chariot`, `taxation_and_granaries`
    - **Wikipedia:** [Roman roads](https://en.wikipedia.org/wiki/Roman_roads) (primary), [Royal Road](https://en.wikipedia.org/wiki/Royal_Road), [Cursus publicus](https://en.wikipedia.org/wiki/Cursus_publicus), [Qin dynasty](https://en.wikipedia.org/wiki/Qin_dynasty)
    - **Global Origins:** Near East (Achaemenid Royal Road, `c. 550–330 BCE`), East Asia (Qin Straight Road & Han post, `c. 221 BCE–200 CE`), Mediterranean/Europe (Roman highways, `c. 312 BCE–300 CE`).
    - **Simulation & Visuals:** +60% dispatch/march speed, -0.25 `admin_load`, +0.20 `trade_volume`; straight cambered stone or rammed-earth highways link horse-changing relay inns.

53. **`watermills_mechanical_engineering`** — *Watermills & Classical Mechanical Engineering* (`tech`, `readiness`)
    - **Prerequisites:** `canal_irrigation`, `wheel_and_chariot` *(plus `iron_smelting` OR `african_iron_metallurgy`)*
    - **Wikipedia:** [Watermill](https://en.wikipedia.org/wiki/Watermill) (primary), [Antikythera mechanism](https://en.wikipedia.org/wiki/Antikythera_mechanism), [Zhang Heng](https://en.wikipedia.org/wiki/Zhang_Heng), [Archimedes' screw](https://en.wikipedia.org/wiki/Archimedes%27_screw)
    - **Global Origins:** Mediterranean/Europe (Hellenistic/Roman Barbegal, Archimedes, Antikythera, `c. 250 BCE–200 CE`), East Asia (Du Shi water-bellows & Zhang Heng seismoscope, `c. 31–150 CE`).
    - **Simulation & Visuals:** +35% flour/iron output per worker, boosts `scholar_leisure`; spinning timber waterwheels power millstones, bellows, and bronze observatory gearwork.

54. **`papermaking_writing_media`** — *Papermaking & Divergent Writing Media* (`tech`, **`need`** — triggered by `admin_load >= 0.75` & bamboo/papyrus cost)
    - **Prerequisites:** `weaving_and_sericulture`, `lunar_calendars_and_tokens` *(capability: `recordkeeping_capable`)*
    - **Wikipedia:** [History of paper](https://en.wikipedia.org/wiki/History_of_paper) (primary), [Cai Lun](https://en.wikipedia.org/wiki/Cai_Lun), [Bamboo and wooden slips](https://en.wikipedia.org/wiki/Bamboo_and_wooden_slips), [Parchment](https://en.wikipedia.org/wiki/Parchment)
    - **Global Origins:** East Asia (Han China & Cai Lun, `c. 2nd c. BCE–105 CE`), Near East (Pergamene parchment vs. papyrus, `c. 2nd c. BCE–300 CE`).
    - **Simulation & Visuals:** +0.15 `literacy`, -0.20 `admin_load`; paper-pulping vat workshops plaster wet mulberry/hemp sheets on sunlit drying walls.

55. **`lodestone_magnetic_compass`** — *Lodestone & Early Magnetic Compass* (`tech`, `readiness`)
    - **Prerequisites:** `shaft_and_opencast_mining`, `priesthood_and_calendars` *(capability: `early_metallurgy_capable`)*
    - **Wikipedia:** [History of the compass](https://en.wikipedia.org/wiki/History_of_the_compass) (primary), [Lodestone](https://en.wikipedia.org/wiki/Lodestone)
    - **Global Origins:** East Asia (Han China *si nan*, `c. 200 BCE–100 CE`).
    - **Simulation & Visuals:** +20% expedition survival, +15% urban alignment; geomantic surveying pavilions align cardinal avenues using carved lodestone spoons on bronze plates.

56a. **`wootz_crucible_steel`** — *Wootz & Crucible Steelmaking* (`tech`, `readiness`, Branch: `iron_steel_methods`)
    - **Prerequisites:** `shaft_and_opencast_mining`, `bloomery_wrought_iron` OR `african_iron_metallurgy`
    - **Wikipedia:** [Wootz steel](https://en.wikipedia.org/wiki/Wootz_steel) (primary), [Crucible steel](https://en.wikipedia.org/wiki/Crucible_steel), [Kodumanal](https://en.wikipedia.org/wiki/Kodumanal)
    - **Global Origins:** South Asia (Sangam South India & Sri Lanka, `c. 300 BCE–300 CE`).
    - **Simulation & Visuals:** +0.12 `trade_volume`, +25% elite blade quality; monsoon-wind crucible furnace batteries glow beside vitrified crucible mounds.

56b. **`glassblowing`** — *Free-Blown & Mold-Blown Glassmaking* (`tech`, `readiness`)
    - **Prerequisites:** `long_distance_barter` *(capabilities: `craft_and_textile_capable`, `food_preservation_capable`)*
    - **Wikipedia:** [Glassblowing](https://en.wikipedia.org/wiki/Glassblowing) (primary), [History of glass](https://en.wikipedia.org/wiki/History_of_glass), [Roman glass](https://en.wikipedia.org/wiki/Roman_glass)
    - **Global Origins:** Near East (Levantine Coast & Egypt, `c. 50 BCE–200 CE`), Mediterranean/Europe (Roman Empire, `c. 1–400 CE`).
    - **Simulation & Visuals:** +0.10 `health_sanitation`, +0.10 `trade_volume`; domed beehive glass furnaces glow beside annealing ovens and cullet yards.

57. **`positional_decimal_zero`** — *Positional Notation & Concept of Zero* (`tech`, `readiness`)
    - **Prerequisites:** `lunar_calendars_and_tokens`, `priesthood_and_calendars` *(capability: `recordkeeping_capable`)*
    - **Wikipedia:** [Hindu–Arabic numeral system](https://en.wikipedia.org/wiki/Hindu%E2%80%93Arabic_numeral_system) (primary), [0](https://en.wikipedia.org/wiki/0), [Maya numerals](https://en.wikipedia.org/wiki/Maya_numerals)
    - **Global Origins:** South Asia (Kushan/Gupta base-10 positional system & zero, `c. 1st–5th c. CE`), Americas (Maya base-20 shell-glyph zero, `c. 36 BCE–500 CE`).
    - **Simulation & Visuals:** -0.20 `admin_load`, +25% astronomical speed; scholars compute on sand-dusted *patiganita* boards and carve Maya dot-bar-shell stelae.

58a. **`classical_geometry_and_astronomy`** — *Axiomatic Geometry, Algorithmic Math & Mathematical Astronomy* (`tech`, `readiness`)
    - **Prerequisites:** `priesthood_and_calendars` *(capabilities: `recordkeeping_capable`, `axial_ethics_capable`)*
    - **Wikipedia:** [Euclid's Elements](https://en.wikipedia.org/wiki/Euclid%27s_Elements) (primary), [Almagest](https://en.wikipedia.org/wiki/Almagest), [The Nine Chapters on the Mathematical Art](https://en.wikipedia.org/wiki/The_Nine_Chapters_on_the_Mathematical_Art), [Chinese astronomy](https://en.wikipedia.org/wiki/Chinese_astronomy)
    - **Global Origins:** Mediterranean/Europe (Hellenistic Alexandria, `c. 300 BCE–200 CE`), East Asia (Han *Nine Chapters* & equatorial sky archives, `c. 200 BCE–300 CE`).
    - **Simulation & Visuals:** +20% research speed, +0.10 `scholar_leisure`; observatory courts feature bronze armillary spheres, sundials, and sand-board geometry lessons.

58b. **`empirical_medicine_and_surgery`** — *Empirical Medicine, Surgery & Clinical Canons* (`tech`, `readiness`)
    - **Prerequisites:** `priesthood_and_calendars` *(capabilities: `recordkeeping_capable`, `urban_water_capable`)*
    - **Wikipedia:** [History of medicine](https://en.wikipedia.org/wiki/History_of_medicine) (primary), [Hippocratic Corpus](https://en.wikipedia.org/wiki/Hippocratic_Corpus), [Sushruta Samhita](https://en.wikipedia.org/wiki/Sushruta_Samhita), [Huangdi Neijing](https://en.wikipedia.org/wiki/Huangdi_Neijing), [Galen](https://en.wikipedia.org/wiki/Galen)
    - **Global Origins:** South Asia (*Sushruta Samhita*, `c. 500 BCE–200 CE`), Mediterranean/Europe (Hippocrates, Galen, Roman *valetudinaria*), East Asia (*Huangdi Neijing*).
    - **Simulation & Visuals:** +0.18 `health_sanitation`, -30% epidemic mortality; medicinal herb gardens and surgical clinics tend patients with bronze instrument kits.

59. **`persian_satrapy_governance`** — *Persian Satrapy & Federal Tolerance Governance* (`society`, **`need`** — triggered by multi-ethnic empire `social_cohesion < 0.50`, Branch: `imperial_governance`)
    - **Prerequisites:** `imperial_roads_postal_relay`, `standardized_coinage`, `zoroastrian_ethics`
    - **Wikipedia:** [Satrap](https://en.wikipedia.org/wiki/Satrap) (primary), [Cyrus Cylinder](https://en.wikipedia.org/wiki/Cyrus_Cylinder), [Achaemenid Empire](https://en.wikipedia.org/wiki/Achaemenid_Empire)
    - **Global Origins:** Near East (Achaemenid Empire, `c. 550–330 BCE`).
    - **Simulation & Visuals:** -45% province revolt risk (+0.20 `social_cohesion`), +25% tribute predictability; columned Apadana audience halls and paradise gardens host diverse provincial envoys.

60. **`roman_law_republic_democracy`** — *Citizen Assemblies, Republic & Codified Roman Law* (`society`, **`need`** — triggered by class conflict `social_cohesion < 0.45`, Branch: `imperial_governance`)
    - **Prerequisites:** `codified_law`, `alphabetic_writing`, `greek_presocratic_philosophy`
    - **Wikipedia:** [Roman law](https://en.wikipedia.org/wiki/Roman_law) (primary), [Twelve Tables](https://en.wikipedia.org/wiki/Twelve_Tables), [Athenian democracy](https://en.wikipedia.org/wiki/Athenian_democracy), [Roman Republic](https://en.wikipedia.org/wiki/Roman_Republic)
    - **Global Origins:** Mediterranean/Europe (Classical Athens & Roman Republic/Empire, `c. 509 BCE–200 CE`).
    - **Simulation & Visuals:** +30% contract trust, +0.20 `social_cohesion`; colonnaded Forums and Pnyx terraces display bronze Twelve Tables while jurors cast ballot disks.

61. **`mauryan_statecraft_ashoka_dhamma`** — *Mauryan Statecraft & Ashoka's Dhamma Welfare* (`society`, `readiness`, Branch: `imperial_governance`)
    - **Prerequisites:** `indian_axial_philosophy`, `iron_smelting`, `taxation_and_granaries`
    - **Wikipedia:** [Edicts of Ashoka](https://en.wikipedia.org/wiki/Edicts_of_Ashoka) (primary), [Arthashastra](https://en.wikipedia.org/wiki/Arthashastra), [Maurya Empire](https://en.wikipedia.org/wiki/Maurya_Empire)
    - **Global Origins:** South Asia (Maurya Empire, `c. 320–185 BCE`).
    - **Simulation & Visuals:** +0.15 `health_sanitation`, -35% sectarian strife (+0.20 `social_cohesion`); sandstone Ashokan lion-capital pillars stand along shaded highways beside rest-houses and clinics.

62. **`imperial_civil_service_china`** — *Imperial Civil Service & Meritocratic Bureaucracy* (`society`, **`need`** — triggered by `admin_load >= 0.85` replacing feudal nobility, Branch: `imperial_governance`)
    - **Prerequisites:** `chinese_axial_philosophy`, `taxation_and_granaries`, `codified_law`
    - **Wikipedia:** [Imperial examination](https://en.wikipedia.org/wiki/Imperial_examination) (primary), [Taixue](https://en.wikipedia.org/wiki/Taixue), [Xiaolian](https://en.wikipedia.org/wiki/Xiaolian), [Legalism (Chinese philosophy)](https://en.wikipedia.org/wiki/Legalism_(Chinese_philosophy))
    - **Global Origins:** East Asia (Qin Legalist commanderies & Han Taixue/Xiaolian, `c. 221 BCE–220 CE`).
    - **Simulation & Visuals:** -0.30 `admin_load`, -40% regional warlordism; Han Taixue lecture halls with Xiping Stone Classics and magistrate *yamen* courtyards train scholar-officials.

63. **`libraries_academies_higher_learning`** — *Libraries, Academies & Higher Learning* (`society`, `readiness`)
    - **Prerequisites:** `taxation_and_granaries`, `priesthood_and_calendars` *(capabilities: `axial_ethics_capable`, `recordkeeping_capable`; requires `literacy >= 0.22` & `scholar_leisure >= 0.38`)*
    - **Wikipedia:** [Library of Alexandria](https://en.wikipedia.org/wiki/Library_of_Alexandria) (primary), [Nalanda Mahavihara](https://en.wikipedia.org/wiki/Nalanda_Mahavihara), [Taxila](https://en.wikipedia.org/wiki/Taxila), [Platonic Academy](https://en.wikipedia.org/wiki/Platonic_Academy)
    - **Global Origins:** Africa (Ptolemaic Alexandria, `c. 285 BCE–300 CE`), South Asia (Taxila & Gupta Nalanda, `c. 500 BCE–500 CE`), Mediterranean/Europe (Platonic Academy, `c. 387 BCE–500 CE`).
    - **Simulation & Visuals:** +40% science research speed, +0.15 `literacy` & `scholar_leisure`; Alexandrian colonnades and Nalanda multi-story monastic quads house scroll racks and translation teams.

64. **`intercontinental_trade_networks`** — *Silk Road & Indian Ocean Monsoon Trade Networks* (`society`, `readiness`)
    - **Prerequisites:** `imperial_roads_postal_relay`, `sail_and_river_shipping`, `standardized_coinage`
    - **Wikipedia:** [Silk Road](https://en.wikipedia.org/wiki/Silk_Road) (primary), [Indian Ocean trade](https://en.wikipedia.org/wiki/Indian_Ocean_trade), [Periplus of the Erythraean Sea](https://en.wikipedia.org/wiki/Periplus_of_the_Erythraean_Sea)
    - **Global Origins:** East Asia (Han Silk Road, `c. 138 BCE–500 CE`), South Asia (Satavahana/Tamil monsoon ports, `c. 200 BCE–500 CE`), Near East (Parthian/Red Sea emporia, `c. 200 BCE–500 CE`).
    - **Simulation & Visuals:** +0.30 `trade_volume`, +25% cross-regional crop/tech diffusion; oasis caravanserais and spice-port lighthouses receive Bactrian camel caravans and monsoon ships.

65. **`aksumite_kushite_african_trade_states`** — *Nubian (Kush) & Aksumite Statecraft and Trade* (`society`, `readiness`, Branch: `imperial_governance`)
    - **Prerequisites:** `african_iron_metallurgy`, `intercontinental_trade_networks`
    - **Wikipedia:** [Kingdom of Aksum](https://en.wikipedia.org/wiki/Kingdom_of_Aksum) (primary), [Kingdom of Kush](https://en.wikipedia.org/wiki/Kingdom_of_Kush), [Geʽez script](https://en.wikipedia.org/wiki/Ge%CA%BDez_script)
    - **Global Origins:** Africa (Meroë & Horn of Africa, `c. 300 BCE–500 CE`).
    - **Simulation & Visuals:** +35% Red Sea tariff income, +0.12 `literacy` via Geʽez abugida; monolithic Aksumite stelae, steep Meroitic pyramids, and Adulis coral-stone wharves anchor Red Sea trade.

66. **`mesoamerican_calendrics_urbanism`** — *Mesoamerican Calendrics & Monumental Urbanism* (`society`, `readiness`)
    - **Prerequisites:** `plant_domestication`, `brickmaking_and_monuments`, `positional_decimal_zero`
    - **Wikipedia:** [Mesoamerican Long Count calendar](https://en.wikipedia.org/wiki/Mesoamerican_Long_Count_calendar) (primary), [Maya calendar](https://en.wikipedia.org/wiki/Maya_calendar), [Teotihuacan](https://en.wikipedia.org/wiki/Teotihuacan)
    - **Global Origins:** Americas (Teotihuacan, Classic Maya & Zapotec polities, `c. 200 BCE–500 CE`).
    - **Simulation & Visuals:** +30% urban housing density, +25% planting synchronization; stuccoed grid apartment compounds, stepped pyramids, ballcourts, and Long Count stelae line ceremonial avenues.

67. **`urban_sanitation_welfare_granaries`** — *Urban Sanitation, Grain Doles & Ever-Normal Granaries* (`society`, **`need`** — triggered by `population >= 100,000` & famine/sewage crisis, Branch: `urban_sanitation`)
    - **Prerequisites:** `urban_grid_and_drainage`, `taxation_and_granaries`
    - **Wikipedia:** [Sanitation in ancient Rome](https://en.wikipedia.org/wiki/Sanitation_in_ancient_Rome) (primary), [Cura annonae](https://en.wikipedia.org/wiki/Cura_annonae), [Buffer stock scheme](https://en.wikipedia.org/wiki/Buffer_stock_scheme)
    - **Global Origins:** Mediterranean/Europe (Roman Cloaca Maxima & *Cura annonae*, `c. 123 BCE–300 CE`), East Asia (Han Ever-Normal Granaries, `c. 54 BCE–200 CE`).
    - **Simulation & Visuals:** -30% bread-riot/famine risk, +0.20 `health_sanitation`, +25% megacity cap; vaulted sewers, public *thermae*, port *horrea*, and Ever-Normal Granary compounds stabilize megacities.

---

## 5. Non-Western & Divergent Playthrough Paths

WikiTree treats non-Western innovations as primary architectural paths rather than cosmetic reskins:

1. **East Asian River-Valley Empire (Yellow & Yangtze Basins):**
   - *Era 1–2:* Late Paleolithic pottery (`Xianren Cave`) precedes farming; `plant_domestication` centers on wetland rice & northern millet, paired with `weaving_and_sericulture` (Jiahu silk `6,500 BCE`), Hemudu timber wells, and Banpo council halls.
   - *Era 3–4:* `bronze_metallurgy` unlocks piece-mold ritual bronzes alongside `oracle_bone_script` and *hangtu* rammed-earth walls (`brickmaking_and_monuments`). In Era 4, `cast_iron_and_blast_furnace` (~5th c. BCE) delivers liquid cast iron 1,800 years before Europe, paired with `chinese_axial_philosophy`.
   - *Era 5:* Flood pressure triggers `dujiangyan_chinese_agritech` (damless levees, iron seed drills, wheelbarrows); bureaucracy pressure triggers `papermaking_writing_media` (Cai Lun) and `imperial_civil_service_china` (*Taixue*/*Xiaolian*), culminating in `lodestone_magnetic_compass`, `watermills_mechanical_engineering` (Zhang Heng / Du Shi), and `urban_sanitation_welfare_granaries` (Ever-Normal Granary).

2. **South Asian Indus-to-Gupta Civilization:**
   - *Era 2–3:* `animal_domestication` (Mehrgarh zebu cattle) and `weaving_and_sericulture` (early cotton) feed Era 3 `sail_and_river_shipping` (Lothal dockyard) and the signature Era 3 Need node `urban_grid_and_drainage` (Mohenjo-daro covered brick sewers and Great Bath ~2,600 BCE).
   - *Era 4–5:* `iron_smelting` in the Ganges basin powers `indian_axial_philosophy` (*Śramaṇa*, Buddhism, Jainism, Upanishads) and `standardized_coinage` (*karshapana*), unlocking `mauryan_statecraft_ashoka_dhamma` (*Arthashastra* + Ashokan welfare pillars), `wootz_crucible_steel`, `positional_decimal_zero` (base-10 & zero), `empirical_medicine_and_surgery` (*Sushruta Samhita*), and international residential universities (`Nalanda Mahavihara` & `Taxila`).

3. **African Iron-to-Red-Sea Crossroads (Nok, Kush & Aksum):**
   - *Era 2–3:* `lunar_calendars_and_tokens` (Ishango bone & Nabta Playa) and `pastoral_transhumance` transition directly into `african_iron_metallurgy` (`need`-triggered forest/savanna clearing without requiring a Bronze Age tin network).
   - *Era 4–5:* High-heat `bloomery_wrought_iron` (Nok/Urewe/Meroë) connects into `intercontinental_trade_networks` and `aksumite_kushite_african_trade_states`, featuring Meroitic pyramids, Adulis coral-stone ports, gold coinage, and the indigenous `Geʽez script`.

4. **Americas High-Altitude & Lake-Basin Civilizations (Andes & Mesoamerica):**
   - *Era 2–3:* `plant_domestication` (maize, squash, potato) and `animal_domestication` (llamas/alpacas) feed `andean_quipu_and_ayllu` (Caral–Supe tactile base-10 knot accounting and *ayllu* reciprocity without clay/papyrus or coined money).
   - *Era 5:* Steep mountain/desert ecology triggers `andean_terracing_puquios` (*andenes* + Nazca *puquios*) while lake-basin density triggers `chinampa_raised_fields`, converging with `positional_decimal_zero` (Maya vigesimal shell-zero) and `mesoamerican_calendrics_urbanism` (Teotihuacan apartment grids & Maya Long Count).

---

## 6. Wikipedia Quiz Integration Notes

### Wikimedia API Pipeline (Browser-Friendly, Zero Redirects)
- **Build-Time Canonicalization:** Resolve every title via `https://en.wikipedia.org/w/api.php?action=query&titles={Title}&redirects=1&prop=info|pageprops&inprop=url&format=json&formatversion=2&origin=*` and store canonical URLs (never redirect wrappers).
- **In-Game Card Preview:** `GET https://en.wikipedia.org/api/rest_v1/page/summary/{Canonical_Title}` (native CORS support) provides title, lead extract, and thumbnail.
- **Full Reader Mode:** Use MediaWiki Action API (`action=parse&prop=sections` and `action=query&prop=extracts&explaintext=1&origin=*`) with edge caching keyed by `(pageid, revid)`. *(Avoid legacy RESTBase `/page/mobile-sections/`, which is deprecated.)*

### 3–5 Question Unlock Quiz Design
- **Length & Pass Threshold:** **3 questions** (`>= 2/3` to pass) for Eras 1–2; **4–5 questions** (`>= 3/4` or `4/5`) for Eras 3–5.
- **Zero-Punishment Retry:** Missed questions highlight the exact article section explaining the concept and draw fresh items from a 6–8 question pool to prevent brute-force guessing.
- **Three Mandatory Archetypes:**
  1. **Core Mechanism ("How does it work?"):** e.g., why bloomeries produce a solid iron bloom while Chinese blast furnaces pour liquid cast iron.
  2. **Historical / Regional Origin ("Where & why did it emerge?"):** e.g., independent crop domestication centers or Indus covered street drainage.
  3. **Societal Consequence ("What problem did it solve or create?"):** directly ties Wikipedia reading to the game's `readiness`/`need` feedback loop (e.g., how farming surplus raised density and necessitated wells and granary tokens).
- **Anti-Trivia Rule:** Never test arbitrary dates or obscure names; every question must be answerable from the article's lead and core conceptual sections.
- **Cultural Exchange Bonus:** Reading a `regional_variant` article (e.g., `Qanat`, `Quipu`, `Sanitation of the Indus Valley Civilisation`, `History of metallurgy in China`) and answering 1 comparative question grants a region-tuned simulation buff and cosmetic architectural skin in the isometric city.
