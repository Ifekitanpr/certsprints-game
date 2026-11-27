import type { BlueprintItem, CoursePack, LevelDefinition, LogicItem, MindsetItem, NarrativeItem } from "./content";

const levels: LevelDefinition[] = [
  { id: "foundation", name: "Foundation", difficulty: "Foundation", multiplier: 1, passMark: 65, roundSize: 8 },
  { id: "applied", name: "Applied Practice", difficulty: "Applied", multiplier: 1.5, passMark: 72, roundSize: 10 },
  { id: "advanced", name: "Integrated Judgment", difficulty: "Advanced", multiplier: 2, passMark: 78, roundSize: 12 },
  { id: "expert", name: "PMP Mastery", difficulty: "Expert", multiplier: 3, passMark: 84, roundSize: 14 },
];

const mindset = (level: string, rows: Array<[string, "assessment" | "action", string]>): MindsetItem[] =>
  rows.map((row, index) => ({ id: `pmp-mindset-${level}-${index + 1}`, prompt: row[0], answer: row[1], context: row[2] }));

const logic = (level: string, rows: Array<[string, string[], number, string]>): LogicItem[] =>
  rows.map((row, index) => ({ id: `pmp-logic-${level}-${index + 1}`, prompt: row[0], options: row[1], correct: row[2], explanation: row[3] }));

const blueprint = (level: string, rows: Array<[string, "Inputs" | "Outputs" | "Tools" | "Trash", string]>): BlueprintItem[] =>
  rows.map((row, index) => ({ id: `pmp-blueprint-${level}-${index + 1}`, name: row[0], zone: row[1], process: row[2] }));

const narrative = (level: string, rows: Array<[string, string, string, string]>): NarrativeItem[] =>
  rows.map((row, index) => ({ id: `pmp-narrative-${level}-${index + 1}`, before: row[0], answer: row[1], quadrant: row[2], hint: row[3], options: [] }));

