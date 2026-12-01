import type {
  CapabilityId,
  CmpOp,
  EraSpec,
  MetricId,
  NodeAffordance,
  NodeEligibility,
  RegionTile,
  ResourceId,
  SocietyState,
  TreeDataset,
  TriggerPredicate,
  UnlockChannel,
} from '../types/game.ts';

function compare(a: number, cmp: CmpOp, b: number): boolean {
  switch (cmp) {
    case '>=': return a >= b;
    case '<=': return a <= b;
    case '>': return a > b;
    case '<': return a < b;
    case '==': return a === b;
  }
}

export interface EvalEnv {
  society: SocietyState;
  controlledTiles: RegionTile[];
  territorySpanKm: number;
  accessibleResources: Set<ResourceId>;
  localResources: Set<ResourceId>;
  minWinterTempC: number;
  maxEvapRatio: number;
  maxSlopeDeg: number;
  hasNavWaterway: boolean;
  hasCoastalSea: boolean;
  hasShallowLake: boolean;
  hasAquifer: boolean;
}

export function buildEvalEnv(society: SocietyState, allTiles: RegionTile[], mapWidth: number): EvalEnv {
  const controlledTiles = society.controlledTileIndices.map(i => allTiles[i]).filter(Boolean);
  const localResources = new Set<ResourceId>();
  let minWinterTempC = 30;
  let maxEvapRatio = 0;
  let maxSlopeDeg = 0;
  let hasNavWaterway = false;
  let hasCoastalSea = false;
  let hasShallowLake = false;
  let hasAquifer = false;
  let minX = 999, maxX = -1, minY = 999, maxY = -1;

  for (const t of controlledTiles) {
    minX = Math.min(minX, t.x);
    maxX = Math.max(maxX, t.x);
    minY = Math.min(minY, t.y);
    maxY = Math.max(maxY, t.y);
    minWinterTempC = Math.min(minWinterTempC, t.meanWinterTempC);
    maxEvapRatio = Math.max(maxEvapRatio, t.evaporationRatio);
    maxSlopeDeg = Math.max(maxSlopeDeg, t.slopeDeg);
    if (t.hasRiver || t.biome === 'river_floodplain') hasNavWaterway = true;
    if (t.isCoastal || t.biome === 'coastal_archipelago') hasCoastalSea = true;
    if (t.isLake || t.biome === 'shallow_lake_wetland') hasShallowLake = true;
    for (const [resKey, stock] of Object.entries(t.stocks)) {
      if (stock && stock.current > 0.5) {
        const r = resKey as ResourceId;
        localResources.add(r);
        if (r === 'subsurface_aquifer') hasAquifer = true;
        if (r === 'navigable_waterway') hasNavWaterway = true;
        if (r === 'coastal_monsoon_sea') hasCoastalSea = true;
      }
    }
  }

  const dx = Math.max(1, maxX - minX + 1);
  const dy = Math.max(1, maxY - minY + 1);
  const territorySpanKm = Math.round(Math.hypot(dx, dy) * 10 + society.era * (society.controlledTileIndices.length * 8));
  // Handle unused parameter lint cleanly
  void mapWidth;

  const accessibleResources = new Set<ResourceId>(localResources);
  for (const imp of Object.keys(society.importedInputs) as ResourceId[]) {
    if ((society.importedInputs[imp]?.length ?? 0) > 0) {
      accessibleResources.add(imp);
    }
  }

  return {
    society,
    controlledTiles,
    territorySpanKm,
    accessibleResources,
    localResources,
    minWinterTempC,
    maxEvapRatio,
    maxSlopeDeg,
    hasNavWaterway,
    hasCoastalSea,
    hasShallowLake,
    hasAquifer,
  };
}

export function evaluatePredicate(pred: TriggerPredicate, env: EvalEnv): boolean {
  switch (pred.op) {
    case 'always':
      return true;
    case 'metric': {
      const val = env.society.metrics[pred.key as MetricId] ?? 0;
      return compare(val, pred.cmp, pred.value);
    }
    case 'tile_env': {
      switch (pred.key) {
        case 'mean_winter_temp_c':
          return compare(env.minWinterTempC, pred.cmp, Number(pred.value));
        case 'evaporation_ratio':
          return compare(env.maxEvapRatio, pred.cmp, Number(pred.value));
        case 'slope_deg':
          return compare(env.maxSlopeDeg, pred.cmp, Number(pred.value));
        case 'territory_span_km':
          return compare(env.territorySpanKm, pred.cmp, Number(pred.value));
        case 'has_navigable_waterway':
          return env.hasNavWaterway === Boolean(pred.value);
        case 'has_coastal_sea':
          return env.hasCoastalSea === Boolean(pred.value);
        case 'has_shallow_lake':
          return env.hasShallowLake === Boolean(pred.value);
        case 'has_subsurface_aquifer':
          return env.hasAquifer === Boolean(pred.value);
      }
      return false;
    }
    case 'biome_in':
      return env.controlledTiles.some(t => pred.biomes.includes(t.biome));
    case 'resource_accessible':
      return env.accessibleResources.has(pred.resource);
    case 'capability':
      return env.society.capabilities.includes(pred.id);
    case 'node_unlocked':
      return env.society.unlockedNodes.includes(pred.id);
    case 'era':
      return compare(env.society.era, pred.cmp, pred.value);
    case 'sustained':
      return evaluatePredicate(pred.predicate, env);
    case 'all':
      return pred.clauses.every(c => evaluatePredicate(c, env));
    case 'any':
      return pred.clauses.some(c => evaluatePredicate(c, env));
    case 'not':
      return !evaluatePredicate(pred.clause, env);
  }
}

