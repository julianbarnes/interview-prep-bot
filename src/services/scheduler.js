class Scheduler {
  constructor({ retryLimit = 3, fallbackNotifier = () => {} } = {}) {
    this.retryLimit = retryLimit;
    this.fallbackNotifier = fallbackNotifier;
  }

  async runWithRetry(taskName, taskFn) {
    let attempt = 0;
    while (attempt < this.retryLimit) {
      try {
        return await taskFn(attempt + 1);
      } catch (error) {
        attempt += 1;
        if (attempt >= this.retryLimit) {
          this.fallbackNotifier(taskName, error);
          throw error;
        }
      }
    }
    return null;
  }
}

module.exports = { Scheduler };