const mindsetLevels: Record<string, MindsetItem[]> = {
  foundation: mindset("foundation", [
    ["Two stakeholders describe the same deliverable in incompatible ways, and neither definition has been accepted.", "assessment", "Clarify before committing"],
    ["The team has agreed on the source of a recurring defect and schedules the approved corrective work for the next iteration.", "action", "Execute an agreed response"],
    ["A supplier says the missed milestone will not affect delivery, while the critical-path forecast says otherwise.", "assessment", "Validate impact before escalation"],
    ["The product owner reorders the backlog after the team confirms a new regulatory deadline.", "action", "Adapt the work sequence"],
    ["A sponsor wants a status announcement today, but the schedule forecast has not been reconciled with actual progress.", "assessment", "Establish a reliable status"],
    ["The project manager records an approved scope decision and communicates the new baseline to affected owners.", "action", "Implement governed change"],
    ["Users reject a deliverable that met the written specification, suggesting the documented need may be incomplete.", "assessment", "Investigate the requirements gap"],
    ["The team pairs two specialists to remove a confirmed knowledge bottleneck before the next release.", "action", "Remove an identified impediment"],
    ["A risk owner reports that a trigger may have occurred, but the evidence is conflicting across regions.", "assessment", "Confirm the trigger"],
    ["The facilitator applies the team working agreement after a discussion becomes personal.", "action", "Restore productive collaboration"],
  ]),
  applied: mindset("applied", [
    ["Velocity is stable, yet accepted value is falling because completed stories solve lower-priority needs.", "assessment", "Separate output from value"],
    ["The team runs a short experiment with real users before funding the full solution.", "action", "Reduce uncertainty through learning"],
    ["A functional manager offers another specialist, but the effect on team cohesion and shared ownership is unclear.", "assessment", "Evaluate the system impact"],
    ["The project manager brings the vendor and internal team together to agree a recovery path within the contract.", "action", "Collaborative recovery"],
    ["A senior stakeholder labels every request urgent, while no shared prioritization rule exists.", "assessment", "Diagnose the decision gap"],
    ["The product owner splits a high-risk feature so the team can validate the critical assumption earlier.", "action", "Sequence for early evidence"],
    ["CPI has improved for two periods, but the forecast still exceeds the approved budget at completion.", "assessment", "Interpret trend and forecast"],
    ["The sponsor authorizes a response after the project manager presents the options, impacts and recommendation.", "action", "Act through governance"],
    ["A remote team member is repeatedly silent in ceremonies, but their delivery and one-to-one feedback do not show disengagement.", "assessment", "Avoid assumption-based action"],
    ["The team updates its definition of done after tracing escaped defects to an omitted control.", "action", "Improve the quality system"],
  ]),
  advanced: mindset("advanced", [
    ["A pilot reports excellent satisfaction, although it received extra coaching that will not exist at scale.", "assessment", "Test transferability"],
    ["The project manager protects the sprint goal while negotiating a different implementation detail with compliance.", "action", "Preserve outcome, adapt method"],
    ["A milestone is green because contingency was consumed, but the remaining exposure now exceeds tolerance.", "assessment", "Look beyond surface status"],
    ["The team pauses rollout in one region after a verified safety threshold is crossed.", "action", "Apply a pre-agreed control"],
    ["The sponsor requests overtime, yet throughput data points to queueing and handoff delay rather than effort.", "assessment", "Find the constraint first"],
    ["The project manager discloses a material forecast change even though the steering review is likely to be difficult.", "action", "Practice transparent stewardship"],
    ["A hybrid project meets iteration goals but continues to miss the integrated release forecast.", "assessment", "Reconcile delivery systems"],
    ["The team replaces a large handoff with a cross-functional working session and a shared acceptance example.", "action", "Reduce coordination loss"],
    ["Two data sources show opposite adoption trends because they define active use differently.", "assessment", "Validate the measure"],
    ["The project manager escalates only the unresolved decision after the team has attempted the actions within its authority.", "action", "Escalate with discipline"],
  ]),
  expert: mindset("expert", [
    ["The business case remains positive in aggregate, but one mandatory control creates disproportionate harm for a small user group.", "assessment", "Examine distributional impact"],
    ["The governance board changes the release gate after new evidence invalidates the original risk assumption.", "action", "Adapt governance to evidence"],
    ["A high-performing team meets every metric by maintaining an unofficial process that bypasses auditability.", "assessment", "Challenge false success"],
    ["The project manager stops using a misleading dashboard and reports the limitation before proposing a replacement measure.", "action", "Protect decision integrity"],
    ["A fixed-price supplier offers a cheaper workaround that meets scope but undermines the expected operational benefit.", "assessment", "Evaluate value, not scope alone"],
    ["The team and customer jointly redefine the minimum viable release after a market change, then route baseline effects through governance.", "action", "Combine agility and control"],
    ["A sponsor privately permits exceptions for influential users while publicly insisting the new process is mandatory.", "assessment", "Identify sponsor misalignment"],
    ["The project manager transfers residual risks with named owners, triggers and review dates before closing the project.", "action", "Complete responsible transition"],
    ["A machine-learning vendor reports strong accuracy without disclosing the population used for validation.", "assessment", "Test evidence and bias"],
    ["The team designs a reversible release to learn under uncertainty without exposing customers to the full risk.", "action", "Create a safe learning path"],
  ]),
};

