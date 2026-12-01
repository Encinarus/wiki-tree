import type {
  ArchetypeId,
  BilateralRelation,
  BiomeId,
  CapabilityId,
  CulturalTrackId,
  GameSpeed,
  RegionTile,
  ResourceId,
  SimClockState,
  SimEventLog,
  SimSnapshot,
  SimulatorConfig,
  SocietyState,
  TileRenderBuffers,
  TradeRouteSnapshot,
  TreeDataset,
} from '../types/game.ts';
import {
  buildEvalEnv,
  evaluateAllNodes,
  evaluateEraCriteria,
} from './affordanceEngine.ts';
import { nextRand } from './prng.ts';
import { generateProceduralWorld } from './worldGen.ts';

const BIOME_ORDER: BiomeId[] = [
  'river_floodplain',
  'temperate_woodland',
  'arid_piedmont',
  'grassland_steppe',
  'high_mountain_puna',
  'shallow_lake_wetland',
  'tropical_forest',
  'tropical_savanna',
  'coastal_archipelago',
  'cold_tundra_boreal',
  'hyper_arid_desert',
];
const BIOME_INDEX = Object.fromEntries(BIOME_ORDER.map((b, i) => [b, i])) as Record<BiomeId, number>;

const CULTURAL_NAME_SETS: Record<CulturalTrackId, string[]> = {
  universal: ['Valley Confederacy', 'River Hearth Kin', 'Steppe Folk'],
  east_asia_timber_hangtu: ['Shang-Wei Basin', 'Shu Hydraulic League', 'Han Central Plains'],
  south_asia_fired_brick: ['Indus Brick Federation', 'Magadha Sangha', 'Tamraparni Guilds'],
  near_east_mudbrick: ['Sumer Canal States', 'Qanat Highland Realm', 'Achaemenid Satrapy'],
  african_laterite_stone: ['Nok Iron Kingdom', 'Kushite Meroe', 'Aksumite Red Sea League'],
  mediterranean_ashlar: ['Aegean Polis League', 'Thalassocratic Rhodes', 'Italic Republic'],
  andean_dry_stone: ['Altiplano Ayllu League', 'Andenes Confederation', 'Chavin Stone Sanctuary'],
  mesoamerican_stucco: ['Chinampa Lake Basin', 'Stucco Metropolis', 'Petén Long-Count Cities'],
};

const NODE_TO_ASSET: Record<string, { assetId: string; prominence: number; track?: CulturalTrackId }> = {
  controlled_fire: { assetId: 'house_paleolithic_lean_to_hearth', prominence: 18 },
  bone_needles_clothing: { assetId: 'house_cold_hide_rack_shelter', prominence: 20 },
  cave_art_and_ritual: { assetId: 'civ_cave_sanctuary_burial_mound', prominence: 28 },
  broad_spectrum_and_storage: { assetId: 'house_village_elevated_granary', prominence: 22 },
  plant_domestication: { assetId: 'agri_hand_hoed_garden_plot', prominence: 30 },
  animal_domestication: { assetId: 'agri_livestock_wattle_pen', prominence: 32 },
  pastoral_transhumance: { assetId: 'agri_pastoral_transhumance_camp', prominence: 36 },
  pottery_ceramics: { assetId: 'ind_pottery_pit_kiln_yard', prominence: 34 },
  permanent_housing_granaries: { assetId: 'house_mudbrick_stilt_dwelling', prominence: 40 },
  weaving_and_sericulture: { assetId: 'ind_weaving_veranda_silkworm_shed', prominence: 34 },
  wells_and_sanitation: { assetId: 'house_lined_well_sanitation_pit', prominence: 38 },
  village_councils: { assetId: 'civ_village_council_longhouse', prominence: 45 },
  long_distance_barter: { assetId: 'civ_barter_plaza_gatehouse', prominence: 42 },
  megalithic_ritual_centers: { assetId: 'civ_megalithic_stone_circle', prominence: 55 },
  lunar_calendars_and_tokens: { assetId: 'civ_lunar_solar_sighting_post', prominence: 42 },
  chiefdoms_and_specialization: { assetId: 'house_palisade_and_chieftain_hall', prominence: 52 },
  bronze_metallurgy: { assetId: 'ind_bronze_domed_foundry', prominence: 58 },
  african_iron_metallurgy: { assetId: 'ind_african_clay_shaft_furnace', prominence: 62, track: 'african_laterite_stone' },
  canal_irrigation: { assetId: 'agri_river_canal_irrigation', prominence: 65 },
  ox_drawn_plow: { assetId: 'agri_ox_ard_plowed_field', prominence: 64 },
  sail_and_river_shipping: { assetId: 'ind_river_harbor_dock_lighthouse', prominence: 66 },
  shaft_and_opencast_mining: { assetId: 'res_terraced_opencast_mine', prominence: 68 },
  brickmaking_and_monuments: { assetId: 'civ_ziggurat_pyramid_temple_platform', prominence: 82 },
  urban_grid_and_drainage: { assetId: 'house_indus_courtyard_covered_sewer', prominence: 76, track: 'south_asia_fired_brick' },
  cuneiform_and_hieroglyphs: { assetId: 'civ_edubba_oracle_bone_hall', prominence: 64, track: 'near_east_mudbrick' },
  oracle_bone_script: { assetId: 'civ_edubba_oracle_bone_hall', prominence: 66, track: 'east_asia_timber_hangtu' },
  andean_quipu_and_ayllu: { assetId: 'civ_andean_quipu_qullqa_plaza', prominence: 68, track: 'andean_dry_stone' },
  codified_law: { assetId: 'civ_basalt_law_stela_courthouse', prominence: 74, track: 'near_east_mudbrick' },
  taxation_and_granaries: { assetId: 'house_state_silo_horrea_granary', prominence: 70 },
  iron_smelting: { assetId: 'ind_charcoal_burning_mound', prominence: 62 },
  bloomery_wrought_iron: { assetId: 'ind_bloomery_blacksmith_smithy', prominence: 65 },
  cast_iron_and_blast_furnace: { assetId: 'ind_han_blast_furnace_complex', prominence: 84, track: 'east_asia_timber_hangtu' },
  iron_weaponry_and_fortifications: { assetId: 'civ_crenellated_fort_arsenal', prominence: 80 },
  qanat_underground_aqueducts: { assetId: 'agri_qanat_oasis_plot', prominence: 78, track: 'near_east_mudbrick' },
  standardized_coinage: { assetId: 'civ_state_mint_bazaar_arcade', prominence: 74 },
  chinese_axial_philosophy: { assetId: 'civ_axial_stoa_vihara_fire_academy', prominence: 80, track: 'east_asia_timber_hangtu' },
  indian_axial_philosophy: { assetId: 'civ_axial_stoa_vihara_fire_academy', prominence: 80, track: 'south_asia_fired_brick' },
  zoroastrian_ethics: { assetId: 'civ_axial_stoa_vihara_fire_academy', prominence: 80, track: 'near_east_mudbrick' },
  greek_presocratic_philosophy: { assetId: 'civ_axial_stoa_vihara_fire_academy', prominence: 80, track: 'mediterranean_ashlar' },
  roman_concrete_aqueducts: { assetId: 'ind_roman_arch_aqueduct_spline', prominence: 88, track: 'mediterranean_ashlar' },
  dujiangyan_chinese_agritech: { assetId: 'agri_dujiangyan_fishmouth_weir', prominence: 88, track: 'east_asia_timber_hangtu' },
  andean_terracing_puquios: { assetId: 'agri_andean_andenes_terraces', prominence: 88, track: 'andean_dry_stone' },
  chinampa_raised_fields: { assetId: 'agri_chinampa_raised_islands', prominence: 86, track: 'mesoamerican_stucco' },
  imperial_roads_postal_relay: { assetId: 'ind_postal_relay_waystation', prominence: 76 },
  watermills_mechanical_engineering: { assetId: 'ind_watermill_flume_gearhouse', prominence: 82 },
  papermaking_writing_media: { assetId: 'ind_papermaking_vat_drying_wall', prominence: 75, track: 'east_asia_timber_hangtu' },
  lodestone_magnetic_compass: { assetId: 'civ_geomantic_compass_valetudinarium', prominence: 76, track: 'east_asia_timber_hangtu' },
  wootz_crucible_steel: { assetId: 'ind_wootz_crucible_steel_furnace', prominence: 82, track: 'south_asia_fired_brick' },
  glassblowing: { assetId: 'ind_domed_glassblowing_workshop', prominence: 76, track: 'mediterranean_ashlar' },
  empirical_medicine_and_surgery: { assetId: 'agri_medicinal_botanical_garden', prominence: 76 },
  persian_satrapy_governance: { assetId: 'civ_persian_apadana_pairidaeza', prominence: 94, track: 'near_east_mudbrick' },
  roman_law_republic_democracy: { assetId: 'civ_roman_forum_pnyx_curia', prominence: 94, track: 'mediterranean_ashlar' },
  mauryan_statecraft_ashoka_dhamma: { assetId: 'civ_ashokan_pillar_dharmashala', prominence: 94, track: 'south_asia_fired_brick' },
  imperial_civil_service_china: { assetId: 'civ_han_taixue_yamen_courtyard', prominence: 95, track: 'east_asia_timber_hangtu' },
  libraries_academies_higher_learning: { assetId: 'civ_great_library_nalanda_complex', prominence: 100 },
  intercontinental_trade_networks: { assetId: 'civ_oasis_caravanserai_customs', prominence: 88 },
  aksumite_kushite_african_trade_states: { assetId: 'civ_aksumite_stela_meroitic_pyramid', prominence: 94, track: 'african_laterite_stone' },
  mesoamerican_calendrics_urbanism: { assetId: 'civ_long_count_plaza_observatory', prominence: 96, track: 'mesoamerican_stucco' },
  urban_sanitation_welfare_granaries: { assetId: 'house_roman_insula_thermae', prominence: 92, track: 'mediterranean_ashlar' },
};

