const test = require("node:test");
const assert = require("node:assert/strict");

const { Scheduler } = require("../src");

test("retries and then succeeds", async () => {
  let attempts = 0;
  const scheduler = new Scheduler({ retryLimit: 3 });
  const result = await scheduler.runWithRetry("task", async () => {
    attempts += 1;
    if (attempts < 3) throw new Error("fail");
    return "ok";
  });

  assert.equal(result, "ok");
  assert.equal(attempts, 3);
});

test("calls fallback notifier on final failure", async () => {
  let notified = false;
  const scheduler = new Scheduler({
    retryLimit: 2,
    fallbackNotifier: (taskName) => {
      if (taskName === "sync_backlog") notified = true;
    },
  });

  await assert.rejects(() => scheduler.runWithRetry("sync_backlog", async () => {
    throw new Error("fail");
  }));

  assert.equal(notified, true);
});