const logicLevels: Record<string, LogicItem[]> = {
  foundation: logic("foundation", [
    ["A stakeholder asks for a feature that is not in the approved scope. What should the project manager do first?", ["Ask the team to estimate it", "Assess the request and its impact through the change approach", "Reject it because the baseline is approved", "Ask the sponsor to decide immediately"], 1, "A request is neither accepted nor rejected before its value, impact and required governance are understood."],
    ["Two team members disagree about how work should be reviewed. What should the project manager use first?", ["The team working agreement", "The risk register", "A formal warning", "The procurement statement of work"], 0, "The team should first use the collaboration rules it created before escalating a normal working disagreement."],
    ["A risk trigger occurs. What should happen next?", ["Close the risk", "Recalculate the business case", "Execute the agreed risk response and monitor its effect", "Wait for the next status meeting"], 2, "A verified trigger activates the planned response; the team then monitors residual and secondary risk."],
    ["A deliverable has passed internal quality checks. Who accepts it?", ["The project manager", "The quality lead", "The authorized customer or sponsor representative", "The development team"], 2, "Quality control verifies correctness; formal acceptance comes from the authorized customer or sponsor representative."],
    ["A team is beginning agile work and asks who orders the product backlog. Who is accountable?", ["The project manager", "The product owner", "The scrum master", "The sponsor"], 1, "The product owner is accountable for ordering the backlog to maximize value."],
    ["The sponsor is unavailable for a decision that exceeds the project manager's authority. What should the project manager consult?", ["The communications plan only", "The escalation path and governance plan", "The resource calendar", "The lessons learned register"], 1, "Governance defines decision rights and escalation when authority limits are reached."],
    ["A defect is found before release. What should the team do first?", ["Hide it until the next retrospective", "Assess its cause, impact and required response", "Replace the person who introduced it", "Release and document it later"], 1, "The team needs evidence about severity and cause before selecting correction, rework or escalation."],
    ["An estimate is needed for work with significant uncertainty. Which approach is strongest?", ["Use the sponsor's preferred number", "Use one expert's optimistic estimate", "Use collaborative estimation and document assumptions", "Copy the last project's duration"], 2, "Collaborative estimation surfaces assumptions and improves shared understanding under uncertainty."],
    ["What is the purpose of a retrospective?", ["Approve scope changes", "Inspect how the team worked and agree improvements", "Evaluate individual performance", "Report status to the steering committee"], 1, "A retrospective enables the team to inspect its way of working and adapt it."],
    ["A new law affects the product. What should the project manager do first?", ["Ignore it until an audit", "Assess impact with relevant experts and update the risk or change path", "Ask the team to work faster", "Remove the affected feature without review"], 1, "Regulatory change requires qualified impact analysis before an approved response is selected."],
  ]),
  applied: logic("applied", [
    ["A self-organizing team is blocked by a policy outside its authority. What is the project manager's best action?", ["Tell the team to work around it", "Remove or escalate the organizational impediment", "Assign the blocked work to one person", "Extend the iteration"], 1, "Servant leadership includes removing impediments the team cannot resolve within its authority."],
    ["A vendor misses a critical milestone and disputes the cause. What should happen first?", ["Apply the maximum penalty", "Review evidence, contract obligations and impact with the vendor", "Terminate the contract", "Escalate publicly"], 1, "Evidence and contractual context should precede remedy selection or escalation."],
    ["A project has CPI 0.92 and SPI 1.04. What does the data indicate?", ["Over budget and ahead of schedule", "Under budget and behind schedule", "Over budget and behind schedule", "Under budget and ahead of schedule"], 0, "CPI below 1 indicates cost inefficiency; SPI above 1 indicates schedule progress ahead of plan."],
    ["A product owner wants to add an urgent item during an iteration. What is the best response?", ["Always add it", "Never change an iteration", "Discuss impact on the iteration goal and follow the team's change rule", "Send it to the sponsor"], 2, "The iteration goal is protected, but the team can make a transparent trade-off when the context truly warrants it."],
    ["Users attended training but still make the same operational error. What should the project manager examine next?", ["Training attendance again", "Whether the workflow, practice and reinforcement support the required behavior", "The project logo", "The procurement plan"], 1, "Attendance is activity evidence. Performance depends on capability, workflow and reinforcement."],
    ["A stakeholder has high influence but low current interest. What engagement is most appropriate?", ["Ignore them", "Keep them satisfied and monitor for change", "Send every project detail", "Give them all decisions"], 1, "Engagement should fit influence, interest and the decisions affected, not default to maximum communication."],
    ["A distributed team has repeated misunderstandings in written updates. What is the best next step?", ["Increase message volume", "Agree richer channels and confirm shared understanding", "Remove remote members", "Escalate every misunderstanding"], 1, "Communication effectiveness depends on shared meaning and appropriate channels, not message quantity."],
    ["A quality issue appears in several increments. Which action best prevents recurrence?", ["Inspect only the final release", "Perform root cause analysis and improve the process", "Add more status reports", "Increase contingency reserve"], 1, "Recurring defects require correction of the system or process that produces them."],
    ["A benefit owner says the deliverable is complete, so measurement can stop. What should the project manager clarify?", ["Benefits may require post-transition ownership and measurement", "Benefits equal scope completion", "Only cost matters after closure", "The PM must own benefits forever"], 0, "Deliverables enable benefits; operational owners often continue measurement after project transition."],
    ["A critical specialist is overallocated across two projects. What should the project manager do?", ["Hide the conflict", "Assess priorities and negotiate allocation through the relevant governance", "Demand exclusive access", "Replace the specialist immediately"], 1, "Shared-resource conflict is resolved through transparent prioritization and governance, not unilateral pressure."],
  ]),
  advanced: logic("advanced", [
    ["A sponsor asks the team to implement a change before the impact review because the steering meeting is next week. What should the project manager do?", ["Implement it and document later", "Explain the risk and use the authorized urgent-change path", "Refuse all discussion", "Ask the team to hide the work"], 1, "Urgency may change the governance route, but it does not remove the need for authorized assessment and traceability."],
    ["A hybrid project meets sprint goals but misses integrated release dates. What should be examined first?", ["Individual velocity", "Dependencies and forecasting across agile and predictive work", "The team name", "More detailed daily reports"], 1, "Local iteration success can coexist with system-level delay when dependencies and integration are poorly managed."],
    ["A risk response reduces probability but creates a new supplier dependency. What should the team do?", ["Ignore the new dependency", "Record and manage the secondary risk", "Close the original risk immediately", "Increase the pass mark"], 1, "A response can create secondary risk, which must be identified, owned and monitored."],
    ["Customer usage is rising, but the expected business outcome is not. What is the best next step?", ["Declare success based on usage", "Test the assumed link between usage, behavior and benefit", "Increase marketing", "Stop measuring"], 1, "Usage is not automatically value. The benefit hypothesis and behavior-to-outcome chain must be validated."],
    ["A team reports green status after changing the baseline without approval. What is the primary concern?", ["The color choice", "Decision integrity and unauthorized baseline change", "The team worked too quickly", "The dashboard lacks detail"], 1, "Status is meaningful only against an authorized baseline and transparent assumptions."],
    ["A culturally diverse team avoids open disagreement in group meetings. What should the project manager do?", ["Assume agreement", "Use inclusive channels that allow concerns to surface safely", "Force public debate", "Exclude quiet members"], 1, "The project manager adapts facilitation so different communication norms can still produce honest evidence."],
    ["A supplier proposes an alternative that meets technical scope but weakens the business benefit. What should drive the decision?", ["Lowest cost only", "Integrated value, risk, contract and benefit impact", "Supplier preference", "Schedule alone"], 1, "PMP judgment optimizes project value, not a single constraint in isolation."],
    ["An issue is beyond the team's authority, but the team has not attempted available actions. What should the project manager do?", ["Escalate immediately", "Help the team act within its authority, then escalate the unresolved decision", "Ignore it", "Replace the team"], 1, "Escalation should be timely and focused, after using the authority already available."],
    ["A fixed deadline remains, but the approved scope cannot fit. What is the strongest response?", ["Hide the forecast", "Facilitate a value-based scope trade-off through governance", "Require indefinite overtime", "Lower quality controls"], 1, "When time is fixed, governance should make an explicit, value-based scope decision while protecting quality and risk tolerances."],
    ["A team member reports pressure to alter test evidence. What should the project manager do?", ["Protect the schedule", "Preserve the evidence and follow ethical escalation", "Wait for another complaint", "Delete the disputed test"], 1, "Professional responsibility requires truthful evidence and appropriate escalation, even under schedule pressure."],
  ]),
  expert: logic("expert", [
    ["A regulatory requirement conflicts with a high-value customer request late in delivery. What is the best decision principle?", ["Customer value always wins", "Compliance always removes the need for analysis", "Protect mandatory compliance while finding the highest-value feasible alternative", "Let the team vote"], 2, "Mandatory constraints are respected, while the team still seeks value within the feasible solution space."],
    ["A project remains within tolerance only because risks are reported independently and their correlation is ignored. What should governance see?", ["Only the largest risk", "Aggregate and correlated exposure against tolerance", "The original risk count", "Team confidence"], 1, "Correlated risks can exceed tolerance even when each risk appears acceptable in isolation."],
    ["A successful pilot depended on exceptional executive attention. What must be tested before scale?", ["Whether the executive can attend every site", "Whether the operating model works without pilot-only support", "Whether the pilot team liked it", "Whether branding is consistent"], 1, "Scalability requires the value and adoption mechanism to survive normal operating conditions."],
    ["A forecast is unfavorable, but changing the estimate would threaten funding. What should the project manager do?", ["Keep the optimistic estimate", "Present the evidence, assumptions and range transparently", "Delay reporting", "Use the sponsor's number"], 1, "Ethical stewardship requires decision-grade transparency, not a politically convenient forecast."],
    ["A product has strong adoption but creates a material privacy risk discovered after launch. What is the best response?", ["Protect adoption metrics", "Assess exposure, activate governance and contain harm while preserving evidence", "Wait for customer complaints", "Delete the logs"], 1, "Harm containment and accountable governance take precedence over protecting a success narrative."],
    ["Two initiatives compete for the same scarce capability. Which decision basis is strongest?", ["First request wins", "Portfolio value, dependencies, risk and strategic priority", "Loudest sponsor wins", "Equal allocation regardless of need"], 1, "Enterprise optimization considers strategy, value, dependencies and risk across initiatives."],
    ["A team can release now with a workaround or later with the full control. What should determine the choice?", ["Schedule pressure alone", "Risk tolerance, reversibility, customer impact and value of learning", "Team preference", "Number of features"], 1, "A responsible release decision balances value and learning with exposure, reversibility and stakeholder impact."],
    ["A benefit improves overall while one stakeholder group bears most of the cost. What should the project manager surface?", ["Only the aggregate result", "Distributional impact and the governance decision it requires", "A celebration plan", "A new color for the dashboard"], 1, "Decision makers need to understand who receives value and who bears harm, not only the average."],
    ["A project is closing with unresolved operational risk. What is required?", ["Keep the project open forever", "Formal acceptance by an owner with triggers, actions and review dates", "Archive it without mention", "Transfer it verbally"], 1, "Residual risk is responsibly transitioned through explicit ownership and monitoring."],
    ["An AI supplier will not explain its model, yet the output affects regulated decisions. What should the project manager do?", ["Accept the supplier's accuracy claim", "Treat explainability, validation and governance as decision requirements", "Use it quietly", "Remove human review"], 1, "High-impact regulated use requires sufficient evidence, accountability and control before adoption."],
  ]),
};

