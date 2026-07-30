# interview-prep-bot

AI agent that helps facilitate the interview prep cycle using Trello.

## MVP scope and ownership

The bot organizes interview prep by handling:
- session planning
- task capture
- meeting notes
- backlog hygiene

Automated actions:
- create low-impact backlog cards
- update existing cards
- generate pre-scrum agenda summaries

User-confirmed actions:
- delete cards
- bulk move cards
- any high-impact backlog change

## Core workflows

### 1) Event-triggered workflow (before/during/after scrum)
- **Before event**: reads planned scrum meetings and builds an agenda with backlog review focus.
- **During event**: captures structured notes (decisions, blockers, action items).
- **After event**: converts high-confidence action items into backlog cards.

### 2) Backlog workflow
- Maps action items to Trello-style cards.
- Prevents duplicates via deterministic action hashes.
- Supports idempotent create/update operations.

### 3) Note-taking workflow
- Extracts:
  - decisions (`decision:` lines)
  - blockers (`blocker:` lines)
  - action items (`- ...` lines)
- Parses owner, deadline, confidence, and impact tags from action lines.

## Integrations and data model

Current MVP ships with in-memory adapters that mirror external integration contracts:
- `InMemoryTrelloClient` for card create/update/list operations.
- `InMemoryCalendarClient` for planned event listing.

Structured objects cover:
- meetings/events
- meeting notes
- action items
- backlog cards

## Guardrails and reliability

- Confidence threshold blocks low-confidence action items from automation.
- High-impact actions require explicit confirmation callback.
- Changelog tracks generated agendas, skipped actions, and card creation/reuse.
- Scheduler supports retries and fallback notifications for failed tasks.
- Token budget manager provides:
  - per-run token cap
  - summarization tiers (full/balanced/aggressive)
  - request rate limiting
  - cache TTL for repeated event windows

## Validation and rollout

Narrow MVP is set to one meeting type (`scrum`) and one board abstraction.

Suggested rollout metrics:
- prep completeness
- action-item follow-through
- time saved per prep cycle

## Run tests

```bash
npm test
```
