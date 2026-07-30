class Changelog {
  constructor() {
    this.entries = [];
  }

  record(type, details) {
    this.entries.push({ at: new Date().toISOString(), type, details });
  }

  list() {
    return [...this.entries];
  }
}

module.exports = { Changelog };
