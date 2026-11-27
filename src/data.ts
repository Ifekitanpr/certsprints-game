export type GameId = "mindset" | "logic" | "blueprint" | "narrative";

export const games = [
  { id: "mindset" as const, title: "Mindset Sprint", mode: "Intuition Speed", difficulty: "Rapid", session: "12 drills", focus: "Instinct", description: "Classify situational prompts as Action or Assessment before the clock expires.", cta: "Play blitz", icon: "⚡", tone: "blue" },
  { id: "logic" as const, title: "Logic Sniper", mode: "Elimination Duel", difficulty: "Strict", session: "10 targets", focus: "Filtering", description: "Neutralize plausible distractors and lock the strongest PMP decision.", cta: "Launch duel", icon: "⌖", tone: "orange" },
  { id: "blueprint" as const, title: "Blueprint Builder", mode: "Spatial Mapping", difficulty: "Hard", session: "10 blueprints", focus: "Recall", description: "Map project artefacts into Inputs, Tools and Outputs under pressure.", cta: "Enter build site", icon: "▱", tone: "blue" },
  { id: "narrative" as const, title: "Narrative Quest", mode: "Logic Repair", difficulty: "Medium", session: "12 missions", focus: "Context", description: "Repair sabotaged project stories by restoring the missing logic anchor.", cta: "Launch quest", icon: "◫", tone: "orange" },
];

export const mindsetPrompts = [
  ["We need to gather requirements from stakeholders to understand their expectations.", "assessment", "Stakeholder engagement"],
  ["Inform the project sponsor that the release date has moved by two weeks.", "action", "Sponsor update"],
  ["Review the quality audit findings before approving the next phase gate.", "assessment", "Quality gate"],
  ["Update the communications plan after the stakeholder roster changes.", "action", "Communications"],
  ["Analyze why sprint velocity dropped during the last iteration.", "assessment", "Performance"],
  ["Escalate the vendor delay to the steering committee immediately.", "action", "Escalation"],
  ["Verify that all deliverables meet the agreed acceptance criteria.", "assessment", "Acceptance"],
  ["Implement the approved change request in the project schedule.", "action", "Change control"],
  ["Identify risks associated with the new regulatory requirement.", "assessment", "Risk management"],
  ["Notify the team about the revised daily stand-up time.", "action", "Team update"],
  ["Examine the variance report to understand cost overruns.", "assessment", "Cost variance"],
  ["Execute the corrective action plan for the missed milestone.", "action", "Corrective action"],
] as const;

export const logicQuestions = [
  { prompt: "The team is in the 'Storming' phase. What is your leadership style?", options: ["Hands-off delegation", "High directive coaching", "Passive monitoring", "Reward-based incentive"], correct: 2, explanation: "Observe the team dynamics, create room for resolution, and coach only where the conflict needs direction." },
  { prompt: "A key stakeholder requests a change outside scope. What do you do first?", options: ["Implement it quickly", "Consult integrated change control", "Escalate immediately", "Ignore the request"], correct: 1, explanation: "Every scope change must be assessed through integrated change control before work begins." },
  { prompt: "A project is behind schedule. What does fast tracking involve?", options: ["Add resources", "Remove tasks", "Run sequential work in parallel", "Extend working hours"], correct: 2, explanation: "Fast tracking overlaps activities that were originally planned in sequence, accepting additional risk." },
  { prompt: "A risk occurs, but its response plan was never triggered. What most likely failed?", options: ["Risk register update", "Risk monitoring", "Sponsor communication", "Contingency reserve"], correct: 1, explanation: "Risk monitoring tracks triggers and activates the agreed response when conditions occur." },
  { prompt: "A vendor misses a critical milestone. What is the best first response?", options: ["Invoke the penalty", "Stop the project", "Assess impact with the vendor", "Ignore it"], correct: 2, explanation: "Meet the vendor, establish impact, and then apply contract terms based on evidence." },
  { prompt: "EAC is significantly higher than BAC. What does this mean?", options: ["Ahead of schedule", "Under budget", "Forecast over budget", "Normal variance"], correct: 2, explanation: "EAC above BAC means the project is forecast to exceed its authorized budget." },
  { prompt: "Who defines authority to approve baseline changes?", options: ["RACI matrix", "Project charter", "Change management plan", "Communications plan"], correct: 2, explanation: "The change management plan defines the process, roles, and approval authority." },
  { prompt: "SPI is 0.8 and CPI is 0.9. What is the status?", options: ["Ahead and under", "Behind and over", "On time and over", "Behind and under"], correct: 1, explanation: "Values below 1.0 mean the project is behind schedule and over budget." },
  { prompt: "A deliverable passes QA but fails UAT. What is the primary cause?", options: ["Weak QA", "Requirements gap", "Unskilled team", "Late testing"], correct: 1, explanation: "QA validated documented requirements, while users exposed a gap between those requirements and their real needs." },
  { prompt: "A project is cancelled mid-execution. What matters most after closure?", options: ["Archive documents and lessons", "Reassign people first", "Tell only the sponsor", "Delete unfinished work"], correct: 0, explanation: "Archiving records and lessons preserves organizational knowledge for future projects." },
];

export const blueprintCards = [
  ["Project Charter", "Inputs", "Develop Project Charter"], ["Business Case", "Inputs", "Develop Project Charter"], ["Stakeholder Register", "Inputs", "Plan Stakeholder Engagement"], ["Risk Register", "Inputs", "Identify Risks"],
  ["Expert Judgment", "Tools", "Identify Risks"], ["Meetings", "Tools", "Plan Risk Responses"], ["Data Analysis", "Tools", "Monitor Risks"], ["Variance Analysis", "Tools", "Control Costs"],
  ["Project Management Plan", "Outputs", "Develop Project Management Plan"], ["Quality Metrics", "Outputs", "Plan Quality Management"], ["Change Log", "Outputs", "Perform Integrated Change Control"], ["Risk Report", "Outputs", "Identify Risks"],
  ["Team Meeting Notes", "Trash", "Identify Risks"], ["General Status Update", "Trash", "Develop Schedule"],
] as const;

export const narrativeNodes = [
  { badge: "Logic anchor", before: "To authorize the project and empower the PM, the organization signs the", answer: "Project Charter", options: ["Project Charter", "Stakeholder Register", "WBS", "Business Case"] },
  { badge: "Stakeholder node", before: "Early in initiation, the PM creates the", answer: "Stakeholder Register", options: ["Business Case", "WBS", "Stakeholder Register", "Project Charter"] },
  { badge: "Delivery node", before: "The hierarchical decomposition of deliverables is the", answer: "WBS", options: ["WBS", "Risk Report", "Change Log", "Quality Audit"] },
  { badge: "Signal repair", before: "After recurring schedule slips, the PM initiates", answer: "Root Cause Analysis", options: ["Inspection", "Root Cause Analysis", "Impact Analysis", "Expert Judgment"] },
  { badge: "Quality intervention", before: "When a defect is found, the team performs", answer: "Inspection", options: ["Agreements", "Inspection", "Escalation Policy", "Business Case"] },
  { badge: "Closure circuit", before: "The sponsor receives the", answer: "Final Report", options: ["Project Archive", "Final Report", "Lessons Learned", "Quality Audit"] },
  { badge: "Governance node", before: "Scope changes must pass through", answer: "Formal Change Control", options: ["Conflict Management", "Agreements", "Formal Change Control", "Escalation Policy"] },
  { badge: "Procurement node", before: "Procurement terms are captured in signed", answer: "Agreements", options: ["Agreements", "Final Report", "Quality Audit", "Project Charter"] },
] as const;
