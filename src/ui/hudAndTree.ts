import type {
  ArchetypeId,
  BiomeId,
  MetricId,
  NodeEligibility,
  RegionTile,
  SimSnapshot,
  SimulatorConfig,
  TechNode,
  TreeDataset,
} from '../types/game.ts';

export type TreeFilter = 'available' | 'needs' | 'exchange' | 'all';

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

export interface HudCallbacks {
  onSelectNodeToRead: (node: TechNode, elig: NodeEligibility) => void;
  onStartWorld: (archetypeId: ArchetypeId, seed: number) => void;
  onDismissCrisisHold: () => void;
}

export class HudAndTree {
  private tree: TreeDataset;
  private config: SimulatorConfig;
  private callbacks: HudCallbacks;

  private eraBadgeEl = document.getElementById('hud-era-badge')!;
  private yearEl = document.getElementById('hud-year')!;
  private metricsEl = document.getElementById('hud-metrics')!;
  private unlockedCounterEl = document.getElementById('unlocked-counter')!;
  private eraProgressEl = document.getElementById('era-progress-pill')!;
  private nodeListEl = document.getElementById('node-list')!;
  private eventTickerEl = document.getElementById('event-ticker')!;
  private tileTitleEl = document.getElementById('tile-title')!;
  private tileDetailEl = document.getElementById('tile-detail')!;
  private crisisBannerEl = document.getElementById('crisis-banner')!;
  private crisisBannerTextEl = document.getElementById('crisis-banner-text')!;
  private crisisLearnBtn = document.getElementById('btn-crisis-learn') as HTMLButtonElement;
  private crisisDismissBtn = document.getElementById('btn-crisis-dismiss') as HTMLButtonElement;
  private drillDownBtn = document.getElementById('btn-drilldown') as HTMLButtonElement;

  private atlasDialog = document.getElementById('atlas-dialog') as HTMLDialogElement;
  private atlasContentEl = document.getElementById('atlas-content')!;
  private newGameDialog = document.getElementById('newgame-dialog') as HTMLDialogElement;
  private archetypeGridEl = document.getElementById('archetype-grid')!;
  private seedInput = document.getElementById('input-seed') as HTMLInputElement;

  filter: TreeFilter = 'available';
  private latestSnapshot: SimSnapshot | null = null;
  private selectedArchetype: ArchetypeId = 'river_floodplain_cradle';
  private lastNodeListSig = '';

  constructor(tree: TreeDataset, config: SimulatorConfig, callbacks: HudCallbacks) {
    this.tree = tree;
    this.config = config;
    this.callbacks = callbacks;
    this.bindEvents();
    this.renderArchetypes();
  }