const blueprintLevels: Record<string, BlueprintItem[]> = {
  foundation: blueprint("foundation", [
    ["Business Case", "Inputs", "Develop Project Charter"], ["Benefits Management Plan", "Inputs", "Develop Project Charter"],
    ["Project Charter", "Inputs", "Identify Stakeholders"], ["Agreements", "Inputs", "Develop Project Charter"],
    ["Expert Judgment", "Tools", "Develop Project Charter"], ["Data Gathering", "Tools", "Identify Stakeholders"],
    ["Interpersonal and Team Skills", "Tools", "Identify Stakeholders"], ["Meetings", "Tools", "Develop Project Management Plan"],
    ["Project Charter", "Outputs", "Develop Project Charter"], ["Assumption Log", "Outputs", "Develop Project Charter"],
    ["Stakeholder Register", "Outputs", "Identify Stakeholders"], ["Project Management Plan", "Outputs", "Develop Project Management Plan"],
    ["Unapproved Feature List", "Trash", "Develop Project Charter"], ["Personal Meeting Notes", "Trash", "Identify Stakeholders"],
  ]),
  applied: blueprint("applied", [
    ["Requirements Documentation", "Inputs", "Create WBS"], ["Scope Management Plan", "Inputs", "Collect Requirements"],
    ["Risk Register", "Inputs", "Plan Risk Responses"], ["Resource Calendars", "Inputs", "Develop Schedule"],
    ["Decomposition", "Tools", "Create WBS"], ["Three-Point Estimating", "Tools", "Estimate Activity Durations"],
    ["Data Analysis", "Tools", "Perform Qualitative Risk Analysis"], ["Facilitation", "Tools", "Collect Requirements"],
    ["Scope Baseline", "Outputs", "Create WBS"], ["Schedule Baseline", "Outputs", "Develop Schedule"],
    ["Risk Report", "Outputs", "Identify Risks"], ["Cost Baseline", "Outputs", "Determine Budget"],
    ["Team Chat Transcript", "Trash", "Create WBS"], ["Raw Brainstorm List", "Trash", "Develop Schedule"],
  ]),
  advanced: blueprint("advanced", [
    ["Work Performance Data", "Inputs", "Control Costs"], ["Approved Change Requests", "Inputs", "Direct and Manage Project Work"],
    ["Quality Metrics", "Inputs", "Control Quality"], ["Issue Log", "Inputs", "Manage Team"],
    ["Earned Value Analysis", "Tools", "Control Costs"], ["Root Cause Analysis", "Tools", "Manage Quality"],
    ["Conflict Management", "Tools", "Manage Team"], ["Inspection", "Tools", "Control Quality"],
    ["Work Performance Information", "Outputs", "Control Costs"], ["Verified Deliverables", "Outputs", "Control Quality"],
    ["Change Requests", "Outputs", "Monitor Risks"], ["Accepted Deliverables", "Outputs", "Validate Scope"],
    ["Private Performance Opinion", "Trash", "Manage Team"], ["Unverified Completion Claim", "Trash", "Validate Scope"],
  ]),
  expert: blueprint("expert", [
    ["Validated Changes", "Inputs", "Control Scope"], ["Seller Proposals", "Inputs", "Conduct Procurements"],
    ["Procurement Documentation", "Inputs", "Conduct Procurements"], ["Benefits Management Plan", "Inputs", "Close Project or Phase"],
    ["Make-or-Buy Analysis", "Tools", "Plan Procurement Management"], ["Claims Administration", "Tools", "Control Procurements"],
    ["Trend Analysis", "Tools", "Monitor and Control Project Work"], ["Decision Making", "Tools", "Perform Integrated Change Control"],
    ["Change Log", "Outputs", "Perform Integrated Change Control"], ["Final Report", "Outputs", "Close Project or Phase"],
    ["Lessons Learned Register", "Outputs", "Manage Project Knowledge"], ["Closed Procurements", "Outputs", "Control Procurements"],
    ["Unsigned Verbal Promise", "Trash", "Conduct Procurements"], ["Deleted Risk History", "Trash", "Close Project or Phase"],
  ]),
};

