/**
 * @typedef {"before_event" | "during_event" | "after_event"} WorkflowStage
 *
 * @typedef {{
 *   id: string,
 *   title: string,
 *   when: string,
 *   type: "scrum" | "prep_session"
 * }} MeetingEvent
 *
 * @typedef {{
 *   text: string,
 *   owner: string | null,
 *   deadline: string | null,
 *   confidence: number,
 *   impact: "low" | "high"
 * }} ActionItem
 *
 * @typedef {{
 *   meetingId: string,
 *   summary: string,
 *   decisions: string[],
 *   blockers: string[],
 *   actionItems: ActionItem[]
 * }} MeetingNotes
 *
 * @typedef {{
 *   id: string,
 *   title: string,
 *   description: string,
 *   labels: string[],
 *   owner: string | null,
 *   dueDate: string | null,
 *   sourceActionHash: string,
 *   status: "backlog" | "in_progress" | "done"
 * }} BacklogCard
 */

const ORGANIZE_SCOPE = {
  includes: ["session planning", "task capture", "meeting notes", "backlog hygiene"],
  automatedActions: ["create_low_impact_cards", "update_existing_cards", "prepare_event_agenda", "generate_summary"],
  userConfirmedActions: ["delete_cards", "bulk_move_cards", "high_impact_backlog_changes"],
};

module.exports = { ORGANIZE_SCOPE };
