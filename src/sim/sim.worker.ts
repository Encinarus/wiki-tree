import treeRaw from '../../data/tech_society_tree.json';
import configRaw from '../../data/simulator_config.json';
import type { GameSpeed, SimClockState, SimSnapshot, SimulatorConfig, TreeDataset, WorkerInMsg } from '../types/game.ts';
import { SimEngine } from './simEngine.ts';

const tree = treeRaw as unknown as TreeDataset;
const config = configRaw as unknown as SimulatorConfig;
const engine = new SimEngine(tree, config);

let timerId: ReturnType<typeof setTimeout> | null = null;
let clockState: SimClockState = 'LIVE_SIM';
let speed: GameSpeed = 1;
let lastResumeMs = 0;
let accumulatedActiveMs = 0;

function getTickDelayMs(sp: GameSpeed): number {
  return sp === 4 ? 450 : sp === 2 ? 1200 : 2400;
}

const workerScope = self as unknown as {
  postMessage: (message: unknown, transfer: Transferable[]) => void;
  onmessage: ((ev: MessageEvent<WorkerInMsg>) => void) | null;
};

function sendSnapshot(snapshot: SimSnapshot): void {
  const rb = snapshot.renderBuffers;
  const transferables: Transferable[] = [
    rb.biomeIds.buffer as ArrayBuffer,
    rb.elevation.buffer as ArrayBuffer,
    rb.ownerIndex.buffer as ArrayBuffer,
    rb.terrainFlags.buffer as ArrayBuffer,
    rb.winterTempC.buffer as ArrayBuffer,
    rb.moisturePct.buffer as ArrayBuffer,
    rb.fogVisible.buffer as ArrayBuffer,
  ];
  workerScope.postMessage({ type: 'SNAPSHOT', snapshot }, transferables);
}

function clearLoop(recordElapsed = false): void {
  if (recordElapsed && clockState === 'LIVE_SIM' && lastResumeMs > 0) {
    accumulatedActiveMs += Math.max(0, performance.now() - lastResumeMs);
  }
  if (timerId !== null) {
    clearTimeout(timerId);
    timerId = null;
  }
}

function scheduleNextTick(): void {
  clearLoop(false);
  if (clockState !== 'LIVE_SIM') return;
  const targetMs = getTickDelayMs(speed);
  const remainingMs = Math.max(60, targetMs - accumulatedActiveMs);
  lastResumeMs = performance.now();
  timerId = setTimeout(() => {
    if (clockState === 'LIVE_SIM') {
      accumulatedActiveMs = 0;
      const snap = engine.stepTicks(1);
      clockState = snap.clockState;
      sendSnapshot(snap);
      scheduleNextTick();
    }
  }, remainingMs);
}

self.onmessage = (ev: MessageEvent<WorkerInMsg>) => {
  const msg = ev.data;
  try {
    switch (msg.type) {
      case 'INIT': {
        clearLoop(false);
        accumulatedActiveMs = 0;
        speed = msg.speed ?? 1;
        clockState = 'LIVE_SIM';
        const snap = engine.initWorld(msg.seed ?? Date.now(), msg.archetypeId, speed);
        sendSnapshot(snap);
        scheduleNextTick();
        break;
      }
      case 'SET_SPEED': {
        clearLoop(true);
        speed = msg.speed;
        engine.speed = speed;
        sendSnapshot(engine.buildSnapshot());
        scheduleNextTick();
        break;
      }
      case 'TOGGLE_PAUSE': {
        clearLoop(true);
        clockState = clockState === 'LIVE_SIM' ? 'PAUSED_USER' : 'LIVE_SIM';
        engine.clockState = clockState;
        sendSnapshot(engine.buildSnapshot());
        scheduleNextTick();
        break;
      }
      case 'SET_CLOCK_STATE': {
        clearLoop(true);
        clockState = msg.clockState;
        engine.clockState = clockState;
        sendSnapshot(engine.buildSnapshot());
        scheduleNextTick();
        break;
      }
      case 'UNLOCK_NODE': {
        engine.applyNodeUnlock(engine.societies[0], msg.nodeId, Boolean(msg.viaCulturalExchange), false);
        clockState = engine.clockState;
        sendSnapshot(engine.buildSnapshot());
        scheduleNextTick();
        break;
      }
      case 'ACKNOWLEDGE_ERA_TRANSITION': {
        engine.eraTransitionPending = null;
        clockState = 'LIVE_SIM';
        engine.clockState = 'LIVE_SIM';
        sendSnapshot(engine.buildSnapshot());
        scheduleNextTick();
        break;
      }
      case 'DISMISS_CRISIS_HOLD': {
        engine.activeCrisisHold = null;
        clockState = 'LIVE_SIM';
        engine.clockState = 'LIVE_SIM';
        sendSnapshot(engine.buildSnapshot());
        scheduleNextTick();
        break;
      }
      case 'MANUAL_TICK': {
        const snap = engine.stepTicks(msg.steps ?? 1);
        clockState = snap.clockState;
        sendSnapshot(snap);
        scheduleNextTick();
        break;
      }
    }
  } catch (err) {
    workerScope.postMessage({ type: 'ERROR', message: err instanceof Error ? err.message : String(err) }, []);
  }
};