export function isBiomeLockedOut(aff: NodeAffordance, tiles: RegionTile[]): boolean {
  if (tiles.length === 0) return false;
  return tiles.every(t => (aff.ecological_affinities[t.biome] ?? 0) <= -1.0);
}

export function isLocallyResourceBlocked(
  aff: NodeAffordance,
  resources: Set<ResourceId>,
  tiles: RegionTile[]
): ResourceId[] {
  if (isBiomeLockedOut(aff, tiles)) {
    return aff.hard_local_resources.length > 0 ? [...aff.hard_local_resources] : [];
  }
  const missing: ResourceId[] = [];
  for (const r of aff.hard_local_resources) {
    if (!resources.has(r)) missing.push(r);
  }
  if (aff.hard_any_local_resources && aff.hard_any_local_resources.length > 0) {
    const hasAny = aff.hard_any_local_resources.some(r => resources.has(r));
    if (!hasAny) missing.push(aff.hard_any_local_resources[0]);
  }
  return missing;
}

export function computeEcologicalFit(aff: NodeAffordance, env: EvalEnv): number {
  let bonus = 0;
  for (const [key, weight] of Object.entries(aff.ecological_affinities)) {
    if (typeof weight !== 'number') continue;
    if (env.accessibleResources.has(key as ResourceId)) {
      bonus += weight * 0.5;
    } else if (env.controlledTiles.some(t => t.biome === key)) {
      bonus += weight * 0.7;
    }
  }
  return Math.max(0.1, Math.min(2.2, 1.0 + bonus));
}

