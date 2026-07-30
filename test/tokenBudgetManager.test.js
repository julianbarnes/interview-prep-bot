const test = require("node:test");
const assert = require("node:assert/strict");

const { TokenBudgetManager } = require("../src");

test("enforces token spend limit and summarization tier", () => {
  const manager = new TokenBudgetManager({ maxTokensPerRun: 100 });
  assert.equal(manager.summarizationTier(10), "full");
  assert.equal(manager.summarizationTier(50), "balanced");
  assert.equal(manager.summarizationTier(150), "aggressive");

  manager.spend(80);
  assert.equal(manager.canSpend(20), true);
  assert.equal(manager.canSpend(21), false);
});

test("enforces per-minute request limits", () => {
  const manager = new TokenBudgetManager({ maxRequestsPerMinute: 2 });
  const now = Date.now();
  assert.equal(manager.allowRequest(now), true);
  assert.equal(manager.allowRequest(now + 1), true);
  assert.equal(manager.allowRequest(now + 2), false);
  assert.equal(manager.allowRequest(now + 60_001), true);
});
