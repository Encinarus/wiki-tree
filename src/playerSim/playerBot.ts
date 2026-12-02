export interface BotActionLog {
  tMs: number;
  action: string;
  detail: string;
}

export interface BotAnomaly {
  tMs: number;
  kind: string;
  message: string;
}

export class PlayerBot {
  running = false;
  private timerId: ReturnType<typeof setTimeout> | null = null;
  logs: BotActionLog[] = [];
  anomalies: BotAnomaly[] = [];
  private startMs = 0;
  private stepCount = 0;
  private nodesUnlockedViaUi = 0;
  private testedWrongRetry = false;
  private lastModalTitle = '';
  private modalRetryCount = 0;
  private onStatusChange?: (running: boolean) => void;

  constructor(onStatusChange?: (running: boolean) => void) {
    this.onStatusChange = onStatusChange;
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.startMs = performance.now();
    this.logs = [];
    this.anomalies = [];
    this.stepCount = 0;
    this.nodesUnlockedViaUi = 0;
    this.testedWrongRetry = false;
    this.lastModalTitle = '';
    this.modalRetryCount = 0;
    this.onStatusChange?.(true);
    this.log('start', 'Built-in DOM PlayerBot started (using real player controls only)');
    this.scheduleNext(350);
  }

  stop(): void {
    this.running = false;
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    this.onStatusChange?.(false);
    this.log('stop', `Stopped after ${this.nodesUnlockedViaUi} UI unlocks`);
  }

  private log(action: string, detail: string): void {
    this.logs.push({ tMs: Math.round(performance.now() - this.startMs), action, detail });
    if (this.logs.length > 200) this.logs.shift();
  }

  private anomaly(kind: string, message: string): void {
    this.anomalies.push({ tMs: Math.round(performance.now() - this.startMs), kind, message });
  }

  private scheduleNext(ms: number): void {
    if (!this.running) return;
    this.timerId = setTimeout(() => void this.step(), ms);
  }

