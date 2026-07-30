const test = require("node:test");
const assert = require("node:assert/strict");

const { createInterviewPrepAgent } = require("../src");

test("plans upcoming scrum events", async () => {
  const agent = createInterviewPrepAgent({
    events: [
      { id: "m1", title: "Daily Scrum", when: "2026-07-31T09:00:00.000Z", type: "scrum" },
      { id: "m2", title: "Retro", when: "2026-07-31T10:00:00.000Z", type: "prep_session" },
    ],
  });

  const agenda = await agent.planUpcomingScrums(new Date("2026-07-31T08:00:00.000Z"));
  assert.equal(agenda.length, 1);
  assert.equal(agenda[0].meetingId, "m1");
  assert.equal(agenda[0].stage, "before_event");
});

test("creates cards from high-confidence actions and blocks unapproved high-impact actions", async () => {
  const approvals = [];
  const agent = createInterviewPrepAgent({
    confirmationProvider: async (item) => {
      approvals.push(item.text);
      return false;
    },
  });

  const result = await agent.processMeetingNotes(
    "meeting-1",
    [
      "decision: focus on system design prep",
      "- Create mock interview bank owner:alex due:2026-08-01 confidence:0.95",
      "- Delete low priority cards high-impact confidence:0.9",
      "- Maybe adjust board confidence:0.4",
    ].join("\n")
  );

  assert.equal(result.createdCards.length, 1);
  assert.equal(result.createdCards[0].owner, "alex");
  assert.deepEqual(approvals, ["Delete low priority cards high-impact confidence:0.9"]);
});

test("prevents duplicate backlog cards from repeated notes", async () => {
  const agent = createInterviewPrepAgent();
  const noteLine = "- Prepare STAR examples owner:sam due:2026-08-05 confidence:0.9";

  const first = await agent.processMeetingNotes("meeting-2", noteLine);
  const second = await agent.processMeetingNotes("meeting-2", noteLine);

  assert.equal(first.createdCards.length, 1);
  assert.equal(second.createdCards.length, 1);
  assert.equal(first.createdCards[0].id, second.createdCards[0].id);
});
