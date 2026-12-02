import type { QuizBank, QuizEntry, QuizQuestion, TechNode, UnlockChannel } from '../types/game.ts';

export interface ReaderModalCallbacks {
  onOpenPause: () => void;
  onCloseResume: () => void;
  onPassUnlock: (nodeId: string, viaCulturalExchange: boolean) => void;
}

export class WikiQuizModal {
  private dialog: HTMLDialogElement;
  private titleEl: HTMLElement;
  private badgeEl: HTMLElement;
  private linkEl: HTMLAnchorElement;
  private modeBadgeEl: HTMLElement;
  private contentEl: HTMLElement;
  private passReqEl: HTMLElement;
  private formEl: HTMLFormElement;
  private feedbackEl: HTMLElement;
  private submitBtn: HTMLButtonElement;
  private closeBtn: HTMLButtonElement;

  private quizBank: QuizBank;
  private callbacks: ReaderModalCallbacks;
  private liveSummaryCache = new Map<string, string>();
  private currentNode: TechNode | null = null;
  private currentEntry: QuizEntry | null = null;
  private currentChannel: UnlockChannel = 'local_invention';
  private activeQuestions: Array<{
    id: string;
    section_anchor_ref: string;
    prompt: string;
    choices: string[];
    correct_index: number;
    explanation: string;
  }> = [];

  constructor(quizBank: QuizBank, callbacks: ReaderModalCallbacks) {
    this.quizBank = quizBank;
    this.callbacks = callbacks;

    this.dialog = document.getElementById('reader-dialog') as HTMLDialogElement;
    this.titleEl = document.getElementById('reader-title')!;
    this.badgeEl = document.getElementById('reader-channel-badge')!;
    this.linkEl = document.getElementById('wiki-external-link') as HTMLAnchorElement;
    this.modeBadgeEl = document.getElementById('wiki-mode-badge')!;
    this.contentEl = document.getElementById('wiki-content')!;
    this.passReqEl = document.getElementById('quiz-pass-req')!;
    this.formEl = document.getElementById('quiz-form') as HTMLFormElement;
    this.feedbackEl = document.getElementById('quiz-feedback')!;
    this.submitBtn = document.getElementById('btn-submit-quiz') as HTMLButtonElement;
    this.closeBtn = document.getElementById('btn-close-reader') as HTMLButtonElement;

    this.bindEvents();
  }

