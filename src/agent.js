const { ORGANIZE_SCOPE } = require("./models");
const { NoteAnalyzer } = require("./services/noteAnalyzer");

class InterviewPrepAgent {
  constructor({ trelloClient, calendarClient, tokenBudgetManager, changelog, scheduler, confirmationProvider = async () => false }) {
    this.trelloClient = trelloClient;
    this.calendarClient = calendarClient;
    this.tokenBudgetManager = tokenBudgetManager;
    this.changelog = changelog;
    this.scheduler = scheduler;
    this.confirmationProvider = confirmationProvider;
    this.noteAnalyzer = new NoteAnalyzer();
  }

  getScope() {
    return ORGANIZE_SCOPE;
  }

  async planUpcomingScrums(now = new Date()) {
    const from = new Date(now.getTime() - 15 * 60_000);
    const to = new Date(now.getTime() + 7 * 24 * 60 * 60_000);

    const cacheKey = `scrum:${from.toISOString()}:${to.toISOString()}`;
    const cached = this.tokenBudgetManager.getCached(cacheKey);
    if (cached) return cached;

    if (!this.tokenBudgetManager.allowRequest()) {
      throw new Error("Request rate limit exceeded");
    }

    const events = await this.scheduler.runWithRetry("list_planned_events", async () =>
      this.calendarClient.listPlannedEvents({ from, to, type: "scrum" })
    );

    const agenda = events.map((event) => ({
      meetingId: event.id,
      stage: "before_event",
      focus: ["review backlog", "confirm priorities", "collect blockers"],
    }));

    this.tokenBudgetManager.spend(Math.max(50, events.length * 20));
    this.tokenBudgetManager.setCached(cacheKey, agenda);
    this.changelog.record("agenda_generated", { meetings: events.length });
    return agenda;
  }

  async processMeetingNotes(meetingId, rawText, { confidenceThreshold = 0.7 } = {}) {
    const notes = this.noteAnalyzer.analyze(meetingId, rawText);
    const createdCards = [];

    for (const [index, actionItem] of notes.actionItems.entries()) {
      if (actionItem.confidence < confidenceThreshold) {
        this.changelog.record("action_skipped_low_confidence", { actionItem: actionItem.text, confidence: actionItem.confidence });
        continue;
      }

      if (actionItem.impact === "high") {
        const approved = await this.confirmationProvider(actionItem);
        if (!approved) {
          this.changelog.record("action_skipped_unconfirmed", { actionItem: actionItem.text });
          continue;
        }
      }

      const card = this.noteAnalyzer.toBacklogCard(actionItem, index);
      const saved = this.trelloClient.createCard(card);
      createdCards.push(saved);
      this.changelog.record("card_created_or_reused", { cardId: saved.id, sourceActionHash: saved.sourceActionHash });
    }

    this.changelog.record("notes_processed", {
      meetingId,
      decisions: notes.decisions.length,
      blockers: notes.blockers.length,
      actions: notes.actionItems.length,
    });

    return {
      stage: "after_event",
      notes,
      createdCards,
    };
  }
}

module.exports = { InterviewPrepAgent };
