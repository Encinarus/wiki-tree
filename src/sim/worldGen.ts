import type {
  ArchetypeId,
  BiomeId,
  BiomeSpec,
  RegionTile,
  ResourceId,
  ResourceSpec,
  ResourceStock,
  SimulatorConfig,
} from '../types/game.ts';
import { fbm2D, nextRand } from './prng.ts';

const RICHNESS_AMOUNT: Record<string, number> = {
  geography: 100,
  very_high: 100,
  high: 80,
  medium: 55,
  low: 32,
};

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function classifyBiome(
  elevM: number,
  moisture: number,
  tempC: number,
  hasRiver: boolean,
  isLake: boolean,
  isCoastal: boolean,
  landNoise: number
): BiomeId {
  if (isCoastal && (landNoise < 0.52 || elevM < 220)) return 'coastal_archipelago';
  if (elevM >= 2550) return 'high_mountain_puna';
  if (tempC <= 3.5) return 'cold_tundra_boreal';
  if (isLake || (moisture >= 0.80 && elevM < 1800 && hasRiver)) return 'shallow_lake_wetland';
  if (hasRiver && elevM <= 420 && moisture >= 0.42) return 'river_floodplain';
  if (moisture <= 0.14 && tempC >= 16) return 'hyper_arid_desert';
  if (moisture <= 0.36 && elevM >= 350) return 'arid_piedmont';
  if (tempC >= 20 && moisture >= 0.72) return 'tropical_forest';
  if (tempC >= 19 && moisture >= 0.34) return 'tropical_savanna';
  if (moisture >= 0.50) return 'temperate_woodland';
  return 'grassland_steppe';
}

function populateTileStocks(
  biomeSpec: BiomeSpec,
  resourceMeta: Record<ResourceId, ResourceSpec>,
  stateRef: { prngState: number }
): Partial<Record<ResourceId, ResourceStock>> {
  const stocks: Partial<Record<ResourceId, ResourceStock>> = {};
  for (const [resKey, spec] of Object.entries(biomeSpec.resource_probabilities)) {
    const rId = resKey as ResourceId;
    if (nextRand(stateRef) <= spec.prob) {
      const baseAmt = RICHNESS_AMOUNT[spec.richness] ?? 50;
      const jitter = spec.richness === 'geography' ? 1.0 : 0.8 + 0.4 * nextRand(stateRef);
      const amt = Math.round(baseAmt * jitter);
      const meta = resourceMeta[rId];
      stocks[rId] = {
        initial: amt,
        current: amt,
        max: meta?.renewable ? Math.round(amt * 1.1) : amt,
      };
    }
  }
  return stocks;
}

function reinforceArchetypeTile(
  tile: RegionTile,
  biomeSpec: BiomeSpec,
  guar: ResourceId[],
  absent: ResourceId[],
  resourceMeta: Record<ResourceId, ResourceSpec>,
  stateRef: { prngState: number }
): void {
  tile.biome = biomeSpec.id;
  if (biomeSpec.id === 'river_floodplain') {
    tile.hasRiver = true;
    tile.riverFlow = Math.max(tile.riverFlow, 0.85);
    tile.elevationM = Math.min(tile.elevationM, 210);
  } else if (biomeSpec.id === 'shallow_lake_wetland') {
    tile.isLake = true;
    tile.moistureIndex = 0.88;
  } else if (biomeSpec.id === 'coastal_archipelago') {
    tile.isCoastal = true;
    tile.elevationM = Math.min(tile.elevationM, 380);
  } else if (biomeSpec.id === 'high_mountain_puna') {
    tile.elevationM = 3250;
    tile.meanTempC = 6.5;
    tile.meanWinterTempC = -4.0;
    tile.slopeDeg = 15;
  } else if (biomeSpec.id === 'arid_piedmont') {
    tile.moistureIndex = 0.24;
    tile.evaporationRatio = 0.72;
    tile.elevationM = 780;
  } else if (biomeSpec.id === 'tropical_forest') {
    tile.meanTempC = 26;
    tile.meanWinterTempC = 21;
    tile.moistureIndex = 0.86;
  }

  for (const r of absent) {
    delete tile.stocks[r];
  }
  for (const r of guar) {
    const meta = resourceMeta[r];
    const spec = biomeSpec.resource_probabilities[r];
    const minAmt = spec ? RICHNESS_AMOUNT[spec.richness] ?? 55 : 45;
    const existing = tile.stocks[r]?.current ?? 0;
    if (existing < minAmt) {
      const val = Math.round(minAmt * (0.9 + 0.2 * nextRand(stateRef)));
      tile.stocks[r] = {
        initial: val,
        current: val,
        max: meta?.renewable ? Math.round(val * 1.15) : val,
      };
    }
  }
}

