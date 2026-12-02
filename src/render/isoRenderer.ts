import type {
  BiomeId,
  ClimateMorphology,
  LandmarkPlacement,
  SimSnapshot,
} from '../types/game.ts';
import { AssetLoader } from './assetLoader.ts';

const BIOME_LIST: BiomeId[] = [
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

const BIOME_FALLBACK_FILL: Record<BiomeId, string> = {
  river_floodplain: '#534A3A',
  temperate_woodland: '#4C6B3C',
  arid_piedmont: '#B38961',
  grassland_steppe: '#BEA159',
  high_mountain_puna: '#6A6E74',
  shallow_lake_wetland: '#4A7B6B',
  tropical_forest: '#235230',
  tropical_savanna: '#C19A45',
  coastal_archipelago: '#2FA19F',
  cold_tundra_boreal: '#8D9A87',
  hyper_arid_desert: '#D9A36A',
};

const OWNER_RING_COLORS = [
  '#E0A426', '#D14B3A', '#3B82C4', '#49A36B', '#9D5BB8',
  '#E07026', '#2FA39A', '#C24C86', '#7F963B', '#5E6CC2',
  '#B8743B', '#3E8C7D', '#C95A5A', '#737E8C', '#AA8E2D', '#5282B8',
];

export interface CameraState {
  centerTx: number;
  centerTy: number;
  zoom: number;
  districtDrillDown: boolean;
}

export interface RendererTelemetry {
  fps: number;
  frameCount: number;
  lastFrameMs: number;
  p95FrameMs: number;
  maxFrameMs: number;
  tilesRenderedLastFrame: number;
  workerTickMs: number;
}

declare global {
  interface Window {
    __WIKITREE_TELEMETRY__?: RendererTelemetry;
  }
}

export function resolveClimateMorphology(biome: BiomeId, winterTempC: number, elevM: number): ClimateMorphology {
  if (biome === 'cold_tundra_boreal' || winterTempC <= 0 || (biome === 'high_mountain_puna' && elevM > 3800)) {
    return 'snow_pitched';
  }
  if (biome === 'arid_piedmont' || biome === 'hyper_arid_desert') return 'arid_flat';
  if (biome === 'river_floodplain' || biome === 'shallow_lake_wetland' || biome === 'tropical_forest') return 'wet_stilt';
  if (biome === 'high_mountain_puna') return 'highland_stone';
  return 'temperate_gable';
}

export class IsoRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private assets: AssetLoader;
  private snapshot: SimSnapshot | null = null;
  camera: CameraState = { centerTx: 31, centerTy: 23, zoom: 1.0, districtDrillDown: false };
  selectedTileIdx: number | null = null;
  hoveredTileIdx: number | null = null;

  private rafId = 0;
  private running = false;
  private animTimeSec = 0;
  private lastRafMs = 0;
  private frameTimes: number[] = [];
  private onTileClick?: (tileIdx: number) => void;

  // Offscreen smoke / particle pool
  private isDragging = false;
  private dragMoved = false;
  private dragLastX = 0;
  private dragLastY = 0;

  constructor(canvas: HTMLCanvasElement, assets: AssetLoader, onTileClick?: (tileIdx: number) => void) {
    this.canvas = canvas;
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) throw new Error('Canvas 2D context unavailable');
    this.ctx = context;
    this.assets = assets;
    this.onTileClick = onTileClick;
    this.bindInputEvents();
  }

  setSnapshot(snap: SimSnapshot, recenterOnEraChange = false): void {
    const prevEra = this.snapshot?.player.era;
    this.snapshot = snap;
    if (!this.snapshot || recenterOnEraChange || (prevEra !== undefined && prevEra !== snap.player.era)) {
      this.centerOnPlayerCapital();
    }
    this.updateTelemetry(0, snap.workerTickMs);
  }

  centerOnPlayerCapital(): void {
    if (!this.snapshot) return;
    const capIdx = this.snapshot.player.capitalTileIdx;
    const w = this.snapshot.renderBuffers.width;
    this.camera.centerTx = capIdx % w;
    this.camera.centerTy = Math.floor(capIdx / w);
    const eraZoom: Record<number, number> = { 1: 1.8, 2: 1.45, 3: 1.15, 4: 0.9, 5: this.camera.districtDrillDown ? 1.55 : 0.72 };
    this.camera.zoom = eraZoom[this.snapshot.player.era] ?? 1.0;
  }

  setZoom(nextZoom: number): void {
    this.camera.zoom = Math.max(0.42, Math.min(2.6, nextZoom));
  }

  toggleDistrictDrillDown(): boolean {
    this.camera.districtDrillDown = !this.camera.districtDrillDown;
    this.centerOnPlayerCapital();
    return this.camera.districtDrillDown;
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.lastRafMs = performance.now();
    const loop = (now: number) => {
      if (!this.running) return;
      const dt = Math.min(100, Math.max(1, now - this.lastRafMs));
      this.lastRafMs = now;
      this.animTimeSec += dt / 1000;
      const renderStart = performance.now();
      const tilesDrawn = this.renderFrame();
      const renderCost = performance.now() - renderStart;
      this.updateTelemetry(renderCost, this.snapshot?.workerTickMs ?? 0, tilesDrawn);
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.rafId);
  }

  private updateTelemetry(renderCostMs: number, workerTickMs: number, tilesRendered = 0): void {
    if (renderCostMs > 0) {
      this.frameTimes.push(renderCostMs);
      if (this.frameTimes.length > 120) this.frameTimes.shift();
    }
    const sorted = [...this.frameTimes].sort((a, b) => a - b);
    const p95 = sorted.length > 0 ? sorted[Math.floor(sorted.length * 0.95)] : 0;
    const maxF = sorted.length > 0 ? sorted[sorted.length - 1] : 0;
    const avgCost = sorted.length > 0 ? sorted.reduce((s, v) => s + v, 0) / sorted.length : 16.6;
    const estFps = Math.min(60, Math.round(1000 / Math.max(16.6, avgCost)));
    window.__WIKITREE_TELEMETRY__ = {
      fps: estFps,
      frameCount: this.frameTimes.length,
      lastFrameMs: Math.round(renderCostMs * 100) / 100,
      p95FrameMs: Math.round(p95 * 100) / 100,
      maxFrameMs: Math.round(maxF * 100) / 100,
      tilesRenderedLastFrame: tilesRendered,
      workerTickMs,
    };
  }

  private bindInputEvents(): void {
    this.canvas.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      this.dragMoved = false;
      this.dragLastX = e.clientX;
      this.dragLastY = e.clientY;
      this.canvas.setPointerCapture(e.pointerId);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (this.isDragging) {
        const dx = e.clientX - this.dragLastX;
        const dy = e.clientY - this.dragLastY;
        if (Math.hypot(dx, dy) > 3) this.dragMoved = true;
        this.dragLastX = e.clientX;
        this.dragLastY = e.clientY;
        const tileW = 64 * this.camera.zoom;
        const tileH = 32 * this.camera.zoom;
        // Inverse 2:1 iso pan delta
        const dIsoX = -dx / tileW - dy / tileH;
        const dIsoY = dx / tileW - dy / tileH;
        const maxW = (this.snapshot?.renderBuffers.width ?? 64) - 1;
        const maxH = (this.snapshot?.renderBuffers.height ?? 48) - 1;
        this.camera.centerTx = Math.max(0, Math.min(maxW, this.camera.centerTx + dIsoX));
        this.camera.centerTy = Math.max(0, Math.min(maxH, this.camera.centerTy + dIsoY));
      } else {
        const rect = this.canvas.getBoundingClientRect();
        const hit = this.screenToTile(e.clientX - rect.left, e.clientY - rect.top);
        this.hoveredTileIdx = hit;
      }
    });

    this.canvas.addEventListener('pointerup', (e) => {
      this.isDragging = false;
      if (!this.dragMoved) {
        const rect = this.canvas.getBoundingClientRect();
        const hit = this.screenToTile(e.clientX - rect.left, e.clientY - rect.top);
        if (hit !== null) {
          this.selectedTileIdx = hit;
          this.onTileClick?.(hit);
        }
      }
    });

    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const factor = e.deltaY > 0 ? 0.9 : 1.1;
      this.setZoom(this.camera.zoom * factor);
    }, { passive: false });
  }

  private tileToScreen(tx: number, ty: number, elevM: number): [number, number] {
    const viewW = this.canvas.clientWidth || 1280;
    const viewH = this.canvas.clientHeight || 720;
    const halfW = 32 * this.camera.zoom;
    const halfH = 16 * this.camera.zoom;
    const dtx = tx - this.camera.centerTx;
    const dty = ty - this.camera.centerTy;
    const sx = viewW / 2 + (dtx - dty) * halfW;
    const sy = viewH / 2 + (dtx + dty) * halfH - (elevM / 450) * 6 * this.camera.zoom;
    return [sx, sy];
  }

  screenToTile(sx: number, sy: number): number | null {
    if (!this.snapshot) return null;
    const viewW = this.canvas.clientWidth || 1280;
    const viewH = this.canvas.clientHeight || 720;
    const halfW = 32 * this.camera.zoom;
    const halfH = 16 * this.camera.zoom;
    const dx = sx - viewW / 2;
    const dy = sy - viewH / 2;
    const roughTx = this.camera.centerTx + 0.5 * (dx / halfW + dy / halfH);
    const roughTy = this.camera.centerTy + 0.5 * (dy / halfH - dx / halfW);

    const rb = this.snapshot.renderBuffers;
    const minTx = Math.max(0, Math.floor(roughTx) - 5);
    const maxTx = Math.min(rb.width - 1, Math.ceil(roughTx) + 5);
    const minTy = Math.max(0, Math.floor(roughTy) - 5);
    const maxTy = Math.min(rb.height - 1, Math.ceil(roughTy) + 5);

    // Reverse Painter's order: frontmost elevated tile top diamonds win first
    for (let sum = maxTx + maxTy; sum >= minTx + minTy; sum--) {
      const txStart = Math.max(minTx, sum - maxTy);
      const txEnd = Math.min(maxTx, sum - minTy);
      for (let tx = txStart; tx <= txEnd; tx++) {
        const ty = sum - tx;
        const idx = ty * rb.width + tx;
        const [cx, cy] = this.tileToScreen(tx, ty, rb.elevation[idx]);
        if (Math.abs(sx - cx) / halfW + Math.abs(sy - cy) / halfH <= 1.0) {
          return idx;
        }
      }
    }

    // Fallback: match raised terrain side skirts when hovering a cliff edge
    for (let sum = maxTx + maxTy; sum >= minTx + minTy; sum--) {
      const txStart = Math.max(minTx, sum - maxTy);
      const txEnd = Math.min(maxTx, sum - minTy);
      for (let tx = txStart; tx <= txEnd; tx++) {
        const ty = sum - tx;
        const idx = ty * rb.width + tx;
        const elev = rb.elevation[idx];
        const [cx, cy] = this.tileToScreen(tx, ty, elev);
        const skirtH = Math.max(4, Math.ceil((Math.max(0, elev) / 450) * 6 * this.camera.zoom + 5 * this.camera.zoom));
        const dxTile = Math.abs(sx - cx);
        if (dxTile <= halfW && sy >= cy && sy <= cy + halfH * (1 - dxTile / halfW) + skirtH) {
          return idx;
        }
      }
    }

    return null;
  }

  private renderFrame(): number {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cssW = this.canvas.clientWidth || this.canvas.width;
    const cssH = this.canvas.clientHeight || this.canvas.height;
    const targetW = Math.round(cssW * dpr);
    const targetH = Math.round(cssH * dpr);
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }

    const ctx = this.ctx;
    ctx.save();
    ctx.scale(dpr, dpr);

    // Subtle atmospheric background gradient modulated by season
    const season = this.snapshot?.seasonIndex ?? 0;
    const skyColors = ['#182430', '#1B252E', '#21222B', '#14202E'];
    ctx.fillStyle = skyColors[season];
    ctx.fillRect(0, 0, cssW, cssH);

    if (!this.snapshot) {
      ctx.fillStyle = '#D9D2C5';
      ctx.font = '16px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Initializing procedural world...', cssW / 2, cssH / 2);
      ctx.restore();
      return 0;
    }

    const snap = this.snapshot;
    const rb = snap.renderBuffers;
    const tileW = 64 * this.camera.zoom;
    const tileH = 32 * this.camera.zoom;
    const spriteW = 128 * this.camera.zoom * 0.5;
    const spriteH = 112 * this.camera.zoom * 0.5;
    const anchorYRatio = 78 / 112;

    // Frustum culling bounds in tile coordinates
    const corners = [
      this.approxTileFromScreen(0, 0, cssW, cssH),
      this.approxTileFromScreen(cssW, 0, cssW, cssH),
      this.approxTileFromScreen(0, cssH, cssW, cssH),
      this.approxTileFromScreen(cssW, cssH, cssW, cssH),
    ];
    const minTx = Math.max(0, Math.floor(Math.min(...corners.map(c => c[0])) - 3));
    const maxTx = Math.min(rb.width - 1, Math.ceil(Math.max(...corners.map(c => c[0])) + 3));
    const minTy = Math.max(0, Math.floor(Math.min(...corners.map(c => c[1])) - 3));
    const maxTy = Math.min(rb.height - 1, Math.ceil(Math.max(...corners.map(c => c[1])) + 3));

    const playerUnlocked = new Set(snap.player.unlockedNodes);
    const hasOxPlow = playerUnlocked.has('animal_domestication') && playerUnlocked.has('ox_drawn_plow');
    const hasStripMine = playerUnlocked.has('shaft_and_opencast_mining');
    const hasCanals = playerUnlocked.has('canal_irrigation');
    const hasRoads = playerUnlocked.has('imperial_roads_postal_relay') || playerUnlocked.has('wheel_and_chariot');

    // Index landmarks by macroTileIdx
    const landmarksByTile = new Map<number, LandmarkPlacement[]>();
    for (const s of snap.societies) {
      if (!s.discovered) continue;
      // Player landmarks from full player object; AI gets representative capital cluster
      const list = s.isPlayer
        ? snap.player.landmarks
        : [{
            id: `${s.id}_cap`,
            assetId: s.era >= 4 ? 'civ_ziggurat_pyramid_temple_platform' : s.era >= 2 ? 'house_mudbrick_stilt_dwelling' : 'house_paleolithic_lean_to_hearth',
            nodeId: 'stone_tools_oldowan_acheulean',
            macroTileIdx: s.capitalTileIdx,
            worldX_m: 0,
            worldY_m: 0,
            createdEra: s.era,
            prominence: 60,
            culturalTrack: s.culturalTrack,
          }];
      for (const lm of list) {
        const arr = landmarksByTile.get(lm.macroTileIdx);
        if (arr) arr.push(lm);
        else landmarksByTile.set(lm.macroTileIdx, [lm]);
      }
    }

    let tilesDrawn = 0;

    // Painter's back-to-front diamond diagonal traversal
    for (let sum = minTx + minTy; sum <= maxTx + maxTy; sum++) {
      const txStart = Math.max(minTx, sum - maxTy);
      const txEnd = Math.min(maxTx, sum - minTy);
      for (let tx = txStart; tx <= txEnd; tx++) {
        const ty = sum - tx;
        const idx = ty * rb.width + tx;
        const elev = rb.elevation[idx];
        const [sx, sy] = this.tileToScreen(tx, ty, elev);
        // Tight screen-space viewport frustum cull (skips off-screen iso corners)
        if (sx < -spriteW || sx > cssW + spriteW || sy < -spriteH || sy > cssH + spriteH) {
          continue;
        }
        const biome = BIOME_LIST[rb.biomeIds[idx]] ?? 'temperate_woodland';
        const visible = rb.fogVisible[idx] === 1;
        tilesDrawn++;

        const flags = rb.terrainFlags[idx];
        const hasRiver = (flags & (1 << 0)) !== 0;
        const isLake = (flags & (1 << 1)) !== 0;
        const isCoastal = (flags & (1 << 2)) !== 0;
        const forestDegraded = (flags & (1 << 3)) !== 0;
        const salineHardpan = (flags & (1 << 4)) !== 0;
        const hasOre = (flags & (1 << 5)) !== 0;
        const hasOxen = (flags & (1 << 7)) !== 0;
        const winterTemp = rb.winterTempC[idx];
        const roofMorph = resolveClimateMorphology(biome, winterTemp, elev);

        // Layer 0: Isometric terrain skirt + Biome Base Tile (sprite or crisp diamond fallback)
        const skirtH = Math.max(4, Math.ceil((Math.max(0, elev) / 450) * 6 * this.camera.zoom + 5 * this.camera.zoom));
        this.drawTileSkirt(
          ctx,
          sx,
          sy,
          tileW,
          tileH,
          skirtH,
          visible ? '#2b333d' : '#141b24',
          visible ? '#1e252e' : '#10161e'
        );
        const climateVar = roofMorph === 'snow_pitched' ? 'snow_pitched' : undefined;
        const baseSprite = this.assets.getSpriteSync(`biome_tile_${biome}`, climateVar);
        if (baseSprite) {
          ctx.drawImage(baseSprite, sx - spriteW / 2 - 0.5, sy - spriteH * anchorYRatio - 0.5, spriteW + 1, spriteH + 1);
        } else {
          this.drawDiamond(ctx, sx, sy, tileW, tileH, BIOME_FALLBACK_FILL[biome], 'rgba(255,255,255,0.08)');
        }

        // Fog of war shroud for distant unrevealed tiles
        if (!visible) {
          this.drawDiamond(ctx, sx, sy, tileW, tileH, 'rgba(18,24,33,0.68)', 'none');
          continue;
        }

        // Layer 0.5: Hydrology Splines (Rivers, Lakes, Seas)
        if (hasRiver) {
          const rSprite = this.assets.getSpriteSync('hydro_river_channel_spline');
          if (rSprite) ctx.drawImage(rSprite, sx - spriteW / 2, sy - spriteH * anchorYRatio, spriteW, spriteH);
        }

        // Ownership Territory Border Highlight
        const ownerIdx = rb.ownerIndex[idx];
        if (ownerIdx >= 0) {
          const ringCol = OWNER_RING_COLORS[ownerIdx % OWNER_RING_COLORS.length];
          this.drawDiamond(ctx, sx, sy, tileW, tileH, 'rgba(255,255,255,0.03)', ringCol);
        }

        // Degraded charcoal deforestation / salinization visual feedback
        if (forestDegraded) {
          this.drawDiamond(ctx, sx, sy, tileW * 0.7, tileH * 0.7, 'rgba(92,74,54,0.38)', 'none');
        }
        if (salineHardpan) {
          this.drawDiamond(ctx, sx, sy, tileW * 0.72, tileH * 0.72, 'rgba(235,232,222,0.45)', 'none');
        }

        // Layer 1 & Layer 2/3/4: Owner combinatorial infrastructure + Climate-matched Landmarks
        const isPlayerTile = ownerIdx === 0;
        if (ownerIdx >= 0) {
          const ownerSoc = snap.societies[ownerIdx];
          const ownerUnlocked = new Set(ownerSoc?.unlockedNodes ?? []);

          // Agrarian combinatorial cue (ox plowing vs hand hoed)
          if (ownerSoc && (isPlayerTile ? hasOxPlow : ownerUnlocked.has('ox_drawn_plow')) && hasOxen && idx !== ownerSoc.capitalTileIdx) {
            const oxSprite = this.assets.getSpriteSync('agri_ox_ard_plowed_field', roofMorph);
            if (oxSprite) ctx.drawImage(oxSprite, sx - spriteW / 2, sy - spriteH * anchorYRatio, spriteW, spriteH);
          } else if (isPlayerTile && hasCanals && hasRiver && idx !== snap.player.capitalTileIdx) {
            const cSprite = this.assets.getSpriteSync('agri_river_canal_irrigation', roofMorph);
            if (cSprite) ctx.drawImage(cSprite, sx - spriteW / 2, sy - spriteH * anchorYRatio, spriteW, spriteH);
          } else if (isPlayerTile && hasRoads && idx !== snap.player.capitalTileIdx) {
            const rdSprite = this.assets.getSpriteSync('ind_imperial_paved_road_spline');
            if (rdSprite) ctx.drawImage(rdSprite, sx - spriteW / 2, sy - spriteH * anchorYRatio, spriteW, spriteH);
          }

          // Extractive strip mine visual cue
          if (hasOre && (isPlayerTile ? hasStripMine : ownerUnlocked.has('shaft_and_opencast_mining'))) {
            const mSprite = this.assets.getSpriteSync('res_terraced_opencast_mine', roofMorph);
            if (mSprite) ctx.drawImage(mSprite, sx - spriteW / 2, sy - spriteH * anchorYRatio, spriteW, spriteH);
          }
        } else if (hasOre) {
          const veinSprite = this.assets.getSpriteSync('res_surface_copper_tin_vein');
          if (veinSprite) ctx.drawImage(veinSprite, sx - spriteW / 2, sy - spriteH * anchorYRatio, spriteW, spriteH);
        }

        // Landmarks on tile (Climate roof morphology overrides applied automatically!)
        const tileLandmarks = landmarksByTile.get(idx);
        if (tileLandmarks && tileLandmarks.length > 0) {
          const sorted = [...tileLandmarks].sort((a, b) => b.prominence - a.prominence).slice(0, this.camera.districtDrillDown || snap.player.era <= 3 ? 2 : 1);
          sorted.forEach((lm, li) => {
            const lmSprite = this.assets.getSpriteSync(lm.assetId, roofMorph);
            const ox = li === 0 ? 0 : 12 * this.camera.zoom;
            const oy = li === 0 ? 0 : -6 * this.camera.zoom;
            if (lmSprite) {
              ctx.drawImage(lmSprite, sx + ox - spriteW / 2, sy + oy - spriteH * anchorYRatio, spriteW, spriteH);
            }
          });
          if (tileLandmarks.length > 1) {
            const badgeW = 24;
            const badgeH = 14;
            const bx = Math.round(sx + 10 * this.camera.zoom);
            const by = Math.round(sy - 20 * this.camera.zoom);
            ctx.save();
            ctx.fillStyle = 'rgba(24,30,40,0.88)';
            ctx.beginPath();
            ctx.roundRect(bx, by, badgeW, badgeH, 4);
            ctx.fill();
            ctx.fillStyle = '#F4EFE4';
            ctx.font = 'bold 9px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(`+${tileLandmarks.length}`, bx + badgeW / 2, by + badgeH / 2 + 0.5);
            ctx.restore();
          }
        }

        // Layer 5: Waterway x Tech Scaled Watercraft along rivers/coasts near settlements
        if ((hasRiver || isLake || isCoastal) && ownerIdx >= 0) {
          const ownerSoc = snap.societies[ownerIdx];
          const era = ownerSoc?.era ?? 1;
          const uSet = new Set(ownerSoc?.unlockedNodes ?? []);
          if (uSet.has('polished_stone_woodworking') || uSet.has('sail_and_river_shipping') || uSet.has('intercontinental_trade_networks')) {
            const boatTier = uSet.has('intercontinental_trade_networks')
              ? 'monsoon_era5'
              : isCoastal && uSet.has('sail_and_river_shipping')
                ? 'coast_era3'
                : uSet.has('sail_and_river_shipping') || era >= 3
                  ? 'river_era3'
                  : 'stream_era2';
            const boatSprite = this.assets.getSpriteSync('veh_watercraft_era_waterway_scaled', boatTier);
            if (boatSprite) {
              const bobX = Math.sin(this.animTimeSec * 1.4 + idx) * 6 * this.camera.zoom;
              const bobY = Math.cos(this.animTimeSec * 2.1 + idx) * 2 * this.camera.zoom;
              ctx.drawImage(boatSprite, sx + bobX - spriteW / 2, sy + bobY - spriteH * anchorYRatio, spriteW, spriteH);
            }
          }
        }

        // Layer 5b: Moving Citizen/Sledge/Caravan sprites on capitals & Era 1 clearing
        if (ownerIdx === 0 && idx === snap.player.capitalTileIdx) {
          const actorAsset = roofMorph === 'snow_pitched'
            ? 'veh_snow_runner_sledge'
            : playerUnlocked.has('standing_armies_and_logistics')
              ? 'agent_soldier_patrol_levy'
              : playerUnlocked.has('composite_projectiles') && snap.player.era <= 2
                ? 'agent_ranged_hunter_forager'
                : 'agent_era_scaled_citizen_band';
          const count = snap.player.era === 1 ? 3 : 2;
          for (let a = 0; a < count; a++) {
            const sp = this.assets.getSpriteSync(actorAsset);
            if (sp) {
              const phase = this.animTimeSec * 1.6 + a * 2.1;
              const ax = sx + Math.cos(phase) * 14 * this.camera.zoom;
              const ay = sy + Math.sin(phase) * 7 * this.camera.zoom;
              ctx.drawImage(sp, ax - spriteW / 2, ay - spriteH * anchorYRatio, spriteW, spriteH);
            }
          }
        }

        // Layer 6: VFX & Crisis Overlays on Player Capital
        if (ownerIdx === 0 && idx === snap.player.capitalTileIdx) {
          if (playerUnlocked.has('cast_iron_and_blast_furnace') || playerUnlocked.has('iron_smelting') || playerUnlocked.has('bronze_metallurgy') || playerUnlocked.has('african_iron_metallurgy')) {
            const smoke = this.assets.getSpriteSync('vfx_industrial_smoke_soot_plume');
            if (smoke) {
              const drift = Math.sin(this.animTimeSec * 2.0) * 3;
              ctx.drawImage(smoke, sx + drift - spriteW / 2, sy - 18 * this.camera.zoom - spriteH * anchorYRatio, spriteW, spriteH);
            }
          }
          if (snap.player.metrics.health_sanitation < 0.45 || snap.player.outbreakTicksRemaining > 0) {
            const miasma = this.assets.getSpriteSync('vfx_sanitation_disease_miasma');
            if (miasma) ctx.drawImage(miasma, sx - spriteW / 2, sy - 10 * this.camera.zoom - spriteH * anchorYRatio, spriteW, spriteH);
          } else if (snap.player.metrics.food_surplus < 0) {
            const drought = this.assets.getSpriteSync('vfx_drought_famine_withered_overlay');
            if (drought) ctx.drawImage(drought, sx - spriteW / 2, sy - spriteH * anchorYRatio, spriteW, spriteH);
          }
        }

        // Hover / Selected Tile Outline
        if (idx === this.selectedTileIdx || idx === this.hoveredTileIdx) {
          this.drawDiamond(
            ctx,
            sx,
            sy,
            tileW,
            tileH,
            'rgba(255,255,255,0.10)',
            idx === this.selectedTileIdx ? '#FFD166' : '#FFFFFF',
            idx === this.selectedTileIdx ? 2.2 : 1.3
          );
        }
      }
    }

    // Trade Route Splines & Frontier Threat Arcs
    for (const rt of snap.tradeRoutes) {
      const fromS = snap.societies.find(s => s.id === rt.fromSocietyId);
      const toS = snap.societies.find(s => s.id === rt.toSocietyId);
      if (!fromS || !toS || !fromS.discovered || !toS.discovered) continue;
      const fx = fromS.capitalTileIdx % rb.width;
      const fy = Math.floor(fromS.capitalTileIdx / rb.width);
      const tx = toS.capitalTileIdx % rb.width;
      const ty = Math.floor(toS.capitalTileIdx / rb.width);
      const [sx1, sy1] = this.tileToScreen(fx, fy, rb.elevation[fromS.capitalTileIdx]);
      const [sx2, sy2] = this.tileToScreen(tx, ty, rb.elevation[toS.capitalTileIdx]);
      ctx.save();
      ctx.strokeStyle = rt.isMaritime ? 'rgba(92, 198, 224, 0.50)' : 'rgba(235, 185, 72, 0.50)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 5]);
      ctx.lineDashOffset = -this.animTimeSec * 24;
      ctx.beginPath();
      ctx.moveTo(sx1, sy1);
      ctx.quadraticCurveTo((sx1 + sx2) / 2, Math.min(sy1, sy2) - 18 * this.camera.zoom, sx2, sy2);
      ctx.stroke();
      ctx.restore();
    }

    // Capital Nameplate Badges for Discovered Societies (HUD & badge collision avoidance)
    const overlayRects = this.getOverlayExclusionRects();
    const placedBadges: Array<{ x: number; y: number; w: number; h: number }> = [];
    const discoveredSocieties = snap.societies
      .filter(s => s.discovered)
      .sort((a, b) => Number(b.isPlayer) - Number(a.isPlayer));

    for (const s of discoveredSocieties) {
      const cx = s.capitalTileIdx % rb.width;
      const cy = Math.floor(s.capitalTileIdx / rb.width);
      const [sx, sy] = this.tileToScreen(cx, cy, rb.elevation[s.capitalTileIdx]);
      if (sx < 12 || sx > cssW - 12 || sy < 12 || sy > cssH - 12) continue;

      ctx.save();
      const label = `${s.isPlayer ? '★ ' : ''}${s.name} (E${s.era})`;
      ctx.font = s.isPlayer ? 'bold 11px system-ui, sans-serif' : '10px system-ui, sans-serif';
      const tw = Math.ceil(ctx.measureText(label).width) + 14;
      const bh = 20;
      const bx = Math.max(8, Math.min(cssW - tw - 8, Math.round(sx - tw / 2)));

      const candidateYs = [
        Math.round(sy - 38 * this.camera.zoom),
        Math.round(sy + 18 * this.camera.zoom),
        Math.round(sy - 60 * this.camera.zoom),
      ];

      let chosenBy: number | null = null;
      for (const cyPos of candidateYs) {
        if (cyPos < 8 || cyPos + bh > cssH - 8) continue;
        const rect = { x: bx, y: cyPos, w: tw, h: bh };
        if (overlayRects.some(o => this.rectsOverlap(rect, o))) continue;
        if (placedBadges.some(p => this.rectsOverlap(rect, p))) continue;
        chosenBy = cyPos;
        placedBadges.push(rect);
        break;
      }

      if (chosenBy === null) {
        ctx.restore();
        continue;
      }

      ctx.fillStyle = s.isPlayer ? 'rgba(20, 42, 74, 0.90)' : 'rgba(26, 28, 34, 0.80)';
      ctx.strokeStyle = s.isPlayer ? '#FFD166' : 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(bx, chosenBy, tw, bh, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = s.isPlayer ? '#FFF5D6' : '#E2DDD4';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, bx + tw / 2, chosenBy + bh / 2 + 0.5);
      ctx.restore();
    }

    ctx.restore();
    return tilesDrawn;
  }

  private getOverlayExclusionRects(): Array<{ x: number; y: number; w: number; h: number }> {
    const canvasRect = this.canvas.getBoundingClientRect();
    const pad = 6;
    const ids = ['era-progress-pill', 'crisis-banner', 'tile-inspector', 'event-ticker'];
    const rects: Array<{ x: number; y: number; w: number; h: number }> = [];
    for (const id of ids) {
      const el = document.getElementById(id);
      if (!el || el.hidden) continue;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) continue;
      rects.push({
        x: r.left - canvasRect.left - pad,
        y: r.top - canvasRect.top - pad,
        w: r.width + pad * 2,
        h: r.height + pad * 2,
      });
    }
    return rects;
  }

  private rectsOverlap(
    a: { x: number; y: number; w: number; h: number },
    b: { x: number; y: number; w: number; h: number }
  ): boolean {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  private drawTileSkirt(
    ctx: CanvasRenderingContext2D,
    sx: number,
    sy: number,
    w: number,
    h: number,
    skirtH: number,
    leftColor: string,
    rightColor: string
  ): void {
    ctx.fillStyle = leftColor;
    ctx.beginPath();
    ctx.moveTo(sx - w / 2, sy);
    ctx.lineTo(sx, sy + h / 2);
    ctx.lineTo(sx, sy + h / 2 + skirtH);
    ctx.lineTo(sx - w / 2, sy + skirtH);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = rightColor;
    ctx.beginPath();
    ctx.moveTo(sx + w / 2, sy);
    ctx.lineTo(sx, sy + h / 2);
    ctx.lineTo(sx, sy + h / 2 + skirtH);
    ctx.lineTo(sx + w / 2, sy + skirtH);
    ctx.closePath();
    ctx.fill();
  }

  private approxTileFromScreen(sx: number, sy: number, viewW: number, viewH: number): [number, number] {
    const halfW = 32 * this.camera.zoom;
    const halfH = 16 * this.camera.zoom;
    const dx = sx - viewW / 2;
    const dy = sy - viewH / 2;
    const dtx = 0.5 * (dx / halfW + dy / halfH);
    const dty = 0.5 * (dy / halfH - dx / halfW);
    return [this.camera.centerTx + dtx, this.camera.centerTy + dty];
  }

  private drawDiamond(
    ctx: CanvasRenderingContext2D,
    sx: number,
    sy: number,
    w: number,
    h: number,
    fill: string,
    stroke: string,
    lineWidth = 1
  ): void {
    ctx.beginPath();
    ctx.moveTo(sx, sy - h / 2);
    ctx.lineTo(sx + w / 2, sy);
    ctx.lineTo(sx, sy + h / 2);
    ctx.lineTo(sx - w / 2, sy);
    ctx.closePath();
    if (fill !== 'none') {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke !== 'none') {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  }
}