const narrativeLevels: Record<string, NarrativeItem[]> = {
  foundation: narrative("foundation", [
    ["The document that formally authorizes the project is the", "Project Charter", "Conditions", "Look for the artifact that gives the project manager authority."],
    ["The approved justification for undertaking the investment is the", "Business Case", "Conditions", "Choose the artifact that explains why the project should exist."],
    ["The structured list of affected people, interests and influence is the", "Stakeholder Register", "Conditions", "Think about who is affected and how they matter."],
    ["The hierarchical decomposition of project deliverables is the", "WBS", "Conditions", "Look for decomposition of scope into manageable components."],
    ["A structured examination of why a problem occurred is", "Root Cause Analysis", "Intervention", "Choose the technique that looks beneath the symptom."],
    ["The technique that uses specialized knowledge to inform a decision is", "Expert Judgment", "Intervention", "Consider qualified experience applied to the decision."],
    ["The authorized customer decision that a deliverable meets agreed needs produces", "Accepted Deliverables", "Results", "This is more than internal verification."],
    ["The record used to transfer reusable knowledge is the", "Lessons Learned Register", "Results", "Look for the living knowledge artifact."],
    ["A requested baseline change is authorized through", "Formal Change Control", "Authority", "Choose the governed route, not an informal agreement."],
    ["The person who champions the project and resolves barriers beyond the PM's authority is the", "Project Sponsor", "Authority", "Think about executive ownership and support."],
  ]),
  applied: narrative("applied", [
    ["The artifact that records uncertain propositions believed to be true is the", "Assumption Log", "Conditions", "It captures what the plan currently relies on without proof."],
    ["The approved decomposition used to measure scope performance is the", "Scope Baseline", "Conditions", "It combines the approved scope statement, WBS and dictionary."],
    ["The evaluation of likely effects before approving a proposed change is", "Impact Analysis", "Intervention", "Look for consequences across constraints and value."],
    ["The collaborative technique used to surface interests and reach workable agreement is", "Negotiation", "Intervention", "The aim is an acceptable agreement, not unilateral direction."],
    ["The analyzed project data suitable for decision making becomes", "Work Performance Information", "Results", "Raw observations have already been interpreted."],
    ["The artifact that tracks approved and rejected changes is the", "Change Log", "Results", "It preserves change decisions and status."],
    ["The body authorized to review significant change requests may be the", "Change Control Board", "Authority", "Think about the group with delegated change authority."],
    ["The documented route used when a decision exceeds current authority is the", "Escalation Path", "Authority", "It defines where unresolved decisions move next."],
    ["The document that connects expected benefits to measures and ownership is the", "Benefits Management Plan", "Conditions", "Choose the artifact focused on value realization."],
    ["The technique that checks a work product through examination is", "Inspection", "Intervention", "This is direct examination against requirements or standards."],
  ]),
  advanced: narrative("advanced", [
    ["The consolidated description of project and product uncertainty is the", "Risk Report", "Conditions", "This summarizes overall and individual risk information for decisions."],
    ["The artifact that records identified uncertainty, owners and responses is the", "Risk Register", "Conditions", "Look for the operational risk record."],
    ["The structured examination of data to support a project decision is", "Data Analysis", "Intervention", "Choose the broad evidence technique rather than a governance body."],
    ["The guided method for helping a group reach a decision is", "Facilitation", "Intervention", "It supports collaborative progress without taking the decision away from the group."],
    ["The periodic synthesis of project status, trends and forecasts is a", "Work Performance Report", "Results", "This is the report form prepared for stakeholders."],
    ["The documented record of authorized and rejected scope decisions is the", "Change Log", "Results", "Look for traceability of change outcomes."],
    ["The approved system of decision rights and oversight is the", "Governance Framework", "Authority", "It defines how authority and accountability operate."],
    ["The integrated document that governs how the project is executed and controlled is the", "Project Management Plan", "Authority", "This is the central approved management framework."],
    ["The formal evidence that quality requirements were examined is the", "Quality Report", "Results", "Choose the result that communicates quality findings and recommendations."],
    ["The controlled identification and status of product attributes is governed by the", "Configuration Management Plan", "Authority", "Think about integrity of product and document configuration."],
  ]),
  expert: narrative("expert", [
    ["The explicit connection from strategy through outputs to measurable value is the", "Benefits Management Plan", "Conditions", "Look for the approved value realization logic."],
    ["The set of unresolved uncertainties accepted into operations is summarized in the", "Risk Report", "Conditions", "Choose the artifact that communicates residual exposure."],
    ["The disciplined comparison of options, consequences and uncertainty is", "Data Analysis", "Intervention", "This technique turns evidence into a defensible choice."],
    ["The process of balancing interests to reach a sustainable agreement is", "Negotiation", "Intervention", "Think interests, trade-offs and agreement."],
    ["The complete body of approved records retained after closure is the", "Project Archive", "Results", "It preserves the authoritative project history."],
    ["The management summary issued at closure is the", "Final Report", "Results", "It consolidates performance, outcomes and transition information."],
    ["The executive accountable for championing value and resolving barriers is the", "Project Sponsor", "Authority", "This role supplies active sponsorship, not only funding."],
    ["The formal route that protects baseline integrity is", "Formal Change Control", "Authority", "Choose the mechanism that evaluates and authorizes change."],
    ["The evidence that the customer has formally accepted completed scope is", "Accepted Deliverables", "Results", "Internal verification alone is not enough."],
    ["The approved model for oversight, escalation and accountability is the", "Governance Framework", "Authority", "It explains who decides, who oversees and how issues move."],
  ]),
};