export interface GeneratedWorld {
  width: number;
  height: number;
  tiles: RegionTile[];
  archetypeHomes: Record<string, number>;
  aiSeeds: Array<{ archetypeId: ArchetypeId; biome: BiomeId; tileIdx: number }>;
}

export function generateProceduralWorld(
  seed: number,
  playerArchetypeId: ArchetypeId,
  config: SimulatorConfig,
  stateRef: { prngState: number }
): GeneratedWorld {
  const width = config.interaction_rules.ai_society_simulation.world_macro_grid.width;
  const height = config.interaction_rules.ai_society_simulation.world_macro_grid.height;
  const biomesById = Object.fromEntries(config.biomes.map(b => [b.id, b])) as Record<BiomeId, BiomeSpec>;
  const resMeta = Object.fromEntries(config.resources.map(r => [r.id, r])) as Record<ResourceId, ResourceSpec>;
  const archById = Object.fromEntries(config.starting_archetypes.map(a => [a.id, a]));

  const tiles: RegionTile[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const nx = x / 11;
      const ny = y / 11;
      const landNoise = fbm2D(nx, ny, seed, 4);
      const ridgeNoise = Math.abs(fbm2D(nx * 1.3 + 12, ny * 1.3 + 5, seed + 17, 3) - 0.5) * 2;
      const elevM = Math.round(clamp((1 - ridgeNoise) * 3800 * Math.max(0.15, landNoise) + (landNoise > 0.72 ? 850 : 0), 10, 4600));
      const latFactor = Math.abs(y / (height - 1) - 0.5) * 2; // 0 = equator, 1 = pole
      const tempC = clamp(29 - latFactor * 36 - (elevM / 1000) * 5.2 + (fbm2D(nx * 0.8, ny * 0.8, seed + 51, 2) - 0.5) * 6, -12, 33);
      const winterTempC = clamp(tempC - (6 + latFactor * 14), -28, 25);
      const moistureIndex = clamp(fbm2D(nx * 0.9 + 30, ny * 0.9 + 20, seed + 93, 4) * 1.15 - (ridgeNoise < 0.2 ? 0.15 : 0), 0.04, 0.98);
      const evaporationRatio = clamp((tempC / 32) * 0.65 + (1 - moistureIndex) * 0.45, 0.1, 0.92);

      // River & coast geometry
      const riverBand = Math.abs(Math.sin(x * 0.19 + fbm2D(nx, ny, seed + 201, 2) * 2.5));
      const hasRiver = elevM < 900 && moistureIndex > 0.34 && riverBand < 0.14;
      const isLake = !hasRiver && moistureIndex > 0.78 && elevM < 1800 && landNoise > 0.42 && landNoise < 0.58;
      const isCoastal = landNoise < 0.39 || x === 0 || x === width - 1 || y === 0 || y === height - 1;
      const slopeDeg = Math.round(clamp((1 - ridgeNoise) * 22 + (elevM > 2000 ? 8 : 0), 1, 34));

      const biome = classifyBiome(elevM, moistureIndex, tempC, hasRiver, isLake, isCoastal, landNoise);
      const bSpec = biomesById[biome];
      const stocks = populateTileStocks(bSpec, resMeta, stateRef);
      if (hasRiver && !stocks.navigable_waterway) {
        stocks.navigable_waterway = { initial: 100, current: 100, max: 110 };
      }
      if (isCoastal && !stocks.coastal_monsoon_sea) {
        stocks.coastal_monsoon_sea = { initial: 100, current: 100, max: 100 };
      }

      tiles.push({
        idx,
        x,
        y,
        biome,
        elevationM: elevM,
        slopeDeg,
        meanTempC: Math.round(tempC * 10) / 10,
        meanWinterTempC: Math.round(winterTempC * 10) / 10,
        moistureIndex: Math.round(moistureIndex * 100) / 100,
        evaporationRatio: Math.round(evaporationRatio * 100) / 100,
        hasRiver,
        riverFlow: hasRiver ? 0.75 : 0,
        isLake,
        isCoastal,
        ownerSocietyId: null,
        stocks,
        forestDegraded: false,
        soilSalinity: 0,
        salineHardpan: false,
      });
    }
  }

  // Place player and distinct AI societies at well-spaced candidate coordinates
  const anchors: Array<[number, number]> = [
    [16, 22], [28, 18], [40, 22], [22, 32], [38, 34], [10, 14],
    [52, 14], [52, 34], [10, 38], [31, 8],  [32, 40], [6, 25],
    [57, 24], [18, 9],  [45, 10], [45, 39], [16, 40], [26, 26],
  ];
  // Put player close to map center (31, 23) for generous exploration margin
  const allArchs = config.starting_archetypes;
  const playerArch = archById[playerArchetypeId] || allArchs[0];
  const playerCenterIdx = 23 * width + 31;

  reinforceArchetypeTile(
    tiles[playerCenterIdx],
    biomesById[playerArch.primary_biome],
    playerArch.guaranteed_local_resources,
    playerArch.absent_local_resources,
    resMeta,
    stateRef
  );

  // Also ensure 2 adjacent neighborhood tiles carry complementary adjacent biomes/resources
  const adjOffsets = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  playerArch.adjacent_biomes.forEach((adjBiome, k) => {
    const [dx, dy] = adjOffsets[k % adjOffsets.length];
    const nIdx = (23 + dy) * width + (31 + dx);
    if (tiles[nIdx]) {
      tiles[nIdx].biome = adjBiome;
      tiles[nIdx].stocks = populateTileStocks(biomesById[adjBiome], resMeta, stateRef);
    }
  });

  // Ensure nearby trade corridor for trade-dependent archetypes (within 4 macro tiles = 40km!)
  if (playerArchetypeId === 'river_floodplain_cradle' || playerArchetypeId === 'coastal_archipelago' || playerArchetypeId === 'timber_poor_arid_piedmont') {
    const foilIdx = 21 * width + 34;
    const foilArch = archById.clay_poor_highland_puna;
    reinforceArchetypeTile(tiles[foilIdx], biomesById[foilArch.primary_biome], ['tin_ore', 'copper_ore', 'iron_ore', 'timber_forest', 'clay_beds'], [], resMeta, stateRef);
  }

  const aiSeeds: Array<{ archetypeId: ArchetypeId; biome: BiomeId; tileIdx: number }> = [];
  const usedIdx = new Set<number>([playerCenterIdx]);
  const targetAiCount = 15;
  let cursor = 0;

  // Guarantee at least one close neighbor (< 4 macro tiles) from a complementary archetype so Contact + Trade + Diffusion happen reliably!
  const nearbyPartnerCoords: Array<[number, number]> = [[34, 21], [27, 25], [35, 26], [28, 19]];
  for (let i = 0; i < nearbyPartnerCoords.length; i++) {
    const [ax, ay] = nearbyPartnerCoords[i];
    const tIdx = ay * width + ax;
    if (usedIdx.has(tIdx)) continue;
    const otherArch = allArchs[(allArchs.findIndex(a => a.id === playerArchetypeId) + 1 + i) % allArchs.length];
    reinforceArchetypeTile(
      tiles[tIdx],
      biomesById[otherArch.primary_biome],
      otherArch.guaranteed_local_resources,
      otherArch.absent_local_resources,
      resMeta,
      stateRef
    );
    usedIdx.add(tIdx);
    aiSeeds.push({ archetypeId: otherArch.id, biome: otherArch.primary_biome, tileIdx: tIdx });
  }

  while (aiSeeds.length < targetAiCount && cursor < anchors.length) {
    const [ax, ay] = anchors[cursor++];
    const tIdx = ay * width + ax;
    if (usedIdx.has(tIdx)) continue;
    const arch = allArchs[(aiSeeds.length + 1) % allArchs.length];
    reinforceArchetypeTile(
      tiles[tIdx],
      biomesById[arch.primary_biome],
      arch.guaranteed_local_resources,
      arch.absent_local_resources,
      resMeta,
      stateRef
    );
    usedIdx.add(tIdx);
    aiSeeds.push({ archetypeId: arch.id, biome: arch.primary_biome, tileIdx: tIdx });
  }

  return {
    width,
    height,
    tiles,
    archetypeHomes: { [playerArchetypeId]: playerCenterIdx },
    aiSeeds,
  };
}