  private bindEvents(): void {
    this.closeBtn.addEventListener('click', () => this.dialog.close('dismiss'));

    // Light-dismiss progressive enhancement fallback for browsers lacking closedBy
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const r = this.dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      this.dialog.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e);
      });
      this.dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e)) this.dialog.close('backdrop');
      });
    }

    this.dialog.addEventListener('close', () => {
      this.dialog.returnValue = '';
      this.currentNode = null;
      this.callbacks.onCloseResume();
    });

    this.submitBtn.addEventListener('click', () => this.gradeQuiz());
  }

  async open(node: TechNode, channel: UnlockChannel, sourceSocietyName?: string): Promise<void> {
    this.callbacks.onOpenPause();
    this.currentNode = node;
    this.currentChannel = channel;
    const entry = this.quizBank.entries[node.id];
    this.currentEntry = entry;

    const primary = node.wikipedia_articles.find(a => a.role === 'primary') || node.wikipedia_articles[0];
    this.titleEl.textContent = `${node.name} — ${primary?.title ?? node.name}`;
    this.badgeEl.textContent =
      channel === 'neighbor_diffusion'
        ? `Cultural Exchange (${sourceSocietyName ?? 'Neighbor'})`
        : channel === 'imported_input'
          ? 'Trade-Enabled Invention'
          : channel === 'crisis_adaptation'
            ? 'Crisis Adaptation (Need)'
            : node.trigger_type === 'need'
              ? 'Societal Need Unlock'
              : 'Local Discovery';

    this.linkEl.href = primary?.url ?? 'https://en.wikipedia.org/wiki/Timeline_of_historic_inventions';
    this.feedbackEl.className = 'quiz-feedback';
    this.feedbackEl.textContent = '';

    // Prepare questions (3 for Era 1-2, 4 for Era 3-5, + Cultural Exchange comparative Q when diffused)
    const count = node.era <= 2 ? 3 : 4;
    const baseQs: QuizQuestion[] = entry ? entry.questions.slice(0, count) : [];
    this.activeQuestions = baseQs.map(q => ({
      id: q.id,
      section_anchor_ref: q.section_anchor_ref,
      prompt: q.prompt,
      choices: [...q.choices],
      correct_index: q.correct_index,
      explanation: q.explanation,
    }));
    if (channel === 'neighbor_diffusion' && entry?.cultural_exchange_question) {
      const ce = entry.cultural_exchange_question;
      this.activeQuestions.push({
        id: ce.id,
        section_anchor_ref: entry.article_snapshot.section_anchors[0]?.section_id ?? 'lead',
        prompt: ce.prompt,
        choices: [...ce.choices],
        correct_index: ce.correct_index,
        explanation: ce.explanation,
      });
    }

    const reqPass = Math.max(2, this.activeQuestions.length - 1);
    this.passReqEl.textContent = `Pass: ${reqPass} / ${this.activeQuestions.length}`;

    this.renderArticle(node, entry, null, null);
    this.renderQuizForm();

    if (!this.dialog.open) {
      this.dialog.showModal();
    }

    // Non-blocking REST v1 summary enrichment (2.5s timeout, offline-safe)
    if (primary?.title) {
      const liveText = await this.fetchLiveSummary(primary.title);
      if (this.currentNode?.id === node.id) {
        this.renderArticle(node, entry, liveText, null);
      }
    }
  }

  private async fetchLiveSummary(title: string): Promise<string | null> {
    if (this.liveSummaryCache.has(title)) return this.liveSummaryCache.get(title)!;
    const slug = encodeURIComponent(title.replace(/\s+/g, '_'));
    const controller = new AbortController();
    const tid = setTimeout(() => controller.abort(), 2200);
    try {
      const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${slug}`, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      clearTimeout(tid);
      if (!res.ok) return null;
      const data = (await res.json()) as { extract?: string };
      if (data.extract && data.extract.length > 40) {
        this.liveSummaryCache.set(title, data.extract);
        return data.extract;
      }
      return null;
    } catch {
      clearTimeout(tid);
      return null;
    }
  }

  private renderArticle(
    node: TechNode,
    entry: QuizEntry | undefined,
    liveExtract: string | null,
    highlightSectionId: string | null
  ): void {
    this.modeBadgeEl.textContent = liveExtract ? 'Live Wikipedia REST v1 + Verified Sections' : 'Offline Wikipedia Archive';
    const canonicalUrl = entry?.article_snapshot.canonical_url ?? node.wikipedia_articles[0]?.url ?? 'https://en.wikipedia.org/';
    const parts: string[] = [];

    const leadHl = highlightSectionId === 'lead' ? ' highlighted' : '';
    if (liveExtract) {
      parts.push(`<div class="wiki-section-card${leadHl}" data-section="lead"><h3><a href="${this.escapeHtml(canonicalUrl)}" target="_blank" rel="noopener noreferrer">Wikipedia Lead Summary</a></h3>${this.formatParagraphs(liveExtract)}</div>`);
    } else if (entry?.article_snapshot.offline_summary) {
      parts.push(`<div class="wiki-section-card${leadHl}" data-section="lead"><h3><a href="${this.escapeHtml(canonicalUrl)}" target="_blank" rel="noopener noreferrer">Wikipedia Lead Summary</a></h3>${this.formatParagraphs(entry.article_snapshot.offline_summary)}</div>`);
    }

    if (entry?.article_snapshot.section_anchors) {
      for (const sec of entry.article_snapshot.section_anchors) {
        const hl = highlightSectionId === sec.section_id ? ' highlighted' : '';
        const secUrl = `${canonicalUrl}#${sec.anchor_slug}`;
        parts.push(
          `<div class="wiki-section-card${hl}" data-section="${this.escapeHtml(sec.section_id)}">` +
            `<h3><a href="${this.escapeHtml(secUrl)}" target="_blank" rel="noopener noreferrer">${this.escapeHtml(sec.heading)}</a></h3>` +
            this.formatParagraphs(sec.offline_excerpt_markdown) +
            `</div>`
        );
      }
    }

    const moreLinks = node.wikipedia_articles
      .map(a => `<a href="${this.escapeHtml(a.url)}" target="_blank" rel="noopener noreferrer">${this.escapeHtml(a.title)} (${this.escapeHtml(a.role)})</a>`)
      .join(' · ');
    parts.push(`<p><strong>Related Wikipedia Pages:</strong> ${moreLinks}</p>`);
    if (entry?.article_snapshot) {
      parts.push(`<p class="wiki-attribution">Source: Wikipedia &ldquo;${this.escapeHtml(entry.article_snapshot.title)}&rdquo; (rev ${entry.article_snapshot.revid}) · CC BY-SA 4.0</p>`);
    }
    const effectsClean = this.humanizeMetrics(node.simulation_effects.population_and_metrics.join(' · '));
    parts.push(`<div class="game-effect-card"><strong>In-Game Civilization Effect</strong><p>${this.escapeHtml(effectsClean)}</p></div>`);

    this.contentEl.innerHTML = parts.join('');
    if (highlightSectionId) {
      this.contentEl.querySelector('.wiki-section-card.highlighted')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  private renderQuizForm(): void {
    this.formEl.innerHTML = this.activeQuestions
      .map((q, qi) => {
        const choicesHtml = q.choices
          .map(
            (choice, ci) =>
              `<label class="quiz-choice">` +
              `<input type="radio" name="q_${qi}" value="${ci}" />` +
              `<span>${this.escapeHtml(choice)}</span>` +
              `</label>`
          )
          .join('');
        return `<fieldset class="quiz-q" data-qindex="${qi}" aria-labelledby="quiz-q-title-${qi}"><p id="quiz-q-title-${qi}" class="quiz-q-prompt">${qi + 1}. ${this.escapeHtml(q.prompt)}</p>${choicesHtml}</fieldset>`;
      })
      .join('');
  }

  private gradeQuiz(): void {
    if (!this.currentNode) return;
    const reqPass = Math.max(2, this.activeQuestions.length - 1);
    let score = 0;
    const missed: Array<{ idx: number; anchor: string; explanation: string }> = [];

    for (let i = 0; i < this.activeQuestions.length; i++) {
      const checked = this.formEl.querySelector<HTMLInputElement>(`input[name="q_${i}"]:checked`);
      const chosen = checked ? Number(checked.value) : -1;
      const q = this.activeQuestions[i];
      if (chosen === q.correct_index) {
        score++;
      } else {
        missed.push({ idx: i + 1, anchor: q.section_anchor_ref, explanation: q.explanation });
      }
    }

    if (score >= reqPass) {
      this.feedbackEl.className = 'quiz-feedback success';
      this.feedbackEl.textContent = `Passed ${score}/${this.activeQuestions.length}! Unlocking ${this.currentNode.name} for your civilization...`;
      const unlockId = this.currentNode.id;
      const viaExchange = this.currentChannel === 'neighbor_diffusion';
      this.dialog.close('unlocked');
      this.callbacks.onPassUnlock(unlockId, viaExchange);
    } else {
      const firstMissed = missed[0];
      if (firstMissed && this.currentEntry) {
        const cachedLive = this.liveSummaryCache.get(this.currentEntry.article_snapshot.title) ?? null;
        this.renderArticle(this.currentNode, this.currentEntry, cachedLive, firstMissed.anchor);
      }
      this.feedbackEl.className = 'quiz-feedback error';
      this.feedbackEl.textContent = `Score ${score}/${this.activeQuestions.length} (need ${reqPass}). Review the highlighted section on the left — hint for Q${firstMissed?.idx ?? 1}: ${firstMissed?.explanation ?? 'Check the article summary.'}`;
    }
  }

  private formatParagraphs(text: string): string {
    const blocks = text.split(/\n{2,}/).map(b => b.trim()).filter(Boolean);
    return (blocks.length ? blocks : [text]).map(b => `<p>${this.renderInlineMarkdown(b)}</p>`).join('');
  }

  private humanizeMetrics(text: string): string {
    return text
      .replace(/\bhealth_sanitation\b/g, 'sanitation')
      .replace(/\bsocial_cohesion\b/g, 'cohesion')
      .replace(/\badmin_load\b/g, 'admin load')
      .replace(/\bfood_surplus\b/g, 'food surplus');
  }

  private renderInlineMarkdown(str: string): string {
    return this.escapeHtml(str)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>');
  }

  private escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
