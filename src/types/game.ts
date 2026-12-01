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
  | 'flint_chert'
  | 'obsidian'
  | 'clay_beds'
  | 'timber_forest'
  | 'wild_cereals'
  | 'wild_wetland_tubers'
  | 'wild_maize_squash'
  | 'draft_cattle_oxen'
  | 'herd_sheep_goat_camelid'
  | 'fiber_flax_cotton_silk'
  | 'copper_ore'
  | 'tin_ore'
  | 'iron_ore'
  | 'limestone_pozzolana'
  | 'magnetite'
  | 'navigable_waterway'
  | 'coastal_monsoon_sea'
  | 'subsurface_aquifer'
  | 'salt_and_shells';

export type CapabilityId =
  | 'food_preservation_capable'
  | 'sedentary_agriculture_capable'
  | 'craft_and_textile_capable'
  | 'urban_water_capable'
  | 'early_metallurgy_capable'
  | 'iron_steel_capable'
  | 'recordkeeping_capable'
  | 'civic_governance_capable'
  | 'axial_ethics_capable'
  | 'imperial_statecraft_capable';

export type CulturalTrackId =
  | 'universal'
  | 'east_asia_timber_hangtu'
  | 'south_asia_fired_brick'
  | 'near_east_mudbrick'
  | 'african_laterite_stone'
  | 'mediterranean_ashlar'
  | 'andean_dry_stone'
  | 'mesoamerican_stucco';

export type ClimateMorphology =
  | 'snow_pitched'
  | 'arid_flat'
  | 'wet_stilt'
  | 'highland_stone'
  | 'temperate_gable';

export type MetricId =
  | 'population'
  | 'density'
  | 'food_surplus'
  | 'health_sanitation'
  | 'social_cohesion'
  | 'admin_load'
  | 'literacy'
  | 'scholar_leisure'
  | 'trade_volume'
  | 'resource_pressure';

export type UnlockChannel =
  | 'local_invention'
  | 'imported_input'
  | 'neighbor_diffusion'
  | 'crisis_adaptation'
  | 'locked';

export type SimClockState =
  | 'LIVE_SIM'
  | 'PAUSED_USER'
  | 'ARTICLE_READING_PAUSED'
  | 'QUIZ_MODAL_PAUSED'
  | 'CRISIS_DECISION_HOLD';

export type GameSpeed = 1 | 2 | 4;

export type ArchetypeId =
  | 'river_floodplain_cradle'
  | 'timber_poor_arid_piedmont'
  | 'clay_poor_highland_puna'
  | 'no_draft_animal_lake_basin'
  | 'tin_scarce_tropical_iron_forest'
  | 'coastal_archipelago';

export type CmpOp = '>=' | '<=' | '>' | '<' | '==';

export type TriggerPredicate =
  | { op: 'always' }
  | { op: 'metric'; key: MetricId; cmp: CmpOp; value: number }
  | {
      op: 'tile_env';
      key:
        | 'mean_winter_temp_c'
        | 'evaporation_ratio'
        | 'slope_deg'
        | 'has_navigable_waterway'
        | 'has_coastal_sea'
        | 'has_shallow_lake'
        | 'has_subsurface_aquifer'
        | 'territory_span_km';
      cmp: CmpOp;
      value: number | boolean;
    }
  | { op: 'biome_in'; biomes: BiomeId[] }
  | { op: 'resource_accessible'; resource: ResourceId; min_stock?: number }
  | { op: 'capability'; id: CapabilityId }
  | { op: 'node_unlocked'; id: string }
  | { op: 'era'; cmp: CmpOp; value: number }
  | { op: 'sustained'; ticks: number; predicate: TriggerPredicate }
  | { op: 'all'; clauses: TriggerPredicate[] }
  | { op: 'any'; clauses: TriggerPredicate[] }
  | { op: 'not'; clause: TriggerPredicate };