const scenarioLenses: Record<string, Array<{ lead: string; tag: string }>> = {
  foundation: [
    { lead: "During a customer portal project", tag: "Customer portal" },
    { lead: "On a small internal improvement project", tag: "Internal improvement" },
    { lead: "During a new product launch", tag: "Product launch" },
    { lead: "On a public service upgrade", tag: "Public service" },
  ],
  applied: [
    { lead: "During a hybrid ERP rollout", tag: "Hybrid ERP" },
    { lead: "Across a distributed product team", tag: "Distributed team" },
    { lead: "During a regulated platform change", tag: "Regulated platform" },
    { lead: "On a vendor-dependent delivery", tag: "Vendor delivery" },
  ],
  advanced: [
    { lead: "Under a fixed deadline with cross-team dependencies", tag: "Dependency pressure" },
    { lead: "During a multi-region transformation", tag: "Regional transformation" },
    { lead: "On a product with uncertain customer behavior", tag: "Product uncertainty" },
    { lead: "During recovery of a troubled program", tag: "Program recovery" },
  ],
  expert: [
    { lead: "In a high-stakes portfolio decision with incomplete evidence", tag: "Portfolio ambiguity" },
    { lead: "During a regulated AI-enabled transformation", tag: "AI governance" },
    { lead: "While scaling a successful but highly supported pilot", tag: "Scale transition" },
    { lead: "In a cross-border program with competing stakeholder interests", tag: "Cross-border complexity" },
  ],
};