  async step(): Promise<void> {
    if (!this.running) return;
    this.stepCount++;

    // Ensure fast speed (4x) via actual HUD button click
    const speed4 = document.querySelector<HTMLButtonElement>('.speed-btn[data-speed="4"]');
    if (speed4 && !speed4.classList.contains('active')) {
      speed4.click();
      this.log('speed', 'Clicked 4x simulation speed button');
    }

    // Periodically test real canvas drag & click interaction
    if (this.stepCount % 7 === 0) {
      const canvas = document.getElementById('iso-canvas') as HTMLCanvasElement | null;
      if (canvas) {
        const r = canvas.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        canvas.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: cx, clientY: cy, pointerId: 1 }));
        canvas.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: cx + 22, clientY: cy + 11, pointerId: 1 }));
        canvas.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: cx + 22, clientY: cy + 11, pointerId: 1 }));
        this.log('canvas_pan', 'Dragged isometric canvas');
      }
    }

    const readerDialog = document.getElementById('reader-dialog') as HTMLDialogElement | null;
    if (readerDialog?.open) {
      await this.solveOpenQuizViaArticleText();
      this.scheduleNext(450);
      return;
    }

    // If Crisis banner has an urgent cure, click "Learn Cure Now" first
    const crisisBanner = document.getElementById('crisis-banner');
    const crisisBtn = document.getElementById('btn-crisis-learn') as HTMLButtonElement | null;
    if (crisisBanner && !crisisBanner.hidden && crisisBtn) {
      const t0 = performance.now();
      crisisBtn.click();
      const dt = Math.round(performance.now() - t0);
      this.log('crisis_learn', `Clicked Crisis Learn button (open latency ${dt}ms)`);
      this.scheduleNext(400);
      return;
    }

    // Switch to Available tab if not active
    const availTab = document.querySelector<HTMLButtonElement>('.tab-btn[data-filter="available"]');
    if (availTab && !availTab.classList.contains('active')) {
      availTab.click();
    }

    const unlockBtn = document.querySelector<HTMLButtonElement>('.node-card:not(.unlocked):not(.blocked) button[data-action="open-reader"]');
    if (unlockBtn) {
      const t0 = performance.now();
      const nid = unlockBtn.dataset.nodeId ?? 'unknown';
      unlockBtn.click();
      const dt = Math.round(performance.now() - t0);
      if (!readerDialog?.open) {
        this.anomaly('modal_open_failed', `Clicking Read button for ${nid} did not open #reader-dialog`);
      } else {
        this.log('open_reader', `Opened Wikipedia reader for ${nid} in ${dt}ms`);
      }
      this.scheduleNext(420);
      return;
    }

    this.scheduleNext(700);
  }

  private async solveOpenQuizViaArticleText(): Promise<void> {
    const readerDialog = document.getElementById('reader-dialog') as HTMLDialogElement | null;
    const title = document.getElementById('reader-title')?.textContent ?? '';
    if (title !== this.lastModalTitle) {
      this.lastModalTitle = title;
      this.modalRetryCount = 0;
    }

    if (this.modalRetryCount >= 3) {
      this.log('quiz_skip', `Closing ${title} after ${this.modalRetryCount} retries`);
      document.getElementById('btn-close-reader')?.click();
      this.modalRetryCount = 0;
      return;
    }

    const wikiText = (document.getElementById('wiki-content')?.textContent ?? '').toLowerCase();
    const highlightedText = (document.querySelector('.wiki-section-card.highlighted')?.textContent ?? '').toLowerCase();
    const feedbackText = (document.getElementById('quiz-feedback')?.textContent ?? '').toLowerCase();
    const fieldsets = Array.from(document.querySelectorAll<HTMLElement>('#quiz-form .quiz-q'));
    if (fieldsets.length === 0) {
      this.anomaly('empty_quiz', 'Quiz dialog opened with 0 questions');
      document.getElementById('btn-close-reader')?.click();
      return;
    }

    // Score each choice purely from visible DOM text (unigrams + bigrams + highlighted section / hint)
    const stop = new Set([
      'the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'across', 'only', 'were', 'was',
      'have', 'their', 'which', 'when', 'they', 'been', 'also', 'such', 'more', 'than', 'used',
    ]);
    const tokenize = (s: string): string[] =>
      s
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter(w => w.length >= 4 && !stop.has(w));
    const makeBigrams = (ws: string[]): Set<string> => {
      const b = new Set<string>();
      for (let i = 0; i < ws.length - 1; i++) b.add(`${ws[i]} ${ws[i + 1]}`);
      return b;
    };

    const artTokens = tokenize(wikiText);
    const artSet = new Set(artTokens);
    const artBi = makeBigrams(artTokens);
    const hintTokens = tokenize(`${highlightedText} ${feedbackText}`);
    const hintSet = new Set(hintTokens);
    const hintBi = makeBigrams(hintTokens);

    const forceWrongFirst = !this.testedWrongRetry && fieldsets.length >= 3;
    if (forceWrongFirst) this.testedWrongRetry = true;

    for (let qi = 0; qi < fieldsets.length; qi++) {
      const radios = Array.from(fieldsets[qi].querySelectorAll<HTMLInputElement>('input[type="radio"]'));
      const spans = Array.from(fieldsets[qi].querySelectorAll<HTMLElement>('span'));
      let bestIdx = 0;
      let bestScore = -1;
      let worstIdx = 0;
      let worstScore = 99999;

      for (let ci = 0; ci < spans.length; ci++) {
        const ws = tokenize(spans[ci].textContent ?? '');
        const cBi = makeBigrams(ws);
        let score = 0;
        for (const w of new Set(ws)) {
          if (artSet.has(w)) score += 1;
          if (hintSet.has(w)) score += 2;
        }
        for (const bi of cBi) {
          if (artBi.has(bi)) score += 2.5;
          if (hintBi.has(bi)) score += 3;
        }
        if (score > bestScore) {
          bestScore = score;
          bestIdx = ci;
        }
        if (score < worstScore) {
          worstScore = score;
          worstIdx = ci;
        }
      }

      const pick = forceWrongFirst ? worstIdx : bestIdx;
      radios[pick]?.click();
    }

    const submitBtn = document.getElementById('btn-submit-quiz') as HTMLButtonElement | null;

    const t0 = performance.now();
    submitBtn?.click();
    const dt = Math.round(performance.now() - t0);

    if (forceWrongFirst) {
      const highlighted = document.querySelector('.wiki-section-card.highlighted');
      if (!highlighted) {
        this.anomaly('missing_retry_highlight', 'Wrong quiz attempt did not highlight missed section anchor');
      } else {
        this.log('quiz_retry_check', `Verified wrong-answer section highlight + retry prompt (${dt}ms)`);
      }
      return;
    }

    if (!readerDialog?.open) {
      this.nodesUnlockedViaUi++;
      this.modalRetryCount = 0;
      this.log('quiz_pass', `Passed quiz & unlocked ${title} (${dt}ms)`);
    } else {
      this.modalRetryCount++;
      const fb = document.getElementById('quiz-feedback')?.textContent ?? '';
      this.log('quiz_missed', `Retry needed on ${title}: ${fb.slice(0, 80)}`);
    }
  }
}