export interface MetricModifiers {
  population_cap_mult?: number;
  density_cap_mult?: number;
  birth_rate_mult?: number;
  mortality_mult?: number;
  harvest_yield_mult?: number;
  spoilage_mult?: number;
  research_speed_mult?: number;
  city_defense_mult?: number;
  food_surplus_delta?: number;
  health_sanitation_delta?: number;
  health_sanitation_cap_delta?: number;
  social_cohesion_delta?: number;
  admin_load_delta?: number;
  literacy_delta?: number;
  scholar_leisure_delta?: number;
  trade_volume_delta?: number;
  resource_pressure_delta?: number;
  military_power_delta?: number;
}

export interface WikiArticleRef {
  title: string;
  url: string;
  role: 'primary' | 'supporting' | 'regional_variant' | string;
}

export interface TechNode {
  id: string;
  name: string;
  tree: 'tech' | 'society';
  era: 1 | 2 | 3 | 4 | 5;
  category: string;
  trigger_type: 'readiness' | 'need';
  trigger_condition: string;
  trigger_predicate: TriggerPredicate;
  prerequisites: string[];
  any_of_prerequisites?: string[][];
  prerequisite_capabilities?: CapabilityId[];
  branch_group: string | null;
  wikipedia_articles: WikiArticleRef[];
  quiz_concepts: string[];
  regional_origins: Array<{
    region: string;
    approx_date: string;
    civilization: string;
    note: string;
  }>;
  simulation_effects: {
    population_and_metrics: string[];
    unlocks_roles: string[];
    new_pressures: string[];
  };
  metric_modifiers: MetricModifiers;
  isometric_visual_changes: {
    summary: string;
    buildings: string[];
    terrain: string[];
    agents: string[];
    props: string[];
  };
}

export interface EraAdvancementRules {
  is_capstone?: boolean;
  required_nodes: string[];
  required_capabilities: CapabilityId[];
  any_of_capabilities: CapabilityId[];
  min_nodes_from: Array<{ nodes: string[]; min_count: number }>;
  min_nodes_in_era: number;
  metric_thresholds: Record<string, { gte?: number; lte?: number }>;
  sustained_ticks: number;
}

export interface EraSpec {
  id: string;
  number: 1 | 2 | 3 | 4 | 5;
  name: string;
  timespan: string;
  scope_label: string;
  population_range: string;
  isometric_scale_notes: string;
  advancement_criteria: string;
  advancement_rules: EraAdvancementRules;
}

export interface TreeDataset {
  metadata: {
    title: string;
    version: string;
    scope: string;
    anchor_url: string;
    total_nodes?: number;
    regions: string[];
  };
  eras: EraSpec[];
  simulation_metrics: Array<{ id: MetricId; name: string; description: string; triggers_needs: string }>;
  branch_groups: Array<{ id: string; name: string; era_focus: number[] }>;
  nodes: TechNode[];
}

export interface NodeAffordance {
  hard_local_resources: ResourceId[];
  hard_any_local_resources?: ResourceId[];
  trade_substitutable_resources: ResourceId[];
  ecological_affinities: Partial<Record<ResourceId | BiomeId, number>>;
  provides_capabilities: CapabilityId[];
  requires_capabilities: CapabilityId[];
  diffusion_difficulty: 'easy' | 'moderate' | 'hard' | 'biome_bound';
  alternative_substitutes_note: string;
}

export interface StartingArchetype {
  id: ArchetypeId;
  name: string;
  primary_biome: BiomeId;
  adjacent_biomes: BiomeId[];
  guaranteed_local_resources: ResourceId[];
  absent_local_resources: ResourceId[];
  thriving_tracks: string[];
  trade_enabled_thriving_tracks?: string[];
  blocked_local_tracks: string[];
  viability_guarantee: string;
}

export interface ResourceSpec {
  id: ResourceId;
  name: string;
  category: string;
  renewable: boolean;
  depletion_rate: number;
  regen_rate: number;
  tradeable: boolean;
  description: string;
}

export interface BiomeSpec {
  id: BiomeId;
  name: string;
  elevation_band: string;
  moisture_band: string;
  temperature_band: string;
  starting_viable: boolean;
  resource_probabilities: Record<string, { prob: number; richness: string }>;
  isometric_palette_notes: string;
}