function expandMindset(levelId: string, items: MindsetItem[]) {
  return items.flatMap(item => scenarioLenses[levelId].map((lens, variant) => ({
    ...item,
    id: `${item.id}-v${variant + 1}`,
    prompt: `${lens.lead}, ${item.prompt.charAt(0).toLowerCase()}${item.prompt.slice(1)}`,
    context: `${item.context} · ${lens.tag}`,
  })));
}

function rotateOptions(item: LogicItem, by: number) {
  const shift = by % item.options.length;
  const options = [...item.options.slice(shift), ...item.options.slice(0, shift)];
  const correctAnswer = item.options[item.correct];
  return { options, correct: options.indexOf(correctAnswer) };
}

function expandLogic(levelId: string, items: LogicItem[]) {
  return items.flatMap(item => scenarioLenses[levelId].map((lens, variant) => {
    const rotated = rotateOptions(item, variant);
    return {
      ...item,
      ...rotated,
      id: `${item.id}-v${variant + 1}`,
      prompt: `${lens.lead}. ${item.prompt}`,
      explanation: `${item.explanation} Apply that principle to the ${lens.tag.toLowerCase()} context rather than choosing a familiar-looking tactic.`,
    };
  }));
}

function expandBlueprint(levelId: string, items: BlueprintItem[]) {
  return items.flatMap(item => scenarioLenses[levelId].slice(0, 3).map((lens, variant) => ({
    ...item,
    id: `${item.id}-v${variant + 1}`,
    process: `${lens.tag}: ${item.process}`,
  })));
}

