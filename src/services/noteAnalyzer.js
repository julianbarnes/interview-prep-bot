function hashActionItem(actionItem) {
  return Buffer.from(`${actionItem.text}|${actionItem.owner || ""}|${actionItem.deadline || ""}`)
    .toString("base64")
    .slice(0, 16);
}

function parseLine(line) {
  const ownerMatch = line.match(/owner:\s*([a-zA-Z0-9_-]+)/i);
  const deadlineMatch = line.match(/due:\s*([0-9]{4}-[0-9]{2}-[0-9]{2})/i);
  const confidenceMatch = line.match(/confidence:\s*(0(\.\d+)?|1(\.0+)?)/i);

  const confidence = confidenceMatch ? Number(confidenceMatch[1]) : 0.6;
  const impact = /high-impact|critical|delete|bulk/i.test(line) ? "high" : "low";

  return {
    text: line.replace(/^-\s*/, "").trim(),
    owner: ownerMatch ? ownerMatch[1] : null,
    deadline: deadlineMatch ? deadlineMatch[1] : null,
    confidence,
    impact,
  };
}

class NoteAnalyzer {
  analyze(meetingId, rawText) {
    const lines = rawText.split("\n").map((line) => line.trim()).filter(Boolean);
    const decisions = lines.filter((line) => /^decision:/i.test(line)).map((line) => line.replace(/^decision:\s*/i, ""));
    const blockers = lines.filter((line) => /^blocker:/i.test(line)).map((line) => line.replace(/^blocker:\s*/i, ""));
    const actionItems = lines
      .filter((line) => /^-\s*/.test(line))
      .map(parseLine);

    return {
      meetingId,
      summary: lines.slice(0, 3).join(" "),
      decisions,
      blockers,
      actionItems,
    };
  }

  toBacklogCard(actionItem, index) {
    return {
      id: `card-${Date.now()}-${index}`,
      title: actionItem.text.slice(0, 80),
      description: actionItem.text,
      labels: ["interview-prep"],
      owner: actionItem.owner,
      dueDate: actionItem.deadline,
      sourceActionHash: hashActionItem(actionItem),
      status: "backlog",
    };
  }
}

module.exports = { NoteAnalyzer, hashActionItem };