function defaultCulturalTrack(archId: ArchetypeId): CulturalTrackId {
  switch (archId) {
    case 'river_floodplain_cradle': return 'near_east_mudbrick';
    case 'timber_poor_arid_piedmont': return 'near_east_mudbrick';
    case 'clay_poor_highland_puna': return 'andean_dry_stone';
    case 'no_draft_animal_lake_basin': return 'mesoamerican_stucco';
    case 'tin_scarce_tropical_iron_forest': return 'african_laterite_stone';
    case 'coastal_archipelago': return 'mediterranean_ashlar';
  }
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export class SimEngine {
  readonly tree: TreeDataset;
  readonly config: SimulatorConfig;
  seed = 202604;
  prngState = 202604;
  tick = 0;
  historicalYear = -35000;
  clockState: SimClockState = 'LIVE_SIM';
  speed: GameSpeed = 1;
  eraTransitionPending: number | null = null;
  activeCrisisHold: { title: string; detail: string; suggestedNodeId: string } | null = null;
  lastCrisisHoldTick = -99;
  lastPlayerUnlockTick = 0;

  width = 64;
  height = 48;
  tiles: RegionTile[] = [];
  societies: SocietyState[] = [];
  relations: Map<string, BilateralRelation> = new Map();
  discoveryProgress: Record<string, Record<string, number>> = {};
  events: SimEventLog[] = [];
  lastTickMs = 0;

  constructor(tree: TreeDataset, config: SimulatorConfig) {
    this.tree = tree;
    this.config = config;
  }

  initWorld(seed: number, archetypeId: ArchetypeId, speed: GameSpeed = 1): SimSnapshot {
    this.seed = seed >>> 0;
    this.prngState = (seed ^ 0x9e3779b9) >>> 0;
    this.tick = 0;
    this.historicalYear = -35000;
    this.clockState = 'LIVE_SIM';
    this.speed = speed;
    this.eraTransitionPending = null;
    this.activeCrisisHold = null;
    this.lastCrisisHoldTick = -99;
    this.lastPlayerUnlockTick = 0;
    this.relations.clear();
    this.discoveryProgress = {};
    this.events = [];

    const stateRef = { prngState: this.prngState };
    const world = generateProceduralWorld(this.seed, archetypeId, this.config, stateRef);
    this.prngState = stateRef.prngState;
    this.width = world.width;
    this.height = world.height;
    this.tiles = world.tiles;

    const pIdx = world.archetypeHomes[archetypeId];
    const pTrack = defaultCulturalTrack(archetypeId);
    const player = this.createSociety('player', 'Your Civilization', true, archetypeId, pIdx, pTrack, 1.0);
    this.societies = [player];

    world.aiSeeds.forEach((ai, i) => {
      const track = defaultCulturalTrack(ai.archetypeId);
      const names = CULTURAL_NAME_SETS[track] || CULTURAL_NAME_SETS.universal;
      const aiName = `${names[i % names.length]} #${i + 1}`;
      const pace = 0.85 + 0.35 * nextRand(stateRef);
      const s = this.createSociety(`ai_${i}`, aiName, false, ai.archetypeId, ai.tileIdx, track, pace);
      // Slight stagger so neighboring societies have authentic early differences
      if (i % 3 === 0) {
        this.applyNodeUnlock(s, 'stone_tools_oldowan_acheulean', false, true);
      }
      this.societies.push(s);
    });
    this.prngState = stateRef.prngState;

    // Initial evaluation so Era 1 Wikipedia articles are immediately clickable on tick 0!
    this.stageProductionAndMetrics();
    this.stageTerritoryAndContact();
    this.stageEligibilityEval();

    this.pushEvent('info', 'Band Settled on Procedural Continent', `Started in ${this.tiles[pIdx].biome.replace(/_/g, ' ')} with seed #${this.seed}. Open the Tech Tree to read Wikipedia and advance!`);
    return this.buildSnapshot();
  }

  private createSociety(
    id: string,
    name: string,
    isPlayer: boolean,
    archetypeId: ArchetypeId,
    capitalTileIdx: number,
    culturalTrack: CulturalTrackId,
    paceTrait: number
  ): SocietyState {
    this.tiles[capitalTileIdx].ownerSocietyId = id;
    return {
      id,
      name,
      isPlayer,
      archetypeId,
      capitalTileIdx,
      controlledTileIndices: [capitalTileIdx],
      era: 1,
      eraScore: 1.0,
      eraSustainedTicks: 0,
      culturalTrack,
      unlockedNodes: [],
      syncreticNodes: [],
      capabilities: [],
      metrics: {
        population: 22,
        density: 0.42,
        food_surplus: 0.18,
        health_sanitation: 0.62,
        social_cohesion: 0.64,
        admin_load: 0.18,
        literacy: 0.0,
        scholar_leisure: 0.14,
        trade_volume: 0.05,
        resource_pressure: 0.14,
      },
      carryingCapacity: 48,
      activeCrises: [],
      importedInputs: {},
      endemicPathogenLoad: 0.08,
      pathogenResistance: 0.15,
      outbreakTicksRemaining: 0,
      tributaryOverlordId: null,
      paceTrait,
      diffusionExposure: {},
      eligibilityCache: {},
      landmarks: [
        {
          id: `${id}_hearth_0`,
          assetId: 'house_paleolithic_lean_to_hearth',
          nodeId: 'stone_tools_oldowan_acheulean',
          macroTileIdx: capitalTileIdx,
          worldX_m: (this.tiles[capitalTileIdx].x + 0.5) * 10000,
          worldY_m: (this.tiles[capitalTileIdx].y + 0.5) * 10000,
          createdEra: 1,
          prominence: 25,
          culturalTrack,
        },
      ],
      activeThreats: [],
      scoreHistory: [{ tick: 0, pop: 22, nodes: 0, era: 1 }],
      capstoneAchieved: false,
    };
  }

  formatYear(year: number): string {
    if (year < -10000) return `~${Math.abs(Math.round(year / 100) * 100).toLocaleString()} BCE`;
    if (year < 0) return `~${Math.abs(Math.round(year)).toLocaleString()} BCE`;
    return `${Math.round(year)} CE`;
  }

  private pushEvent(kind: SimEventLog['kind'], title: string, detail: string, nodeId?: string): void {
    this.events.unshift({
      id: `ev_${this.tick}_${this.events.length}_${title.slice(0, 8)}`,
      tick: this.tick,
      yearLabel: this.formatYear(this.historicalYear),
      kind,
      title,
      detail,
      nodeId,
    });
    if (this.events.length > 40) this.events.length = 40;
  }

  stepTicks(count = 1): SimSnapshot {
    for (let k = 0; k < count; k++) {
      this.runOneTick();
    }
    return this.buildSnapshot();
  }

  private runOneTick(): void {
    const t0 = performance.now();
    this.tick++;
    const player = this.societies[0];
    const yrStep = Number(this.config.interaction_rules.reading_pace_and_rubber_banding.historical_years_per_tick[String(player.era)] ?? 100);
    this.historicalYear += yrStep;
    const eraCaps: Record<number, number> = { 1: -10200, 2: -3400, 3: -1250, 4: -520, 5: 500 };
    if (this.historicalYear > (eraCaps[player.era] ?? 500)) {
      this.historicalYear = eraCaps[player.era] ?? 500;
    }
    if (player.era >= 2 && this.historicalYear < -9800) {
      this.historicalYear = -9800;
    }

    // 1. ResourceRegen + Deforestation/Salinization Hysteresis
    this.stageResourceRegen();
    // 2. ProductionAndMetrics + Era1 Nomadic Migration
    this.stageProductionAndMetrics();
    // 3. NeedCrisisEval & Eligibility
    this.stageEligibilityEval();
    // 4. AISocietyAdvancement (bounded rubber-banding)
    this.stageAiAdvancement();
    // 5. TerritoryAndContact
    this.stageTerritoryAndContact();
    // 6. TradeDiffusionSpillovers (Schmitt-trigger routes + acyclic exports + 4-tick threats)
    this.stageTradeDiffusionSpillovers();
    // 7. Re-evaluate eligibility with fresh trade/diffusion state
    this.stageEligibilityEval();
    // 8. EraTransitionCheck
    this.stageEraTransitions();

    for (const s of this.societies) {
      if (this.tick % 2 === 0 || s.isPlayer) {
        s.scoreHistory.push({
          tick: this.tick,
          pop: Math.round(s.metrics.population),
          nodes: s.unlockedNodes.length,
          era: s.era,
        });
        if (s.scoreHistory.length > 60) s.scoreHistory.shift();
      }
    }

    this.lastTickMs = Math.round((performance.now() - t0) * 100) / 100;
  }

  private stageResourceRegen(): void {
    const resMeta = Object.fromEntries(this.config.resources.map(r => [r.id, r]));
    const deforCfg = this.config.simulation_equations.deforestation_and_salinization_hysteresis.charcoal_deforestation;
    const salCfg = this.config.simulation_equations.deforestation_and_salinization_hysteresis.irrigation_salinization;

    for (const s of this.societies) {
      const unlocked = new Set(s.unlockedNodes);
      let burn = 0;
      for (const [nid, w] of Object.entries(deforCfg.node_fuel_burn)) {
        if (unlocked.has(nid)) burn += w;
      }
      const hasIrrig = unlocked.has('canal_irrigation') || unlocked.has('dujiangyan_chinese_agritech');
      const drainMit = (unlocked.has('urban_grid_and_drainage') ? 0.45 : 0) +
        (unlocked.has('dujiangyan_chinese_agritech') ? 0.35 : 0) +
        (unlocked.has('qanat_underground_aqueducts') ? 0.70 : 0);

      for (const tileIdx of s.controlledTileIndices) {
        const t = this.tiles[tileIdx];
        if (!t) continue;
        // Fuelwood pressure & hysteresis
        const timber = t.stocks.timber_forest;
        if (timber) {
          const woodBurn = burn * (0.25 + 0.3 * (s.metrics.population / Math.max(20, s.carryingCapacity)));
          timber.current = Math.max(0, timber.current - woodBurn);
          const fTree = timber.current / Math.max(1, timber.max);
          if (fTree < deforCfg.hysteresis_collapse_threshold) t.forestDegraded = true;
          if (fTree >= deforCfg.hysteresis_recovery_threshold) t.forestDegraded = false;
          const regenMult = t.forestDegraded ? deforCfg.degraded_regen_mult : 1.0;
          timber.current = Math.min(timber.max, timber.current + regenMult * 0.025 * Math.max(2, timber.current) * (1 - fTree));
        }

        // Soil salinization hysteresis
        if (hasIrrig && !t.isLake && !t.isCoastal) {
          const deltaIn = 0.035 * t.evaporationRatio * (1 - clamp(drainMit, 0, 0.9));
          const deltaOut = (t.salineHardpan ? salCfg.hardpan_leach_mult : 1.0) * 0.028 * (1 - t.evaporationRatio) * t.soilSalinity;
          t.soilSalinity = clamp(t.soilSalinity + deltaIn - deltaOut, 0, 1);
          if (t.soilSalinity >= salCfg.hysteresis_collapse_threshold) t.salineHardpan = true;
          if (t.soilSalinity <= salCfg.hysteresis_recovery_threshold) t.salineHardpan = false;
        }

        // Extract minerals gently & regen renewables
        for (const [rKey, st] of Object.entries(t.stocks)) {
          if (!st) continue;
          const meta = resMeta[rKey];
          if (!meta) continue;
          if (meta.renewable && rKey !== 'timber_forest') {
            st.current = Math.min(st.max, st.current + meta.regen_rate * st.max * (1 - st.current / Math.max(1, st.max)));
          } else if (!meta.renewable && meta.depletion_rate > 0 && rKey !== 'limestone_pozzolana') {
            const mineMult = unlocked.has('shaft_and_opencast_mining') ? 0.55 : 1.0;
            st.current = Math.max(2, st.current - st.current * meta.depletion_rate * 0.12 * mineMult);
          }
        }
      }
    }
  }

  private stageProductionAndMetrics(): void {
    const eq = this.config.simulation_equations;
    const nodeMap = Object.fromEntries(this.tree.nodes.map(n => [n.id, n]));
    const campingThresh = this.config.interaction_rules.reading_pace_and_rubber_banding.stagnation_camping_threshold_ticks ?? 25;
    const campingPenalty = this.config.interaction_rules.reading_pace_and_rubber_banding.stagnation_resource_pressure_per_tick ?? 0.02;

    for (const s of this.societies) {
      const unlocked = new Set(s.unlockedNodes);
      const caps = new Set(s.capabilities);

      // Accumulate metric modifiers from unlocked nodes
      let popCapMult = 1.0;
      let harvestMult = 1.0;
      let spoilageMult = 1.0;
      let birthMult = 1.0;
      let mortalityMult = 1.0;
      let healthDelta = 0;
      let healthCapBonus = 0;
      let cohesionDelta = 0;
      let adminReduction = 0;
      let literacyGain = 0;
      let leisureGain = 0;
      let tradeBonus = 0;
      let pressureRelief = 0;

      for (const nid of s.unlockedNodes) {
        const n = nodeMap[nid];
        if (!n) continue;
        const m = n.metric_modifiers || {};
        if (m.population_cap_mult) popCapMult *= m.population_cap_mult;
        if (m.harvest_yield_mult) harvestMult *= m.harvest_yield_mult;
        if (m.spoilage_mult) spoilageMult *= m.spoilage_mult;
        if (m.birth_rate_mult) birthMult *= m.birth_rate_mult;
        if (m.mortality_mult) mortalityMult *= m.mortality_mult;
        if (m.health_sanitation_delta) healthDelta += m.health_sanitation_delta * 0.45;
        if (m.health_sanitation_cap_delta) healthCapBonus += m.health_sanitation_cap_delta;
        if (m.social_cohesion_delta) cohesionDelta += m.social_cohesion_delta * 0.5;
        if (m.admin_load_delta) adminReduction -= m.admin_load_delta;
        if (m.literacy_delta) literacyGain += m.literacy_delta * 0.72;
        if (m.scholar_leisure_delta) leisureGain += m.scholar_leisure_delta * 0.65;
        if (m.trade_volume_delta) tradeBonus += m.trade_volume_delta * 0.65;
        if (m.resource_pressure_delta) pressureRelief -= m.resource_pressure_delta * 0.4;
      }

      // Intensity multiplier per era & functional capability so K scales authentically 15 -> 2M+
      let techIntensity = 1.0;
      if (caps.has('food_preservation_capable')) techIntensity *= 1.5;
      if (caps.has('sedentary_agriculture_capable')) techIntensity *= 7.5;
      if (unlocked.has('ox_drawn_plow') || unlocked.has('canal_irrigation')) techIntensity *= 2.4;
      if (unlocked.has('taxation_and_granaries') || unlocked.has('urban_grid_and_drainage')) techIntensity *= 2.8;
      if (caps.has('iron_steel_capable')) techIntensity *= 2.4;
      if (unlocked.has('dujiangyan_chinese_agritech') || unlocked.has('roman_concrete_aqueducts') || unlocked.has('chinampa_raised_fields') || unlocked.has('andean_terracing_puquios')) {
        techIntensity *= 4.2;
      }
      if (caps.has('imperial_statecraft_capable')) techIntensity *= 2.5;
      if (unlocked.has('urban_sanitation_welfare_granaries')) techIntensity *= 1.6;

      let totalFood = 0;
      let totalK = 0;
      let degradedCount = 0;
      const seasonPhase = (this.tick % 4) as 0 | 1 | 2 | 3;

      for (const idx of s.controlledTileIndices) {
        const t = this.tiles[idx];
        if (!t) continue;
        const bFactor = eq.per_tile_production.biome_food_factor[t.biome] ?? 0.85;
        const seasonAmp = eq.per_tile_production.season_amp_by_biome[t.biome] ?? 0.25;
        const seasonMod = 1.0 + seasonAmp * Math.sin((2 * Math.PI * seasonPhase) / 4);
        const salMult = clamp(1.0 - 1.3 * Math.max(0, t.soilSalinity - 0.2), 0.15, 1.0);
        const stFactor =
          ((t.stocks.wild_cereals?.current ?? 0) +
            (t.stocks.wild_wetland_tubers?.current ?? 0) +
            (t.stocks.wild_maize_squash?.current ?? 0)) / 100;
        const herdFactor =
          ((t.stocks.herd_sheep_goat_camelid?.current ?? 0) + (t.stocks.draft_cattle_oxen?.current ?? 0)) / 100;
        const baseForage = 22 * bFactor + 12 * stFactor + 9 * herdFactor;
        totalFood += baseForage * seasonMod * harvestMult * salMult;
        totalK += eq.population_and_carrying_capacity.K_base_tile * bFactor * (t.biome === 'cold_tundra_boreal' ? 0.5 : 1.0);
        if (t.forestDegraded || t.salineHardpan) degradedCount++;
      }

      const waterSanCap = 0.55 + 0.45 * s.metrics.health_sanitation;
      s.carryingCapacity = Math.max(36, Math.round(totalK * techIntensity * clamp(popCapMult, 1, 22) * waterSanCap));
      s.metrics.density = clamp(s.metrics.population / Math.max(1, s.carryingCapacity), 0.05, 1.0);

      const eraFoodScale = Number(eq.per_tile_production.era_food_scale[String(s.era)] ?? 1.0);
      const popDemand = Math.max(5, s.metrics.population / eraFoodScale);
      const spoilage = clamp(0.24 * spoilageMult + 0.1 * Math.max(0, s.metrics.admin_load - 0.85), 0.02, 0.45);
      const fireBonus = unlocked.has('controlled_fire') ? 1.25 : 1.0;
      const netFood = totalFood * fireBonus * (1 - spoilage) * Math.max(1, Math.sqrt(techIntensity));
      const rawSurplus = clamp((netFood - popDemand) / Math.max(1, popDemand), -0.65, 0.85);
      s.metrics.food_surplus = clamp(0.65 * s.metrics.food_surplus + 0.35 * rawSurplus, -1, 1);

      // Birth & Mortality -> Population growth
      const eraBirth = Number(eq.population_and_carrying_capacity.era_base_birth[String(s.era)] ?? 0.1);
      const rBirth = eraBirth * birthMult * clamp(1.0 + 0.7 * s.metrics.food_surplus, 0.25, 1.8);
      const capFactor = Math.max(-0.08, 1 - s.metrics.population / Math.max(12, s.carryingCapacity));
      const famineDeath = 0.16 * Math.max(0, -s.metrics.food_surplus);
      const diseaseDeath = 0.1 * Math.max(0, 0.35 - s.metrics.health_sanitation);
      const outbreakDeath = s.outbreakTicksRemaining > 0 ? 0.045 : 0;
      const dPop = s.metrics.population * (rBirth * capFactor - mortalityMult * (0.018 + famineDeath + diseaseDeath + outbreakDeath));
      s.metrics.population = Math.max(12, Math.round(s.metrics.population + dPop));

      // Sanitation, Cohesion, Admin, Literacy, Leisure, Trade, Resource Pressure
      const maxSan = clamp(0.55 + healthCapBonus + (unlocked.has('wells_and_sanitation') ? 0.15 : 0), 0.55, 0.98);
      const targetSan = clamp(0.60 - 0.32 * Math.max(0, s.metrics.density - 0.35) + healthDelta - (s.outbreakTicksRemaining > 0 ? 0.15 : 0), 0.15, maxSan);
      s.metrics.health_sanitation = clamp(0.75 * s.metrics.health_sanitation + 0.25 * targetSan, 0.05, maxSan);

      const targetCohesion = clamp(0.58 + cohesionDelta - 0.22 * Math.max(0, s.metrics.density - 0.55) - 0.18 * Math.max(0, -s.metrics.food_surplus), 0.15, 0.98);
      s.metrics.social_cohesion = clamp(0.75 * s.metrics.social_cohesion + 0.25 * targetCohesion, 0.05, 1.0);

      const complexity = (0.18 * s.era + 0.25 * s.controlledTileIndices.length * 0.1 + 0.3 * s.metrics.trade_volume + 0.22 * s.metrics.density);
      const recCap = Math.max(0.45, 0.75 + adminReduction);
      s.metrics.admin_load = clamp(0.82 * s.metrics.admin_load + 0.18 * (complexity / recCap), 0.05, 1.45);

      s.metrics.literacy = clamp(0.75 * s.metrics.literacy + 0.25 * clamp(literacyGain, 0, 0.95), 0, 1);
      const baseLeisure = clamp(0.10 + Math.max(0, s.metrics.food_surplus) * 0.45 + leisureGain - Math.max(0, s.metrics.resource_pressure - 0.5) * 0.25, 0.05, 0.95);
      s.metrics.scholar_leisure = clamp(0.75 * s.metrics.scholar_leisure + 0.25 * baseLeisure, 0.05, 1);

      s.metrics.trade_volume = clamp(0.75 * s.metrics.trade_volume + 0.25 * clamp(0.05 + tradeBonus + Object.keys(s.importedInputs).length * 0.06, 0.02, 0.98), 0.02, 1);

      const pressureTarget = clamp(
        0.12 + 0.32 * s.metrics.density + degradedCount * 0.09 - pressureRelief + (s.isPlayer && this.tick - this.lastPlayerUnlockTick > campingThresh ? campingPenalty * (this.tick - this.lastPlayerUnlockTick - campingThresh) : 0),
        0.05,
        0.98
      );
      s.metrics.resource_pressure = clamp(0.78 * s.metrics.resource_pressure + 0.22 * pressureTarget, 0.04, 1);

      // Era 1 nomadic band relocation if local forage pressure spikes
      if (s.era === 1 && s.metrics.resource_pressure > 0.65 && this.tick % 4 === 0) {
        const cur = this.tiles[s.capitalTileIdx];
        let bestIdx = -1;
        let bestScore = -1;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = cur.x + dx;
          const ny = cur.y + dy;
          if (nx < 1 || ny < 1 || nx >= this.width - 1 || ny >= this.height - 1) continue;
          const cIdx = ny * this.width + nx;
          const nt = this.tiles[cIdx];
          if (!nt.ownerSocietyId && nt.biome !== 'hyper_arid_desert' && nt.biome !== 'cold_tundra_boreal') {
            const sc = (eq.per_tile_production.biome_food_factor[nt.biome] ?? 0.5) + (nt.hasRiver ? 0.3 : 0);
            if (sc > bestScore) {
              bestScore = sc;
              bestIdx = cIdx;
            }
          }
        }
        if (bestIdx >= 0) {
          this.tiles[s.capitalTileIdx].ownerSocietyId = null;
          this.tiles[bestIdx].ownerSocietyId = s.id;
          s.capitalTileIdx = bestIdx;
          s.controlledTileIndices = [bestIdx];
          s.metrics.resource_pressure = Math.max(0.15, s.metrics.resource_pressure - 0.28);
          if (s.isPlayer) {
            this.pushEvent('info', 'Nomadic Band Relocated', `Forage pressure prompted your band to move to (${this.tiles[bestIdx].x}, ${this.tiles[bestIdx].y}).`);
          }
        }
      }
    }
  }

  private stageEligibilityEval(): void {
    const reqTicksMap: Record<string, number> = {};
    for (const [tier, spec] of Object.entries(this.config.interaction_rules.tech_and_institutional_diffusion.tiers)) {
      reqTicksMap[tier] = Number(spec.contact_ticks_required ?? 6);
    }

    for (const s of this.societies) {
      const env = buildEvalEnv(s, this.tiles, this.width);
      const crisisMap: Record<string, number> = {};
      s.activeCrises = [];

      if (s.metrics.health_sanitation < 0.45) {
        s.activeCrises.push('Sanitation Pressure');
        crisisMap.wells_and_sanitation = 3.0;
        crisisMap.urban_grid_and_drainage = 3.2;
        crisisMap.urban_sanitation_welfare_granaries = 3.5;
      }
      if (s.metrics.food_surplus < 0.02) {
        s.activeCrises.push('Food Deficit Risk');
        crisisMap.broad_spectrum_and_storage = 3.0;
        crisisMap.pastoral_transhumance = 2.8;
        crisisMap.canal_irrigation = 3.0;
      }
      if (s.metrics.admin_load > 0.80) {
        s.activeCrises.push('Administrative Overload');
        crisisMap.lunar_calendars_and_tokens = 2.8;
        crisisMap.standardized_coinage = 3.2;
        crisisMap.imperial_civil_service_china = 3.5;
      }
      if (s.metrics.social_cohesion < 0.45) {
        s.activeCrises.push('Cohesion Strain');
        crisisMap.village_councils = 2.8;
        crisisMap.codified_law = 3.0;
        crisisMap.roman_law_republic_democracy = 3.2;
      }
      if (s.metrics.resource_pressure > 0.50) {
        s.activeCrises.push('Resource Scarcity');
        crisisMap.shaft_and_opencast_mining = 3.2;
        crisisMap.african_iron_metallurgy = 3.0;
        crisisMap.iron_smelting = 3.2;
      }
      if (s.activeThreats.length > 0) {
        s.activeCrises.push(`Frontier Threat (${s.activeThreats[0].ticksRemaining}t)`);
        crisisMap.iron_weaponry_and_fortifications = 4.0;
      }

      s.eligibilityCache = evaluateAllNodes(this.tree, this.config.node_affordances, env, reqTicksMap, crisisMap);

      // Trigger crisis decision hold if needed (respecting cooldown)
      if (
        s.isPlayer &&
        this.clockState === 'LIVE_SIM' &&
        s.activeCrises.length > 0 &&
        this.tick - this.lastCrisisHoldTick >= this.config.interaction_rules.reading_pace_and_rubber_banding.crisis_hold_cooldown_ticks
      ) {
        const urgentNeed = this.tree.nodes.find(
          n => n.trigger_type === 'need' && s.eligibilityCache[n.id]?.eligible && s.eligibilityCache[n.id]?.needActive
        );
        if (urgentNeed) {
          this.activeCrisisHold = {
            title: `Urgent Need: ${urgentNeed.name}`,
            detail: `${s.activeCrises.join(' · ')} — Read "${urgentNeed.wikipedia_articles[0]?.title}" to resolve this pressure.`,
            suggestedNodeId: urgentNeed.id,
          };
          this.lastCrisisHoldTick = this.tick;
        }
      }
    }
  }

  private stageAiAdvancement(): void {
    const player = this.societies[0];
    const rb = this.config.interaction_rules.reading_pace_and_rubber_banding;
    const hardLead = rb.hard_era_lead_ceiling ?? rb.max_era_lead_ceiling;
    const aiCfg = this.config.interaction_rules.ai_society_simulation;
    const nodeCosts = aiCfg.node_unlock_cost_by_era;
    const basePace = aiCfg.base_era_pace;

    for (const s of this.societies) {
      if (s.isPlayer) continue;
      const diff = s.eraScore - player.eraScore;
      let speedMult = s.paceTrait;
      if (diff >= hardLead) {
        speedMult *= rb.lead_damping_min_multiplier;
      } else if (diff > (rb.soft_lead_damping_start ?? 1.0)) {
        speedMult *= 0.35;
      } else if (diff <= -0.5) {
        speedMult *= Math.min(rb.lag_catchup_max_multiplier, 1.35 + Math.abs(diff) * 0.4);
      }

      const paceBudget = (basePace[String(s.era)] ?? 12) * speedMult;
      const eligibleNodes = this.tree.nodes.filter(n => s.eligibilityCache[n.id]?.eligible);
      if (eligibleNodes.length === 0) continue;

      // Score by NeedUrgency * EcologicalFit * CulturalInertia
      eligibleNodes.sort((a, b) => {
        const ea = s.eligibilityCache[a.id];
        const eb = s.eligibilityCache[b.id];
        const wa = (ea.needActive ? 3.2 : 1.0) * ea.ecologicalFit * (a.era === s.era ? 1.5 : 0.8);
        const wb = (eb.needActive ? 3.2 : 1.0) * eb.ecologicalFit * (b.era === s.era ? 1.5 : 0.8);
        return wb - wa;
      });

      const progMap = (this.discoveryProgress[s.id] ??= {});
      const top = eligibleNodes[0];
      progMap[top.id] = (progMap[top.id] ?? 0) + paceBudget * 0.7;
      if (eligibleNodes[1]) {
        progMap[eligibleNodes[1].id] = (progMap[eligibleNodes[1].id] ?? 0) + paceBudget * 0.3;
      }

      for (const candidate of eligibleNodes.slice(0, 2)) {
        const cost = Number(nodeCosts[String(candidate.era)] ?? 50);
        if ((progMap[candidate.id] ?? 0) >= cost) {
          progMap[candidate.id] = 0;
          const viaEx = s.eligibilityCache[candidate.id].channel === 'neighbor_diffusion';
          this.applyNodeUnlock(s, candidate.id, viaEx, true);
        }
      }

      // Check AI era advancement
      const curEraSpec = this.tree.eras.find(e => e.number === s.era);
      if (curEraSpec && s.era < 5 && evaluateEraCriteria(curEraSpec, s, this.tree)) {
        s.era = (s.era + 1) as 1 | 2 | 3 | 4 | 5;
        s.eraScore = Math.max(s.eraScore, s.era);
      }
      s.eraScore = clamp(s.era + (s.unlockedNodes.filter(nid => this.tree.nodes.find(n => n.id === nid)?.era === s.era).length / 8), 1, 5.9);
    }
  }

  private stageTerritoryAndContact(): void {
    const tEq = this.config.simulation_equations.territory_expansion_and_migration;
    const player = this.societies[0];
    const sightRadius = Number(this.config.interaction_rules.player_observability_by_era[String(player.era)]?.fog_radius_macro_tiles ?? 6);

    for (const s of this.societies) {
      const unlocked = new Set(s.unlockedNodes);
      const baseT = Number(tEq.era_base_tiles[String(s.era)] ?? 1);
      const growthScale = Number(tEq.era_tile_growth_scale[String(s.era)] ?? 0);
      const maxTiles = baseT + Math.floor(Math.log2(Math.max(1, s.metrics.population / 30)) * growthScale) + (unlocked.has('imperial_roads_postal_relay') ? 10 : 0);

      if (s.controlledTileIndices.length < maxTiles && s.era >= 2) {
        const cap = this.tiles[s.capitalTileIdx];
        let bestIdx = -1;
        let bestScore = -1e9;
        // Scan bounding neighborhood around owned tiles
        const candidateSet = new Set<number>();
        for (const tid of s.controlledTileIndices) {
          const ct = this.tiles[tid];
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]]) {
            const nx = ct.x + dx;
            const ny = ct.y + dy;
            if (nx >= 0 && ny >= 0 && nx < this.width && ny < this.height) {
              candidateSet.add(ny * this.width + nx);
            }
          }
        }
        for (const cIdx of candidateSet) {
          const nt = this.tiles[cIdx];
          if (nt.ownerSocietyId) continue;
          if (nt.biome === 'cold_tundra_boreal' && !unlocked.has('bone_needles_clothing')) continue;
          if (nt.biome === 'hyper_arid_desert' && !unlocked.has('qanat_underground_aqueducts') && !unlocked.has('andean_terracing_puquios')) continue;
          const dist = Math.hypot(nt.x - cap.x, nt.y - cap.y);
          const desir = (this.config.simulation_equations.per_tile_production.biome_food_factor[nt.biome] ?? 0.6) + (nt.hasRiver ? 0.25 : 0);
          const sc = desir / (1 + 0.15 * dist + 0.04 * nt.slopeDeg);
          if (sc > bestScore) {
            bestScore = sc;
            bestIdx = cIdx;
          }
        }
        if (bestIdx >= 0) {
          this.tiles[bestIdx].ownerSocietyId = s.id;
          s.controlledTileIndices.push(bestIdx);
        }
      }
    }

    // Update bilateral contacts
    for (let i = 0; i < this.societies.length; i++) {
      for (let j = i + 1; j < this.societies.length; j++) {
        const a = this.societies[i];
        const b = this.societies[j];
        const ca = this.tiles[a.capitalTileIdx];
        const cb = this.tiles[b.capitalTileIdx];
        const d = Math.hypot(ca.x - cb.x, ca.y - cb.y);
        const key = `${a.id}::${b.id}`;
        let rel = this.relations.get(key);
        const eraReach = Number(
          this.config.interaction_rules.trade_and_complementarity.era_max_reach_macro_tiles[String(Math.max(a.era, b.era))]?.maritime ?? 8
        );
        const isPlayerPair = a.isPlayer || b.isPlayer;
        const maxSight = isPlayerPair ? sightRadius + 2 : eraReach;
        if (!rel) {
          rel = {
            key,
            aId: a.id,
            bId: b.id,
            discovered: d <= maxSight,
            distanceMacro: Math.round(d * 10) / 10,
            contactTicks: 0,
            activeRoutes: [],
            lowFlowStreak: {},
            activeRouteAge: {},
            firstContactPathogenDone: false,
          };
          this.relations.set(key, rel);
        } else {
          rel.distanceMacro = Math.round(d * 10) / 10;
          if (d <= maxSight) rel.discovered = true;
        }
        if (rel.discovered) rel.contactTicks++;
      }
    }
  }

  private stageTradeDiffusionSpillovers(): void {
    const tac = this.config.interaction_rules.trade_and_complementarity;
    const openThresh = tac.route_open_threshold ?? 0.20;
    const closeThresh = tac.route_close_threshold ?? 0.10;
    const closeTicks = tac.route_close_consec_ticks ?? 2;
    const minPersist = tac.min_route_persistence_ticks ?? 4;
    const emaAlpha = tac.route_flow_ema_alpha ?? 0.35;

    // Reset importedInputs each tick & clear activeThreats countdowns
    for (const s of this.societies) {
      s.importedInputs = {};
      if (s.outbreakTicksRemaining > 0) {
        s.outbreakTicksRemaining--;
        if (s.outbreakTicksRemaining === 0) {
          s.pathogenResistance = Math.min(0.95, s.pathogenResistance + 0.35);
        }
      }
    }

    // Native resource surplus map (STRICT no_reexport_of_imports invariant!)
    const nativeStocks = new Map<string, Partial<Record<ResourceId, number>>>();
    for (const s of this.societies) {
      const agg: Partial<Record<ResourceId, number>> = {};
      for (const tid of s.controlledTileIndices) {
        const t = this.tiles[tid];
        for (const r of tac.imported_inputs) {
          agg[r] = (agg[r] ?? 0) + (t.stocks[r]?.current ?? 0);
        }
      }
      nativeStocks.set(s.id, agg);
    }

    const milWeights = this.config.interaction_rules.military_tribute_and_asymmetry.node_power_weights;
    const socMilPower = (s: SocietyState): number => {
      let w = 0.2 + s.era * 0.25;
      for (const nid of s.unlockedNodes) w += milWeights[nid] ?? 0;
      return w;
    };

    for (const rel of this.relations.values()) {
      if (!rel.discovered) continue;
      const a = this.societies.find(s => s.id === rel.aId)!;
      const b = this.societies.find(s => s.id === rel.bId)!;
      const aNat = nativeStocks.get(a.id)!;
      const bNat = nativeStocks.get(b.id)!;

      const eraReach = Number(tac.era_max_reach_macro_tiles[String(Math.max(a.era, b.era))]?.maritime ?? 8);
      if (rel.distanceMacro > eraReach) continue;

      // Evaluate Schmitt-trigger resource complementarity routes (acyclic: high native -> zero/low native)
      const nextRoutes: TradeRouteSnapshot[] = [];
      for (const r of tac.imported_inputs) {
        const va = aNat[r] ?? 0;
        const vb = bNat[r] ?? 0;
        const rawFlow = Math.abs(va - vb) > 35 && Math.min(va, vb) < 12
          ? Math.exp(-tac.distance_decay_k * rel.distanceMacro) * (0.4 + 0.12 * Math.max(a.era, b.era))
          : 0;
        const prevRoute = rel.activeRoutes.find(rt => rt.resource === r);
        const effFlow = prevRoute ? emaAlpha * rawFlow + (1 - emaAlpha) * prevRoute.flow : rawFlow;
        const age = rel.activeRouteAge[r] ?? 0;

        let active = Boolean(prevRoute);
        if (!active && effFlow >= openThresh) {
          active = true;
          rel.activeRouteAge[r] = 1;
          rel.lowFlowStreak[r] = 0;
        } else if (active) {
          rel.activeRouteAge[r] = age + 1;
          if (effFlow < closeThresh && rel.activeRouteAge[r] >= minPersist) {
            rel.lowFlowStreak[r] = (rel.lowFlowStreak[r] ?? 0) + 1;
            if (rel.lowFlowStreak[r] >= closeTicks) {
              active = false;
              rel.activeRouteAge[r] = 0;
            }
          } else {
            rel.lowFlowStreak[r] = 0;
          }
        }

        if (active) {
          const from = va >= vb ? a : b;
          const to = va >= vb ? b : a;
          const isMaritime = this.tiles[from.capitalTileIdx].isCoastal || this.tiles[to.capitalTileIdx].isCoastal;
          nextRoutes.push({
            fromSocietyId: from.id,
            toSocietyId: to.id,
            resource: r,
            flow: Math.round(effFlow * 100) / 100,
            isMaritime,
          });
          (to.importedInputs[r] ??= []).push(from.id);
        }
      }
      rel.activeRoutes = nextRoutes;

      // Tech diffusion exposure between a <-> b (Cultural Exchange)
      const expGain = 0.45 + nextRoutes.length * 0.35 + (a.tributaryOverlordId === b.id || b.tributaryOverlordId === a.id ? 0.8 : 0);
      const bSet = new Set(b.unlockedNodes);
      const aSet = new Set(a.unlockedNodes);
      for (const nid of b.unlockedNodes) {
        if (!aSet.has(nid)) {
          const prev = a.diffusionExposure[nid];
          a.diffusionExposure[nid] = {
            ticks: (prev?.ticks ?? 0) + expGain,
            sourceSocietyId: b.id,
            sourceSocietyName: b.name,
          };
        }
      }
      for (const nid of a.unlockedNodes) {
        if (!bSet.has(nid)) {
          const prev = b.diffusionExposure[nid];
          b.diffusionExposure[nid] = {
            ticks: (prev?.ticks ?? 0) + expGain,
            sourceSocietyId: a.id,
            sourceSocietyName: a.name,
          };
        }
      }

      // First-contact epidemiological shock across resistance gap
      if (!rel.firstContactPathogenDone && rel.contactTicks >= 2 && (a.era >= 2 || b.era >= 2)) {
        rel.firstContactPathogenDone = true;
        const gap = Math.abs(a.endemicPathogenLoad - b.pathogenResistance);
        if (gap > 0.2 && b.outbreakTicksRemaining === 0 && b.isPlayer) {
          b.outbreakTicksRemaining = 4;
          this.pushEvent('need', `Epidemic Contact With ${a.name}`, 'Trade contact introduced a novel pathogen wave! Unlock Sanitation or Medicine.', 'wells_and_sanitation');
        }
      }

      // 4-Tick telegraphed frontier threat when AI military power > 1.8x player * terrainDefense
      if ((a.isPlayer || b.isPlayer) && this.tick > 6) {
        const player = a.isPlayer ? a : b;
        const ai = a.isPlayer ? b : a;
        const pTile = this.tiles[player.capitalTileIdx];
        const defMult = this.config.interaction_rules.military_tribute_and_asymmetry.terrain_defense_multipliers[pTile.biome] ?? 1.0;
        const ratio = socMilPower(ai) / Math.max(0.2, socMilPower(player) * defMult);
        if (ratio >= 1.65 && Math.abs(ai.era - player.era) < 2 && player.era >= 2 && !player.activeThreats.some(t => t.aggressorId === ai.id)) {
          player.activeThreats.push({
            aggressorId: ai.id,
            aggressorName: ai.name,
            targetTileIdx: player.capitalTileIdx,
            ticksRemaining: 4,
            powerRatio: Math.round(ratio * 100) / 100,
          });
          this.pushEvent('threat', `Frontier Threat From ${ai.name}`, `4-tick warning! Military asymmetry (${ratio.toFixed(1)}x) threatens border raids. Surface Fortifications or Ironworking.`, 'iron_weaponry_and_fortifications');
        }
      }
    }

    // Advance player active threat countdowns
    const player = this.societies[0];
    player.activeThreats = player.activeThreats.filter(th => {
      th.ticksRemaining--;
      if (th.ticksRemaining <= 0) {
        // Non-lethal raid pressure (capital never lost!)
        player.metrics.food_surplus = clamp(player.metrics.food_surplus - 0.12, -1, 1);
        player.metrics.social_cohesion = clamp(player.metrics.social_cohesion - 0.08, 0.05, 1);
        this.pushEvent('threat', `${th.aggressorName} Border Raid Resolved`, 'Surplus grain was raided, accelerating defensive adaptation (capital protected).');
        return false;
      }
      return true;
    });
  }

  private stageEraTransitions(): void {
    const player = this.societies[0];
    const curEraSpec = this.tree.eras.find(e => e.number === player.era);
    if (!curEraSpec) return;

    if (evaluateEraCriteria(curEraSpec, player, this.tree)) {
      player.eraSustainedTicks++;
      if (player.era === 5 && curEraSpec.advancement_rules.is_capstone) {
        if (!player.capstoneAchieved && player.eraSustainedTicks >= curEraSpec.advancement_rules.sustained_ticks) {
          player.capstoneAchieved = true;
          this.pushEvent('era', 'Classical Cosmopolitan Capstone Achieved!', 'Your civilization sustained >1,000,000 citizens with Libraries, Sciences, and High Sanitation!');
        }
      } else if (player.era < 5 && player.eraSustainedTicks >= curEraSpec.advancement_rules.sustained_ticks && this.eraTransitionPending === null) {
        const nextEra = (player.era + 1) as 1 | 2 | 3 | 4 | 5;
        player.era = nextEra;
        player.eraSustainedTicks = 0;
        player.eraScore = Math.max(player.eraScore, nextEra);
        this.eraTransitionPending = nextEra;
        this.clockState = 'CRISIS_DECISION_HOLD';
        const nextSpec = this.tree.eras.find(e => e.number === nextEra);
        this.pushEvent('era', `Era ${nextEra}: ${nextSpec?.name ?? ''}`, `Camera & simulation zoomed out to ${nextSpec?.isometric_scale_notes.slice(0, 90) ?? 'next scale'}...`);
      }
    } else {
      player.eraSustainedTicks = 0;
    }

    const eraNodeFrac = player.unlockedNodes.filter(nid => this.tree.nodes.find(n => n.id === nid)?.era === player.era).length / 8;
    player.eraScore = clamp(player.era + eraNodeFrac, 1, 5.9);
  }

  applyNodeUnlock(s: SocietyState, nodeId: string, viaCulturalExchange = false, silent = false): boolean {
    if (s.unlockedNodes.includes(nodeId)) return false;
    const node = this.tree.nodes.find(n => n.id === nodeId);
    if (!node) return false;

    s.unlockedNodes.push(nodeId);
    if (viaCulturalExchange) {
      s.syncreticNodes.push(nodeId);
      s.metrics.trade_volume = clamp(s.metrics.trade_volume + 0.05, 0, 1);
      s.metrics.scholar_leisure = clamp(s.metrics.scholar_leisure + 0.05, 0, 1);
    }

    const aff = this.config.node_affordances[nodeId];
    if (aff) {
      for (const cap of aff.provides_capabilities) {
        if (!s.capabilities.includes(cap as CapabilityId)) {
          s.capabilities.push(cap as CapabilityId);
        }
      }
    }

    // Immediate metric impulse for responsive gameplay feedback
    const m = node.metric_modifiers || {};
    if (m.food_surplus_delta) s.metrics.food_surplus = clamp(s.metrics.food_surplus + m.food_surplus_delta, -1, 1);
    if (m.health_sanitation_delta) s.metrics.health_sanitation = clamp(s.metrics.health_sanitation + m.health_sanitation_delta, 0, 1);
    if (m.social_cohesion_delta) s.metrics.social_cohesion = clamp(s.metrics.social_cohesion + m.social_cohesion_delta, 0, 1);
    if (m.admin_load_delta) s.metrics.admin_load = clamp(s.metrics.admin_load + m.admin_load_delta, 0, 1.45);
    if (m.literacy_delta) s.metrics.literacy = clamp(s.metrics.literacy + m.literacy_delta, 0, 1);
    if (m.scholar_leisure_delta) s.metrics.scholar_leisure = clamp(s.metrics.scholar_leisure + m.scholar_leisure_delta, 0, 1);
    if (m.trade_volume_delta) s.metrics.trade_volume = clamp(s.metrics.trade_volume + m.trade_volume_delta, 0, 1);
    if (m.resource_pressure_delta) s.metrics.resource_pressure = clamp(s.metrics.resource_pressure + m.resource_pressure_delta, 0.04, 1);

    // Adopt distinctive cultural track when unlocking signature branch_group node locally
    if (!viaCulturalExchange) {
      const lm = NODE_TO_ASSET[nodeId];
      if (lm?.track) s.culturalTrack = lm.track;
    }

    // Place deterministic pinned world-meter landmark
    const lmSpec = NODE_TO_ASSET[nodeId];
    if (lmSpec) {
      const stateRef = { prngState: (this.prngState ^ s.landmarks.length * 7919) >>> 0 };
      const pickTileIdx = s.controlledTileIndices[Math.min(s.controlledTileIndices.length - 1, s.landmarks.length % s.controlledTileIndices.length)] ?? s.capitalTileIdx;
      const t = this.tiles[pickTileIdx];
      s.landmarks.push({
        id: `${s.id}_${nodeId}`,
        assetId: lmSpec.assetId,
        nodeId,
        macroTileIdx: pickTileIdx,
        worldX_m: (t.x + 0.15 + 0.7 * nextRand(stateRef)) * 10000,
        worldY_m: (t.y + 0.15 + 0.7 * nextRand(stateRef)) * 10000,
        createdEra: s.era,
        prominence: lmSpec.prominence,
        culturalTrack: lmSpec.track ?? s.culturalTrack,
      });
    }

    if (s.isPlayer) {
      this.lastPlayerUnlockTick = this.tick;
      this.activeCrisisHold = null;
      if (!silent) {
        this.pushEvent(
          viaCulturalExchange ? 'exchange' : 'unlock',
          `${viaCulturalExchange ? 'Cultural Exchange: ' : 'Unlocked: '}${node.name}`,
          node.isometric_visual_changes.summary,
          node.id
        );
      }
      // Refresh metrics, territory & node eligibility immediately after unlock!
      this.stageProductionAndMetrics();
      this.stageEligibilityEval();
      this.stageEraTransitions();
    }
    return true;
  }

  private buildRenderBuffers(): TileRenderBuffers {
    const n = this.width * this.height;
    const biomeIds = new Uint8Array(n);
    const elevation = new Int16Array(n);
    const ownerIndex = new Int16Array(n);
    const terrainFlags = new Uint16Array(n);
    const winterTempC = new Int8Array(n);
    const moisturePct = new Uint8Array(n);
    const fogVisible = new Uint8Array(n);

    const socIdxMap = new Map<string, number>();
    this.societies.forEach((s, i) => socIdxMap.set(s.id, i));
    const player = this.societies[0];
    const cap = this.tiles[player.capitalTileIdx];
    const sightR = Number(this.config.interaction_rules.player_observability_by_era[String(player.era)]?.fog_radius_macro_tiles ?? 4);

    for (let i = 0; i < n; i++) {
      const t = this.tiles[i];
      biomeIds[i] = BIOME_INDEX[t.biome] ?? 0;
      elevation[i] = t.elevationM;
      ownerIndex[i] = t.ownerSocietyId ? (socIdxMap.get(t.ownerSocietyId) ?? -1) : -1;
      let flags = 0;
      if (t.hasRiver) flags |= 1 << 0;
      if (t.isLake) flags |= 1 << 1;
      if (t.isCoastal) flags |= 1 << 2;
      if (t.forestDegraded) flags |= 1 << 3;
      if (t.salineHardpan) flags |= 1 << 4;
      if ((t.stocks.copper_ore?.current ?? 0) > 0 || (t.stocks.iron_ore?.current ?? 0) > 0) flags |= 1 << 5;
      if ((t.stocks.timber_forest?.current ?? 0) > 20) flags |= 1 << 6;
      if ((t.stocks.draft_cattle_oxen?.current ?? 0) > 0) flags |= 1 << 7;
      terrainFlags[i] = flags;
      winterTempC[i] = Math.round(t.meanWinterTempC);
      moisturePct[i] = Math.round(t.moistureIndex * 100);
      const d = Math.hypot(t.x - cap.x, t.y - cap.y);
      fogVisible[i] = player.era === 5 || d <= sightR ? 1 : 0;
    }

    return { width: this.width, height: this.height, biomeIds, elevation, ownerIndex, terrainFlags, winterTempC, moisturePct, fogVisible };
  }

  buildSnapshot(): SimSnapshot {
    const player = this.societies[0];
    const discMap = new Map<string, boolean>();
    for (const rel of this.relations.values()) {
      if (rel.aId === 'player') discMap.set(rel.bId, rel.discovered);
      if (rel.bId === 'player') discMap.set(rel.aId, rel.discovered);
    }

    const tradeRoutes: TradeRouteSnapshot[] = [];
    for (const rel of this.relations.values()) {
      if (rel.discovered) tradeRoutes.push(...rel.activeRoutes);
    }

    return {
      seed: this.seed,
      tick: this.tick,
      historicalYear: this.historicalYear,
      yearLabel: this.formatYear(this.historicalYear),
      seasonIndex: (this.tick % 4) as 0 | 1 | 2 | 3,
      clockState: this.clockState,
      speed: this.speed,
      eraTransitionPending: this.eraTransitionPending,
      activeCrisisHold: this.activeCrisisHold,
      player: structuredClone(player),
      societies: this.societies.map(s => ({
        id: s.id,
        name: s.name,
        isPlayer: s.isPlayer,
        archetypeId: s.archetypeId,
        era: s.era,
        eraScore: Math.round(s.eraScore * 100) / 100,
        culturalTrack: s.culturalTrack,
        population: s.metrics.population,
        capitalTileIdx: s.capitalTileIdx,
        controlledCount: s.controlledTileIndices.length,
        unlockedCount: s.unlockedNodes.length,
        tradeVolume: s.metrics.trade_volume,
        unlockedNodes: [...s.unlockedNodes],
        overlordId: s.tributaryOverlordId,
        discovered: s.isPlayer ? true : (discMap.get(s.id) ?? false),
      })),
      tradeRoutes,
      recentEvents: [...this.events],
      renderBuffers: this.buildRenderBuffers(),
      workerTickMs: this.lastTickMs,
    };
  }
}