export function evaluateAllNodes(
  tree: TreeDataset,
  affordances: Record<string, NodeAffordance>,
  env: EvalEnv,
  requiredDiffusionTicks: Record<string, number>,
  crisisActiveMap: Record<string, number>
): Record<string, NodeEligibility> {
  const s = env.society;
  const unlockedSet = new Set(s.unlockedNodes);
  const capSet = new Set<CapabilityId>(s.capabilities);
  const result: Record<string, NodeEligibility> = {};

  for (const node of tree.nodes) {
    const aff = affordances[node.id];
    const unlocked = unlockedSet.has(node.id);
    const ecologicalFit = aff ? computeEcologicalFit(aff, env) : 1.0;

    if (unlocked) {
      result[node.id] = {
        nodeId: node.id,
        eligible: false,
        unlocked: true,
        channel: 'local_invention',
        ecologicalFit,
        needActive: false,
        needUrgency: 0,
        diffusionProgress: 1,
        missingResources: [],
        missingPrereqs: [],
        blockReason: null,
        waivedViaCapability: false,
      };
      continue;
    }

    const triggerMet = evaluatePredicate(node.trigger_predicate, env);
    const needActive = node.trigger_type === 'need' && triggerMet;
    const needUrgency = needActive ? Math.max(1.0, crisisActiveMap[node.id] ?? 1.5) : 0;

    const biomeImpossible = aff ? isBiomeLockedOut(aff, env.controlledTiles) : false;
    const missingLocalOnly = aff ? isLocallyResourceBlocked(aff, env.localResources, env.controlledTiles) : [];
    const missingWithImports = aff ? isLocallyResourceBlocked(aff, env.accessibleResources, env.controlledTiles) : [];

    // Prerequisites check (with capability fallback for locally resource-blocked prereqs)
    const missingPrereqs: string[] = [];
    let waivedViaCapability = false;
    const reqCaps = new Set<CapabilityId>([
      ...(aff?.requires_capabilities ?? []),
      ...(node.prerequisite_capabilities ?? []),
    ]);
    const capsSatisfied = [...reqCaps].every(c => capSet.has(c));

    for (const pid of node.prerequisites) {
      if (unlockedSet.has(pid)) continue;
      const pAff = affordances[pid];
      const pBlocked = pAff ? (isLocallyResourceBlocked(pAff, env.accessibleResources, env.controlledTiles).length > 0 || isBiomeLockedOut(pAff, env.controlledTiles)) : false;
      if (pBlocked && capsSatisfied) {
        waivedViaCapability = true;
      } else {
        missingPrereqs.push(pid);
      }
    }

    for (const grp of node.any_of_prerequisites ?? []) {
      if (grp.length > 0 && !grp.some(pid => unlockedSet.has(pid))) {
        missingPrereqs.push(grp.join(' OR '));
      }
    }

    const reqTicks = requiredDiffusionTicks[aff?.diffusion_difficulty ?? 'moderate'] ?? 6;
    const exp = s.diffusionExposure[node.id];
    const diffusionProgress = exp ? Math.min(1, exp.ticks / reqTicks) : 0;
    const canDiffuse = Boolean(exp && exp.ticks >= reqTicks && node.era <= s.era + 1);
    const canCrisisAdapt = needActive && node.era <= s.era + 1 && capsSatisfied;

    let channel: UnlockChannel = 'locked';
    let eligible = false;
    let blockReason: string | null = null;

    if (canDiffuse && (missingPrereqs.length > 0 || biomeImpossible || missingWithImports.length > 0)) {
      channel = 'neighbor_diffusion';
      eligible = true;
    } else if (biomeImpossible || missingWithImports.length > 0) {
      channel = 'locked';
      eligible = false;
      blockReason = biomeImpossible
        ? `Blocked locally by ${env.controlledTiles[0]?.biome ?? 'biome'} ecology (unlockable via Cultural Exchange)`
        : `Missing resource locally: ${missingWithImports.join(', ')} (import via trade or Cultural Exchange)`;
    } else if (missingPrereqs.length === 0 && (triggerMet || node.era <= s.era)) {
      // If Era gate passes and prereqs met: player can research ready nodes in current era, or need nodes when triggered!
      if (node.era <= s.era + (triggerMet ? 1 : 0)) {
        if (node.trigger_type === 'need' && !triggerMet && node.era > s.era) {
          eligible = false;
          blockReason = `Need not yet triggered (${node.trigger_condition})`;
        } else {
          eligible = true;
          channel = missingLocalOnly.length > 0 ? 'imported_input' : 'local_invention';
        }
      } else {
        blockReason = `Requires Era ${node.era}`;
      }
    } else if (canCrisisAdapt && missingWithImports.length === 0 && !biomeImpossible) {
      eligible = true;
      channel = 'crisis_adaptation';
    } else if (canDiffuse) {
      eligible = true;
      channel = 'neighbor_diffusion';
    } else if (missingPrereqs.length > 0) {
      blockReason = `Requires: ${missingPrereqs.join(', ')}`;
    } else if (!capsSatisfied) {
      blockReason = `Missing capability: ${[...reqCaps].filter(c => !capSet.has(c)).join(', ')}`;
    } else {
      blockReason = `Condition pending: ${node.trigger_condition}`;
    }

    result[node.id] = {
      nodeId: node.id,
      eligible,
      unlocked: false,
      channel,
      ecologicalFit,
      needActive,
      needUrgency,
      diffusionProgress,
      sourceSocietyName: exp?.sourceSocietyName,
      missingResources: missingWithImports,
      missingPrereqs,
      blockReason,
      waivedViaCapability,
    };
  }

  return result;
}

export function evaluateEraCriteria(eraSpec: EraSpec, society: SocietyState, tree: TreeDataset): boolean {
  const rules = eraSpec.advancement_rules;
  const unlocked = new Set(society.unlockedNodes);
  const caps = new Set(society.capabilities);

  for (const nid of rules.required_nodes) {
    if (!unlocked.has(nid)) return false;
  }
  for (const cap of rules.required_capabilities) {
    if (!caps.has(cap)) return false;
  }
  if (rules.any_of_capabilities.length > 0 && !rules.any_of_capabilities.some(c => caps.has(c))) {
    return false;
  }
  for (const grp of rules.min_nodes_from) {
    const count = grp.nodes.filter(nid => unlocked.has(nid)).length;
    if (count < grp.min_count) return false;
  }
  const nodesInEra = tree.nodes.filter(n => n.era === eraSpec.number && unlocked.has(n.id)).length;
  if (nodesInEra < rules.min_nodes_in_era) return false;

  for (const [mKey, bound] of Object.entries(rules.metric_thresholds)) {
    const val = society.metrics[mKey as MetricId] ?? 0;
    if (bound.gte !== undefined && val < bound.gte) return false;
    if (bound.lte !== undefined && val > bound.lte) return false;
  }
  return true;
}
