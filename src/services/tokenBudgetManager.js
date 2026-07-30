class TokenBudgetManager {
  constructor({ maxTokensPerRun = 4000, cacheTtlMs = 60_000, maxRequestsPerMinute = 30 } = {}) {
    this.maxTokensPerRun = maxTokensPerRun;
    this.cacheTtlMs = cacheTtlMs;
    this.maxRequestsPerMinute = maxRequestsPerMinute;
    this.tokensUsed = 0;
    this.cache = new Map();
    this.requestTimestamps = [];
  }

  canSpend(tokens) {
    return this.tokensUsed + tokens <= this.maxTokensPerRun;
  }

  spend(tokens) {
    if (!this.canSpend(tokens)) {
      throw new Error("Token budget exceeded");
    }
    this.tokensUsed += tokens;
  }

  summarizationTier(contextSize) {
    if (contextSize > 100) return "aggressive";
    if (contextSize > 40) return "balanced";
    return "full";
  }

  getCached(key, now = Date.now()) {
    const entry = this.cache.get(key);
    if (!entry || now > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    return entry.value;
  }

  setCached(key, value, now = Date.now()) {
    this.cache.set(key, { value, expiresAt: now + this.cacheTtlMs });
  }

  allowRequest(now = Date.now()) {
    const oneMinuteAgo = now - 60_000;
    this.requestTimestamps = this.requestTimestamps.filter((t) => t >= oneMinuteAgo);
    if (this.requestTimestamps.length >= this.maxRequestsPerMinute) {
      return false;
    }
    this.requestTimestamps.push(now);
    return true;
  }
}

module.exports = { TokenBudgetManager };