export interface SimulatorConfig {
  metadata: Record<string, unknown>;
  resources: ResourceSpec[];
  biomes: BiomeSpec[];
  starting_archetypes: StartingArchetype[];
  functional_capabilities: Array<{
    id: CapabilityId;
    name: string;
    description: string;
    satisfied_by_nodes: string[];
    era_relevance: number[];
  }>;
  node_affordances: Record<string, NodeAffordance>;
  interaction_rules: {
    ai_society_simulation: {
      society_count_range: [number, number];
      default_society_count: number;
      world_macro_grid: { width: number; height: number; tile_km: number };
      base_era_pace: Record<string, number>;
      node_unlock_cost_by_era: Record<string, number>;
      pace_trait_variance_range: [number, number];
      momentum_split_top_k: [number, number];
      priority_weights: Record<string, number | [number, number]>;
    };
    reading_pace_and_rubber_banding: {
      tick_cadence_ms: Record<string, number>;
      historical_years_per_tick: Record<string, number>;
      max_era_lead_ceiling: number;
      hard_era_lead_ceiling?: number;
      soft_lead_damping_start?: number;
      max_era_lag_floor: number;
      lead_damping_min_multiplier: number;
      lag_catchup_max_multiplier: number;
      non_lethal_era_gap_threshold: number;
      stagnation_camping_threshold_ticks?: number;
      stagnation_resource_pressure_per_tick?: number;
      diffusion_max_era_delta?: number;
      crisis_hold_cooldown_ticks: number;
    };
    trade_and_complementarity: {
      imported_inputs: ResourceId[];
      era_max_reach_macro_tiles: Record<string, { overland: number; maritime: number }>;
      terrain_distance_cost: Record<BiomeId, number>;
      transport_multipliers: Record<string, number>;
      distance_decay_k: number;
      min_route_flow_threshold: number;
      route_open_threshold?: number;
      route_close_threshold?: number;
      route_close_consec_ticks?: number;
      min_route_persistence_ticks?: number;
      route_flow_ema_alpha?: number;
      no_reexport_of_imports?: boolean;
      trade_volume_per_route_flow: number;
      admin_load_per_trade_gain: number;
      resource_pressure_relief_per_import: number;
    };
    tech_and_institutional_diffusion: {
      tiers: Record<string, Record<string, unknown>>;
      exposure_weights: Record<string, number>;
    };
    military_tribute_and_asymmetry: {
      node_power_weights: Record<string, number>;
      terrain_defense_multipliers: Record<BiomeId, number>;
      power_ratio_thresholds: {
        raiding_min: number;
        tribute_ultimatum_min: number;
        border_annexation_min: number;
      };
      tribute_terms: Record<string, number>;
      anti_frustration_safeguards: {
        protect_player_capital_tile: boolean;
        telegraph_warning_ticks: number;
        defensive_need_priority_boost: number;
        pastoral_or_era1_raid_evasion: number;
        coalition_infamy_threshold: number;
      };
    };
    epidemiological_and_economic_spillovers: {
      pathogen_model: {
        animal_domestication_baseline: number;
        density_threshold: number;
        density_tick_rate: number;
        intercontinental_trade_tick_rate: number;
        sanitation_mitigation: Record<string, number>;
        first_contact_gap_trigger: number;
        max_shock_severity: number;
        outbreak_duration_ticks: number;
        max_cumulative_pop_loss_per_outbreak: number;
        post_outbreak_resistance_gain_fraction: number;
        resistance_adaptation_ticks: number;
      };
      monetization_spillover: {
        trigger_node: string;
        min_route_flow: number;
        max_mon_shock: number;
        institutional_buffers: Record<string, number>;
        trade_volume_boost_scale: number;
        admin_load_spike_scale: number;
        social_cohesion_drain_scale: number;
      };
    };
    crisis_adaptation_rules?: {
      max_waived_era_ahead: number;
      require_one_anchor_prereq: boolean;
      per_domain_cooldown_ticks: number;
      waived_unlock_efficiency_penalty: number;
      waived_penalty_duration_ticks: number;
    };
    player_observability_by_era: Record<
      string,
      { tile_meters: number; fog_radius_macro_tiles: number; reveal_mode: string; district_drilldown: boolean }
    >;
  };
  simulation_equations: {
    per_tile_production: {
      season_amp_by_biome: Record<BiomeId, number>;
      biome_food_factor: Record<BiomeId, number>;
      era_food_scale: Record<string, number>;
      mining_stock_expansion_with_shaft_mining: number;
      huayrachina_dung_scrub_smelt_mult_when_no_timber: number;
    };
    population_and_carrying_capacity: {
      K_base_tile: number;
      era_base_birth: Record<string, number>;
    };
    deforestation_and_salinization_hysteresis: {
      charcoal_deforestation: {
        hysteresis_collapse_threshold: number;
        hysteresis_recovery_threshold: number;
        degraded_regen_mult: number;
        node_fuel_burn: Record<string, number>;
      };
      irrigation_salinization: {
        hysteresis_collapse_threshold: number;
        hysteresis_recovery_threshold: number;
        hardpan_leach_mult: number;
      };
    };
    territory_expansion_and_migration: {
      era_base_tiles: Record<string, number>;
      era_tile_growth_scale: Record<string, number>;
    };
    cross_era_landmark_persistence: {
      macro_tile_meters: number;
      era_grid_specs: Record<string, { grid_w: number; grid_h: number; tile_m: number }>;
      top_k_per_tile_by_era: Record<string, number>;
    };
  };
}