function expandNarrative(levelId: string, items: NarrativeItem[]) {
  return items.flatMap(item => scenarioLenses[levelId].map((lens, variant) => ({
    ...item,
    id: `${item.id}-v${variant + 1}`,
    before: `${lens.lead}, ${item.before.charAt(0).toLowerCase()}${item.before.slice(1)}`,
    hint: `${item.hint} Use the ${lens.tag.toLowerCase()} context to eliminate related but less precise terms.`,
  })));
}

const expandedMindset = Object.fromEntries(Object.entries(mindsetLevels).map(([levelId, items]) => [levelId, expandMindset(levelId, items)]));
const expandedLogic = Object.fromEntries(Object.entries(logicLevels).map(([levelId, items]) => [levelId, expandLogic(levelId, items)]));
const expandedBlueprint = Object.fromEntries(Object.entries(blueprintLevels).map(([levelId, items]) => [levelId, expandBlueprint(levelId, items)]));
const expandedNarrative = Object.fromEntries(Object.entries(narrativeLevels).map(([levelId, items]) => [levelId, expandNarrative(levelId, items)]));

export const pmpCoursePack: CoursePack = {
  id: "pmp",
  contentVersion: 3,
  name: "PMP Project Management Professional",
  shortName: "PMP",
  levels,
  gameConfig: {
    blueprintRoundSizes: { foundation: 18, applied: 20, advanced: 22, expert: 24 },
  },
  games: {
    mindset: { levels: expandedMindset },
    logic: { levels: expandedLogic },
    blueprint: { levels: expandedBlueprint },
    narrative: { levels: expandedNarrative },
  },
};
