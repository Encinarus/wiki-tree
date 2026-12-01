import treeRaw from '../data/tech_society_tree.json';
import configRaw from '../data/simulator_config.json';
import quizRaw from '../data/quiz_bank.json';
import type {
  ArchetypeId,
  GameSpeed,
  QuizBank,
  SimSnapshot,
  SimulatorConfig,
  TreeDataset,
  WorkerInMsg,
  WorkerOutMsg,
} from './types/game.ts';
import { AssetLoader } from './render/assetLoader.ts';
import { IsoRenderer } from './render/isoRenderer.ts';
import { HudAndTree } from './ui/hudAndTree.ts';
import { WikiQuizModal } from './ui/wikiQuizModal.ts';
import { PlayerBot } from './playerSim/playerBot.ts';

const tree = treeRaw as unknown as TreeDataset;
const config = configRaw as unknown as SimulatorConfig;
const quizBank = quizRaw as unknown as QuizBank;

declare global {
  interface Window {
    __WIKITREE_BOT__?: PlayerBot;
    __WIKITREE_APP_STATUS__?: { workerReady: boolean; assetsReady: boolean; lastSnapshotTick: number };
  }
}

async function bootstrap(): Promise<void> {
  window.__WIKITREE_APP_STATUS__ = { workerReady: false, assetsReady: false, lastSnapshotTick: -1 };

  const worker = new Worker(new URL('./sim/sim.worker.ts', import.meta.url), { type: 'module' });
  const assets = new AssetLoader();
  let latestSnap: SimSnapshot | null = null;

  const canvas = document.getElementById('iso-canvas') as HTMLCanvasElement;
  const renderer = new IsoRenderer(canvas, assets, (tileIdx) => {
    if (latestSnap) hud.updateTileInspector(tileIdx, latestSnap);
  });

  const post = (msg: WorkerInMsg) => worker.postMessage(msg);

  const quizModal = new WikiQuizModal(quizBank, {
    onOpenPause: () => post({ type: 'SET_CLOCK_STATE', clockState: 'ARTICLE_READING_PAUSED' }),
    onCloseResume: () => post({ type: 'SET_CLOCK_STATE', clockState: 'LIVE_SIM' }),
    onPassUnlock: (nodeId, viaCulturalExchange) => {
      post({ type: 'UNLOCK_NODE', nodeId, viaCulturalExchange });
    },
  });

  const hud = new HudAndTree(tree, config, {
    onSelectNodeToRead: (node, elig) => {
      void quizModal.open(node, elig.channel, elig.sourceSocietyName);
    },
    onStartWorld: (archetypeId: ArchetypeId, seed: number) => {
      post({ type: 'INIT', archetypeId, seed, speed: 1 });
    },
    onDismissCrisisHold: () => post({ type: 'DISMISS_CRISIS_HOLD' }),
  });

  const pauseBtn = document.getElementById('btn-pause') as HTMLButtonElement;
  const drillBtn = document.getElementById('btn-drilldown') as HTMLButtonElement;
  const botBtn = document.getElementById('btn-toggle-simbot') as HTMLButtonElement;

  const bot = new PlayerBot((running) => {
    botBtn.classList.toggle('active', running);
    botBtn.textContent = running ? 'Stop Bot' : 'Auto-Player';
  });
  window.__WIKITREE_BOT__ = bot;

  pauseBtn.addEventListener('click', () => post({ type: 'TOGGLE_PAUSE' }));
  document.querySelectorAll<HTMLButtonElement>('.speed-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sp = Number(btn.dataset.speed) as GameSpeed;
      document.querySelectorAll('.speed-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      post({ type: 'SET_SPEED', speed: sp });
    });
  });

  document.getElementById('btn-recenter')!.addEventListener('click', () => renderer.centerOnPlayerCapital());
  drillBtn.addEventListener('click', () => {
    const active = renderer.toggleDistrictDrillDown();
    drillBtn.classList.toggle('active', active);
    drillBtn.textContent = active ? 'Exit Drill-Down' : 'Drill-Down';
  });
  botBtn.addEventListener('click', () => {
    if (bot.running) bot.stop();
    else bot.start();
  });

  worker.onmessage = (ev: MessageEvent<WorkerOutMsg>) => {
    if (ev.data.type === 'ERROR') {
      console.error('SimWorker error:', ev.data.message);
      return;
    }
    const snap = ev.data.snapshot;
    const isFirst = latestSnap === null || snap.seed !== latestSnap.seed;
    latestSnap = snap;
    if (window.__WIKITREE_APP_STATUS__) {
      window.__WIKITREE_APP_STATUS__.workerReady = true;
      window.__WIKITREE_APP_STATUS__.lastSnapshotTick = snap.tick;
    }

    if (snap.eraTransitionPending !== null) {
      post({ type: 'ACKNOWLEDGE_ERA_TRANSITION' });
    }

    pauseBtn.textContent = snap.clockState === 'LIVE_SIM' ? 'Pause' : 'Resume';
    document.querySelectorAll<HTMLButtonElement>('.speed-btn').forEach(b => {
      b.classList.toggle('active', Number(b.dataset.speed) === snap.speed);
    });

    renderer.setSnapshot(snap, isFirst);
    hud.update(snap);
  };

  renderer.start();
  post({ type: 'INIT', archetypeId: 'river_floodplain_cradle', seed: 202604, speed: 1 });

  try {
    await assets.init();
    if (window.__WIKITREE_APP_STATUS__) {
      window.__WIKITREE_APP_STATUS__.assetsReady = true;
    }
  } catch (err) {
    console.warn('Asset manifest preload failed cleanly (falling back to geometric iso tiles):', err);
  }
}

void bootstrap();