export interface QuizQuestion {
  id: string;
  archetype: 'mechanism' | 'origin' | 'consequence';
  section_anchor_ref: string;
  prompt: string;
  choices: [string, string, string, string];
  correct_index: number;
  distractor_categories: [string, string, string];
  explanation: string;
}

export interface CulturalExchangeQuestion {
  id: string;
  comparison_axis: string;
  native_equivalent_node_ids: string[];
  prompt: string;
  choices: [string, string, string, string];
  correct_index: number;
  explanation: string;
}

export interface QuizEntry {
  node_id: string;
  article_snapshot: {
    title: string;
    canonical_url: string;
    revid: number;
    offline_summary: string;
    section_anchors: Array<{
      section_id: string;
      heading: string;
      anchor_slug: string;
      offline_excerpt_markdown: string;
    }>;
  };
  questions: QuizQuestion[];
  cultural_exchange_question: CulturalExchangeQuestion;
}

export interface QuizBank {
  version: string;
  entries: Record<string, QuizEntry>;
}

export interface ResourceStock {
  initial: number;
  current: number;
  max: number;
}

export interface RegionTile {
  idx: number;
  x: number;
  y: number;
  biome: BiomeId;
  elevationM: number;
  slopeDeg: number;
  meanTempC: number;
  meanWinterTempC: number;
  moistureIndex: number;
  evaporationRatio: number;
  hasRiver: boolean;
  riverFlow: number;
  isLake: boolean;
  isCoastal: boolean;
  ownerSocietyId: string | null;
  stocks: Partial<Record<ResourceId, ResourceStock>>;
  forestDegraded: boolean;
  soilSalinity: number;
  salineHardpan: boolean;
}

export interface NodeEligibility {
  nodeId: string;
  eligible: boolean;
  unlocked: boolean;
  channel: UnlockChannel;
  ecologicalFit: number;
  needActive: boolean;
  needUrgency: number;
  diffusionProgress: number;
  sourceSocietyName?: string;
  missingResources: ResourceId[];
  missingPrereqs: string[];
  blockReason: string | null;
  waivedViaCapability: boolean;
}

export interface LandmarkPlacement {
  id: string;
  assetId: string;
  nodeId: string;
  macroTileIdx: number;
  worldX_m: number;
  worldY_m: number;
  createdEra: number;
  prominence: number;
  culturalTrack: CulturalTrackId;
}

export interface TradeRouteSnapshot {
  fromSocietyId: string;
  toSocietyId: string;
  resource: ResourceId;
  flow: number;
  isMaritime: boolean;
}

