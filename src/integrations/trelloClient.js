class InMemoryTrelloClient {
  constructor() {
    this.cards = new Map();
    this.bySource = new Map();
  }

  createCard(card) {
    if (this.bySource.has(card.sourceActionHash)) {
      return this.cards.get(this.bySource.get(card.sourceActionHash));
    }

    this.cards.set(card.id, card);
    this.bySource.set(card.sourceActionHash, card.id);
    return card;
  }

  updateCard(id, updates) {
    const current = this.cards.get(id);
    if (!current) return null;
    const next = { ...current, ...updates };
    this.cards.set(id, next);
    return next;
  }

  listCards() {
    return [...this.cards.values()];
  }
}

module.exports = { InMemoryTrelloClient };