  private setupDialogFallback(dialog: HTMLDialogElement): void {
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const outside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      dialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e); });
      dialog.addEventListener('pointerup', (e) => { if (pressedOutside && outside(e)) dialog.close('backdrop'); });
    }
    dialog.addEventListener('close', () => {
      dialog.returnValue = '';
    });
  }

  private bindEvents(): void {
    this.setupDialogFallback(this.atlasDialog);
    this.setupDialogFallback(this.newGameDialog);

    document.querySelectorAll<HTMLButtonElement>('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.filter = (btn.dataset.filter as TreeFilter) || 'available';
        if (this.latestSnapshot) this.renderNodeList(this.latestSnapshot);
      });
    });

    this.nodeListEl.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-node-id]');
      if (!btn || !this.latestSnapshot) return;
      const nodeId = btn.dataset.nodeId!;
      const node = this.tree.nodes.find(n => n.id === nodeId);
      const elig = this.latestSnapshot.player.eligibilityCache[nodeId];
      if (node && elig) this.callbacks.onSelectNodeToRead(node, elig);
    });

    this.crisisLearnBtn.addEventListener('click', () => {
      const nid = this.latestSnapshot?.activeCrisisHold?.suggestedNodeId;
      if (!nid || !this.latestSnapshot) return;
      const node = this.tree.nodes.find(n => n.id === nid);
      const elig = this.latestSnapshot.player.eligibilityCache[nid];
      if (node && elig) this.callbacks.onSelectNodeToRead(node, elig);
    });

    this.crisisDismissBtn.addEventListener('click', () => {
      this.callbacks.onDismissCrisisHold();
    });

    document.getElementById('btn-atlas')!.addEventListener('click', () => {
      if (this.latestSnapshot) this.renderAtlas(this.latestSnapshot);
      if (!this.atlasDialog.open) this.atlasDialog.showModal();
    });
    document.getElementById('btn-close-atlas')!.addEventListener('click', () => this.atlasDialog.close());

    document.getElementById('btn-newgame')!.addEventListener('click', () => {
      if (!this.newGameDialog.open) this.newGameDialog.showModal();
    });
    document.getElementById('btn-close-newgame')!.addEventListener('click', () => this.newGameDialog.close());

    document.getElementById('btn-start-world')!.addEventListener('click', () => {
      const seed = Number(this.seedInput.value) || 202604;
      this.newGameDialog.close();
      this.callbacks.onStartWorld(this.selectedArchetype, seed);
    });
  }

  private renderArchetypes(): void {
    const fmt = (s: string) => s.replace(/_/g, ' ');
    this.archetypeGridEl.innerHTML = this.config.starting_archetypes
      .map((a) => {
        const sel = a.id === this.selectedArchetype ? ' selected' : '';
        return `<button type="button" class="arch-card${sel}" data-arch-id="${a.id}">
          <strong>${a.name}</strong><br/>
          <small>Biome: <code>${fmt(a.primary_biome)}</code></small><br/>
          <small>Guarantees: ${a.guaranteed_local_resources.slice(0, 5).map(fmt).join(', ')}...</small><br/>
          <small>Locally Blocked: ${a.blocked_local_tracks.map(fmt).join(', ')}</small>
        </button>`;
      })
      .join('');

    this.archetypeGridEl.querySelectorAll<HTMLButtonElement>('.arch-card').forEach((card) => {
      card.addEventListener('click', () => {
        this.selectedArchetype = card.dataset.archId as ArchetypeId;
        this.archetypeGridEl.querySelectorAll('.arch-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
      });
    });
  }

  update(snap: SimSnapshot): void {
    this.latestSnapshot = snap;
    const p = snap.player;
    const eraSpec = this.tree.eras.find(e => e.number === p.era);
    this.eraBadgeEl.textContent = `Era ${p.era}: ${eraSpec?.scope_label ?? ''}`;
    const clockTag = snap.clockState === 'LIVE_SIM' ? '' : ` [${snap.clockState.replace('_PAUSED', '')}]`;
    this.yearEl.textContent = `${snap.yearLabel} · Tick ${snap.tick}${clockTag}`;
    this.unlockedCounterEl.textContent = `${p.unlockedNodes.length} / ${this.tree.nodes.length}`;
    this.drillDownBtn.hidden = p.era < 4;

    const m = p.metrics;
    const metricDefs: Array<{ key: MetricId; label: string; fmt: string; warn: boolean }> = [
      { key: 'population', label: 'Pop', fmt: Math.round(m.population).toLocaleString(), warn: false },
      { key: 'food_surplus', label: 'Food', fmt: `${m.food_surplus >= 0 ? '+' : ''}${Math.round(m.food_surplus * 100)}%`, warn: m.food_surplus < 0 },
      { key: 'health_sanitation', label: 'Sanitation', fmt: `${Math.round(m.health_sanitation * 100)}%`, warn: m.health_sanitation < 0.45 },
      { key: 'social_cohesion', label: 'Cohesion', fmt: `${Math.round(m.social_cohesion * 100)}%`, warn: m.social_cohesion < 0.45 },
      { key: 'admin_load', label: 'Admin', fmt: m.admin_load.toFixed(2), warn: m.admin_load > 0.85 },
      { key: 'literacy', label: 'Literacy', fmt: `${Math.round(m.literacy * 100)}%`, warn: false },
      { key: 'trade_volume', label: 'Trade', fmt: `${Math.round(m.trade_volume * 100)}%`, warn: false },
      { key: 'resource_pressure', label: 'Pressure', fmt: `${Math.round(m.resource_pressure * 100)}%`, warn: m.resource_pressure > 0.50 },
    ];
    this.metricsEl.innerHTML = metricDefs
      .map(d => `<div class="metric-chip${d.warn ? ' warn' : ''}"><span>${d.label}:</span><strong>${d.fmt}</strong></div>`)
      .join('');

    if (snap.activeCrisisHold) {
      this.crisisBannerEl.hidden = false;
      this.crisisBannerTextEl.textContent = `${snap.activeCrisisHold.title}: ${snap.activeCrisisHold.detail}`;
    } else {
      this.crisisBannerEl.hidden = true;
    }

    if (eraSpec) {
      const capStr = p.capstoneAchieved ? ' — CAPSTONE ACHIEVED!' : '';
      this.eraProgressEl.textContent = `Era ${p.era} Goal (${p.eraSustainedTicks}/${eraSpec.advancement_rules.sustained_ticks} ticks)${capStr}: ${this.humanizeCriteria(eraSpec.advancement_criteria)}`;
    }

    this.eventTickerEl.innerHTML = snap.recentEvents
      .slice(0, 5)
      .map(ev => `<div class="event-item"><strong>[${ev.yearLabel}] ${ev.title}:</strong> ${ev.detail}</div>`)
      .join('');

    this.renderNodeList(snap);
    if (this.atlasDialog.open) this.renderAtlas(snap);
  }

  updateTileInspector(tileIdx: number, snap: SimSnapshot): void {
    const rb = snap.renderBuffers;
    const tx = tileIdx % rb.width;
    const ty = Math.floor(tileIdx / rb.width);
    const biome = BIOME_LIST[rb.biomeIds[tileIdx]] ?? 'temperate_woodland';
    const elev = rb.elevation[tileIdx];
    const wTemp = rb.winterTempC[tileIdx];
    const ownerIdx = rb.ownerIndex[tileIdx];
    const owner = ownerIdx >= 0 ? snap.societies[ownerIdx] : null;
    const flags = rb.terrainFlags[tileIdx];
    const features: string[] = [];
    if (flags & 1) features.push('Navigable River');
    if (flags & 2) features.push('Shallow Lake');
    if (flags & 4) features.push('Monsoon Coast');
    if (flags & 8) features.push('Charcoal Deforested');
    if (flags & 16) features.push('Saline Hardpan');
    if (flags & 32) features.push('Ore Seams');
    if (flags & 64) features.push('Standing Timber');
    if (flags & 128) features.push('Draft Cattle');
    const roofNote = wTemp <= 0 || biome === 'cold_tundra_boreal' ? 'steep snow roofs' : biome === 'arid_piedmont' || biome === 'hyper_arid_desert' ? 'flat arid roofs' : biome === 'high_mountain_puna' ? 'highland stone roofs' : 'biome-adapted roofs';
    this.tileTitleEl.textContent = `Tile (${tx}, ${ty}) — ${biome.replace(/_/g, ' ')}`;
    this.tileDetailEl.textContent = `${owner ? `Controlled by ${owner.name} (Era ${owner.era})` : 'Unclaimed'} · Elev ${elev}m · Winter ${wTemp}°C (${roofNote}) · ${features.join(', ') || 'Wild terrain'}`;
  }

  private renderNodeList(snap: SimSnapshot): void {
    const cache = snap.player.eligibilityCache;
    const cards: string[] = [];

    const sortedNodes = [...this.tree.nodes].sort((a, b) => {
      const ea = cache[a.id];
      const eb = cache[b.id];
      if ((ea?.needActive ? 1 : 0) !== (eb?.needActive ? 1 : 0)) return (eb?.needActive ? 1 : 0) - (ea?.needActive ? 1 : 0);
      if ((ea?.eligible ? 1 : 0) !== (eb?.eligible ? 1 : 0)) return (eb?.eligible ? 1 : 0) - (ea?.eligible ? 1 : 0);
      return a.era - b.era;
    });

    for (const node of sortedNodes) {
      const elig = cache[node.id];
      if (!elig) continue;
      if (this.filter === 'available' && !elig.eligible) continue;
      if (this.filter === 'needs' && node.trigger_type !== 'need') continue;
      if (this.filter === 'exchange' && elig.channel !== 'neighbor_diffusion' && elig.diffusionProgress === 0) continue;

      const cls = elig.unlocked
        ? 'unlocked'
        : elig.needActive
          ? 'need-active'
          : elig.channel === 'neighbor_diffusion'
            ? 'exchange'
            : !elig.eligible
              ? 'blocked'
              : '';

      const primary = node.wikipedia_articles.find(a => a.role === 'primary') ?? node.wikipedia_articles[0];
      const pillLabel = elig.unlocked
        ? 'Unlocked'
        : elig.eligible
          ? elig.channel === 'neighbor_diffusion'
            ? 'Cultural Exchange'
            : elig.needActive
              ? 'URGENT NEED'
              : 'Ready'
          : 'Locked';

      const reasonText = elig.unlocked
        ? this.humanizeCriteria(node.simulation_effects.population_and_metrics.slice(0, 2).join(' · '))
        : elig.blockReason
          ? this.humanizeBlockReason(elig.blockReason)
          : node.isometric_visual_changes.summary;

      const rawTitle = primary?.title ?? node.name;
      const shortTitle = rawTitle.length > 24 ? `${rawTitle.slice(0, 23).trimEnd()}…` : rawTitle;
      const fullBtnTitle = `Read "${rawTitle}" & Unlock`;
      const btnLabel = elig.unlocked ? 'Re-Read Article' : elig.eligible ? `Read "${shortTitle}" & Unlock` : 'Preview Article';

      cards.push(`
        <article class="node-card ${cls}">
          <div class="node-card-head">
            <div>
              <div class="node-title">${node.name}</div>
              <div class="node-tags">Era ${node.era} · ${node.tree.toUpperCase()} · ${node.trigger_type.toUpperCase()}</div>
            </div>
            <span class="count-pill">${pillLabel}</span>
          </div>
          <div class="node-reason">${reasonText}</div>
          <div class="node-card-actions">
            <small>Fit: ${elig.ecologicalFit.toFixed(2)}x</small>
            <button type="button" class="${elig.eligible && !elig.unlocked ? 'primary-btn' : 'ctrl-btn'}" data-action="open-reader" data-node-id="${node.id}" title="${fullBtnTitle.replace(/"/g, '&quot;')}">${btnLabel}</button>
          </div>
        </article>
      `);
    }

    const html = cards.join('') || '<p style="padding:10px;color:#5a6270;">No nodes match this filter yet. Advance simulation ticks or switch filter tab.</p>';
    const sig = `${this.filter}:${snap.player.unlockedNodes.length}:${html.length}:${cards.slice(0, 3).join('').length}`;
    if (sig !== this.lastNodeListSig) {
      const prevScroll = this.nodeListEl.scrollTop;
      this.lastNodeListSig = sig;
      this.nodeListEl.innerHTML = html;
      this.nodeListEl.scrollTop = prevScroll;
    }
  }

  private humanizeBlockReason(reason: string): string {
    const byId = new Map(this.tree.nodes.map(n => [n.id, n.name]));
    const withNames = reason.replace(/[a-z]+(?:_[a-z]+)+/g, tok => byId.get(tok) ?? tok);
    return this.humanizeCriteria(withNames);
  }

  private humanizeCriteria(text: string): string {
    const known: Record<string, string> = {
      food_preservation_capable: 'food preservation',
      sedentary_agriculture_capable: 'sedentary agriculture',
      craft_and_textile_capable: 'crafts & textiles',
      urban_water_capable: 'urban water & sanitation',
      civic_governance_capable: 'civic governance',
      recordkeeping_capable: 'recordkeeping',
      early_metallurgy_capable: 'early metallurgy',
      food_surplus: 'food surplus',
      health_sanitation: 'sanitation',
      social_cohesion: 'cohesion',
      trade_volume: 'trade',
      admin_load: 'admin load',
    };
    return text.replace(/[a-z]+(?:_[a-z]+)+/g, (tok) => {
      if (known[tok]) return known[tok];
      return tok.replace(/_capable$/, '').replace(/_/g, ' ');
    });
  }

  private renderAtlas(snap: SimSnapshot): void {
    const rows = snap.societies
      .filter(s => s.discovered)
      .sort((a, b) => b.eraScore - a.eraScore)
      .map(s => `
        <tr>
          <td><strong>${s.isPlayer ? '★ ' : ''}${s.name}</strong></td>
          <td>${s.archetypeId.replace(/_/g, ' ')}</td>
          <td>Era ${s.era} (${s.eraScore})</td>
          <td>${Math.round(s.population).toLocaleString()}</td>
          <td>${s.unlockedCount} / 71</td>
          <td>${s.culturalTrack.replace(/_/g, ' ')}</td>
          <td>${Math.round(s.tradeVolume * 100)}%</td>
        </tr>
      `)
      .join('');

    const routesHtml = snap.tradeRoutes.length > 0
      ? snap.tradeRoutes.slice(0, 10).map(r => `<li><code>${r.resource}</code> (${r.isMaritime ? 'Maritime' : 'Overland'} flow ${r.flow}) from ${r.fromSocietyId} -> ${r.toSocietyId}</li>`).join('')
      : '<li>No active long-distance import routes opened yet. Advance to Era 2–3 barter/shipping.</li>';

    this.atlasContentEl.innerHTML = `
      <table class="atlas-table">
        <thead>
          <tr><th>Society</th><th>Ecology</th><th>Era</th><th>Population</th><th>Techs</th><th>Cultural Track</th><th>Trade</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
      <h3>Active Resource Complementarity Routes</h3>
      <ul>${routesHtml}</ul>
    `;
  }
}

export type { RegionTile };
