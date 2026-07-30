const { InterviewPrepAgent } = require("./agent");
const { InMemoryTrelloClient } = require("./integrations/trelloClient");
const { InMemoryCalendarClient } = require("./integrations/calendarClient");
const { TokenBudgetManager } = require("./services/tokenBudgetManager");
const { Changelog } = require("./services/changelog");
const { Scheduler } = require("./services/scheduler");

function createInterviewPrepAgent({ events = [], confirmationProvider } = {}) {
  return new InterviewPrepAgent({
    trelloClient: new InMemoryTrelloClient(),
    calendarClient: new InMemoryCalendarClient(events),
    tokenBudgetManager: new TokenBudgetManager(),
    changelog: new Changelog(),
    scheduler: new Scheduler(),
    confirmationProvider,
  });
}

module.exports = {
  createInterviewPrepAgent,
  InterviewPrepAgent,
  InMemoryTrelloClient,
  InMemoryCalendarClient,
  TokenBudgetManager,
  Changelog,
  Scheduler,
};