export interface FrontierThreat {
  aggressorId: string;
  aggressorName: string;
  targetTileIdx: number;
  ticksRemaining: number;
  powerRatio: number;
}

export interface SocietyState {
  id: string;
  name: string;
  isPlayer: boolean;
  archetypeId: ArchetypeId;
  capitalTileIdx: number;
  controlledTileIndices: number[];
  era: 1 | 2 | 3 | 4 | 5;
  eraScore: number;
  eraSustainedTicks: number;
  culturalTrack: CulturalTrackId;
  unlockedNodes: string[];
  syncreticNodes: string[];
  capabilities: CapabilityId[];
  metrics: Record<MetricId, number>;
  carryingCapacity: number;
  activeCrises: string[];
  importedInputs: Partial<Record<ResourceId, string[]>>;
  endemicPathogenLoad: number;
  pathogenResistance: number;
  outbreakTicksRemaining: number;
  tributaryOverlordId: string | null;
  paceTrait: number;
  diffusionExposure: Record<string, { ticks: number; sourceSocietyId: string; sourceSocietyName: string }>;
  eligibilityCache: Record<string, NodeEligibility>;
  landmarks: LandmarkPlacement[];
  activeThreats: FrontierThreat[];
  scoreHistory: Array<{ tick: number; pop: number; nodes: number; era: number }>;
  capstoneAchieved: boolean;
}

export interface BilateralRelation {
  key: string;
  aId: string;
  bId: string;
  discovered: boolean;
  distanceMacro: number;
  contactTicks: number;
  activeRoutes: TradeRouteSnapshot[];
  lowFlowStreak: Record<string, number>;
  activeRouteAge: Record<string, number>;
  firstContactPathogenDone: boolean;
}

export interface SimEventLog {
  id: string;
  tick: number;
  yearLabel: string;
  kind: 'unlock' | 'era' | 'need' | 'trade' | 'exchange' | 'threat' | 'ecology' | 'info';
  title: string;
  detail: string;
  nodeId?: string;
}

export interface TileRenderBuffers {
  width: number;
  height: number;
  biomeIds: Uint8Array;
  elevation: Int16Array;
  ownerIndex: Int16Array;
  terrainFlags: Uint16Array;
  winterTempC: Int8Array;
  moisturePct: Uint8Array;
  fogVisible: Uint8Array;
}

export interface SimSnapshot {
  seed: number;
  tick: number;
  historicalYear: number;
  yearLabel: string;
  seasonIndex: 0 | 1 | 2 | 3;
  clockState: SimClockState;
  speed: GameSpeed;
  eraTransitionPending: number | null;
  activeCrisisHold: { title: string; detail: string; suggestedNodeId: string } | null;
  player: SocietyState;
  societies: Array<{
    id: string;
    name: string;
    isPlayer: boolean;
    archetypeId: ArchetypeId;
    era: number;
    eraScore: number;
    culturalTrack: CulturalTrackId;
    population: number;
    capitalTileIdx: number;
    controlledCount: number;
    unlockedCount: number;
    tradeVolume: number;
    unlockedNodes: string[];
    overlordId: string | null;
    discovered: boolean;
  }>;
  tradeRoutes: TradeRouteSnapshot[];
  recentEvents: SimEventLog[];
  renderBuffers: TileRenderBuffers;
  workerTickMs: number;
}

export type WorkerInMsg =
  | { type: 'INIT'; seed?: number; archetypeId: ArchetypeId; speed?: GameSpeed }
  | { type: 'SET_SPEED'; speed: GameSpeed }
  | { type: 'TOGGLE_PAUSE' }
  | { type: 'SET_CLOCK_STATE'; clockState: SimClockState }
  | { type: 'UNLOCK_NODE'; nodeId: string; viaCulturalExchange?: boolean }
  | { type: 'ACKNOWLEDGE_ERA_TRANSITION' }
  | { type: 'DISMISS_CRISIS_HOLD' }
  | { type: 'MANUAL_TICK'; steps?: number };

export type WorkerOutMsg =
  | { type: 'SNAPSHOT'; snapshot: SimSnapshot }
  | { type: 'ERROR'; message: string };
