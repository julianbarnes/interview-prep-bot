class InMemoryCalendarClient {
  constructor(events = []) {
    this.events = events;
  }

  listPlannedEvents({ from, to, type = "scrum" }) {
    return this.events.filter((event) => {
      const when = new Date(event.when).getTime();
      return event.type === type && when >= from.getTime() && when <= to.getTime();
    });
  }
}

module.exports = { InMemoryCalendarClient };
