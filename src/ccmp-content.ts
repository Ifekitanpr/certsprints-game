import type { BlueprintItem, CoursePack, LevelDefinition, LogicItem, MindsetItem, NarrativeItem } from "./content";

const levels: LevelDefinition[] = [
  { id: "foundation", name: "Foundation", difficulty: "Foundation", multiplier: 1, passMark: 65, roundSize: 8 },
  { id: "applied", name: "Applied Practice", difficulty: "Applied", multiplier: 1.5, passMark: 72, roundSize: 9 },
  { id: "advanced", name: "Integrated Judgment", difficulty: "Advanced", multiplier: 2, passMark: 78, roundSize: 10 },
  { id: "expert", name: "CCMP Mastery", difficulty: "Expert", multiplier: 3, passMark: 84, roundSize: 12 },
];

const mindset = (level: string, rows: Array<[string, "evidence" | "intervention", string]>): MindsetItem[] =>
  rows.map((row, index) => ({ id: `ccmp-mindset-${level}-${index + 1}`, prompt: row[0], answer: row[1], context: row[2] }));

const logic = (level: string, rows: Array<[string, string[], number, string]>): LogicItem[] =>
  rows.map((row, index) => ({ id: `ccmp-logic-${level}-${index + 1}`, prompt: row[0], options: row[1], correct: row[2], explanation: row[3] }));

const blueprint = (level: string, rows: Array<[string, string, string]>): BlueprintItem[] =>
  rows.map((row, index) => ({ id: `ccmp-blueprint-${level}-${index + 1}`, name: row[0], zone: row[1], process: row[2] }));

const narrative = (level: string, rows: Array<[string, string, string[]]>): NarrativeItem[] =>
  rows.map((row, index) => ({ id: `ccmp-narrative-${level}-${index + 1}`, before: row[0], answer: row[1], options: row[2] }));

const mindsetLevels: Record<string, MindsetItem[]> = {
  foundation: mindset("foundation", [
    ["A pulse survey shows managers can describe the vision but cannot name the behaviors expected after launch.", "evidence", "Readiness signal"],
    ["The sponsor begins a weekly decision forum to remove adoption barriers raised by affected teams.", "intervention", "Sponsorship response"],
    ["Support tickets are falling, yet shadow spreadsheets are increasing across two regions.", "evidence", "Adoption signal"],
    ["Role-based practice sessions replace a single generic system demonstration.", "intervention", "Learning response"],
    ["Three business units use different definitions of successful adoption.", "evidence", "Alignment signal"],
    ["The change team maps what each stakeholder group must stop, start and continue doing.", "intervention", "Impact response"],
    ["Leaders approve the program but still reward the legacy performance target.", "evidence", "System signal"],
    ["A feedback loop is added so frontline teams can report friction during rollout.", "intervention", "Engagement response"],
    ["The future state is understood at executive level but remains abstract to supervisors.", "evidence", "Vision signal"],
    ["The rollout sequence is adjusted after the capacity assessment shows change saturation.", "intervention", "Capacity response"],
  ]),
  applied: mindset("applied", [
    ["Training completion is 94%, but first-time task accuracy has remained at 58% for three weeks.", "evidence", "Capability evidence"],
    ["Managers receive a field guide for responding consistently to the five most common resistance themes.", "intervention", "Manager enablement"],
    ["A high-influence informal leader supports the outcome but distrusts the implementation approach.", "evidence", "Stakeholder disposition"],
    ["The practitioner separates communication reach from comprehension and behavior measures.", "intervention", "Measurement design"],
    ["Employees say the new workflow saves time, while customer cycle time continues to rise.", "evidence", "Benefit signal"],
    ["The sponsor coalition is expanded to cover a region where formal authority is fragmented.", "intervention", "Sponsor coverage"],
    ["The same message produces confidence in operations and fear of job loss in finance.", "evidence", "Impact variation"],
    ["The team creates a minimum viable readiness gate before the first business unit can launch.", "intervention", "Readiness control"],
    ["A manager cascade reaches every team, but local questions remain unanswered for ten days.", "evidence", "Channel weakness"],
    ["Performance targets are revised so the new behavior is rational to adopt, not merely requested.", "intervention", "Reinforcement design"],
    ["Two initiatives depend on the same subject-matter experts during the same rollout window.", "evidence", "Portfolio collision"],
    ["A change risk owner is assigned with an early warning signal and a contingency trigger.", "intervention", "Risk control"],
  ]),
  advanced: mindset("advanced", [
    ["The readiness score is green because leaders are supportive, although no affected role has demonstrated the future-state task.", "evidence", "Readiness quality"],
    ["The launch is split into reversible waves after external regulation changes the cost of adoption.", "intervention", "Adaptive strategy"],
    ["Employees comply during observation but revert when operational pressure rises.", "evidence", "Sustainment signal"],
    ["The team replaces a satisfaction KPI with independent task completion and exception-rate measures.", "intervention", "Measurement integrity"],
    ["A sponsor communicates urgency often but avoids decisions that disadvantage a powerful legacy unit.", "evidence", "Sponsor behavior"],
    ["The practitioner tests the message with a skeptical segment before scaling the campaign.", "intervention", "Communication control"],
    ["Resistance clusters around loss of professional identity rather than lack of system knowledge.", "evidence", "Loss map"],
    ["The engagement plan gives impacted experts decision rights over workflow details while preserving the non-negotiable outcome.", "intervention", "Collaborative design"],
    ["Benefits appear on the dashboard, but the baseline was changed after implementation began.", "evidence", "Measure integrity"],
    ["Ownership of reinforcement routines is transferred to business-as-usual leaders with named review cadences.", "intervention", "Sustainment response"],
    ["The organization has budget and staff, but the affected teams do not believe the change is necessary.", "evidence", "Capacity versus readiness"],
    ["The change lead documents an ethical escalation when requested to conceal adoption risk from governance.", "intervention", "Ethical response"],
  ]),
  expert: mindset("expert", [
    ["Regional adoption is above target, but the strongest results come from a temporary workaround that bypasses the intended control.", "evidence", "False adoption"],
    ["The practitioner pauses a high-profile launch because consent assumptions conflict with the duty of respect.", "intervention", "Ethical judgment"],
    ["A coalition is aligned on the vision but uses contradictory incentives and local decision rules.", "evidence", "System misalignment"],
    ["The plan is modified only after comparing leading indicators, residual risk and the original benefit hypothesis.", "intervention", "Integrated control"],
    ["The intervention is popular, completion is high and confidence is rising, yet the target behavior is not observable at work.", "evidence", "Activity versus outcome"],
    ["A low-trust unit receives manager-led dialogue and protected practice rather than the enterprise broadcast used elsewhere.", "intervention", "Contextual response"],
    ["A readiness gate passes on averages while one critical dependency group remains below minimum proficiency.", "evidence", "Aggregation risk"],
    ["The governance board revises release criteria to include the dependency group's demonstrated capability.", "intervention", "Decision gate"],
    ["Leaders publicly support the future state but privately permit exceptions for high performers.", "evidence", "Cultural signal"],
    ["The sustainability plan links ownership, reinforcement, continuous improvement and a defined reversion trigger.", "intervention", "Sustainment system"],
    ["A stakeholder with little authority controls the informal workarounds used by most frontline staff.", "evidence", "Influence architecture"],
    ["The engagement strategy treats that stakeholder as a design partner without misrepresenting formal decision rights.", "intervention", "Fair engagement"],
  ]),
};

const logicLevels: Record<string, LogicItem[]> = {
  foundation: logic("foundation", [
    ["A new platform is live, but teams continue using the old process. What should the practitioner establish first?", ["A larger training budget", "The specific adoption gap and affected behaviors", "A stronger launch announcement", "A new project schedule"], 1, "CCMP judgment begins with diagnosing the people transition and observable behavior gap before selecting an intervention."],
    ["Which statement best distinguishes readiness from capacity?", ["Readiness is budget; capacity is motivation", "Readiness is willingness only; capacity is training", "Readiness is launch evidence; capacity is the ability to absorb change load", "They are interchangeable"], 2, "Capacity asks whether the organization can absorb the demand. Readiness asks whether the conditions and evidence support moving forward."],
    ["Who is accountable for actively championing the change and removing organizational barriers?", ["The sponsor", "The project scheduler", "Every stakeholder equally", "The learning vendor"], 0, "The sponsor provides visible leadership, decisions and barrier removal. Approval alone is not sponsorship."],
    ["A strategy promises value, but daily behaviors remain unchanged. What is missing?", ["A more detailed business case", "Adoption and reinforcement mechanisms", "A larger steering committee", "A second future-state vision"], 1, "Benefits are realized when people adopt and sustain the required behaviors, not when strategy or delivery exists on paper."],
    ["Which measure is the strongest early indicator of adoption?", ["Number of emails sent", "Training attendance", "Correct future-state behavior in real work", "Project budget consumed"], 2, "Behavior evidence is stronger than activity, reach or spend."],
    ["What is the most appropriate response to stakeholder resistance?", ["Label it as noncompliance", "Understand the underlying loss, impact and concern", "Increase message frequency", "Remove the stakeholder from workshops"], 1, "Resistance is information. Diagnose its source before choosing engagement, enablement or reinforcement."],
    ["The change team has identified a risk. What makes the risk statement decision-ready?", ["It is written in urgent language", "It links cause, event and impact", "It names the sponsor", "It includes a training date"], 1, "A cause-event-impact statement makes the threat testable and supports prevention, mitigation and contingency design."],
    ["When should change management begin?", ["After technical go-live", "When resistance appears", "As early as the change is being defined", "After the project plan is approved"], 2, "Early integration allows impact, readiness, sponsorship and adoption risks to shape the approach before launch."],
    ["Which artifact explains why the change is necessary in terms people can understand?", ["Case for change", "Issue log", "Resource calendar", "Benefits register only"], 0, "The case for change translates the business need into a compelling, relevant reason for moving from current to future state."],
    ["A leader says, 'I approved the funding, so my sponsorship work is complete.' What is the best correction?", ["Funding is sufficient if the project manager is strong", "Sponsorship also requires visible advocacy, alignment, decisions and reinforcement", "The sponsor should take over project delivery", "The sponsor only needs to attend launch"], 1, "CCMP sponsorship is active and sustained, not a one-time approval."],
  ]),
  applied: logic("applied", [
    ["A communication campaign has high open rates but low comprehension. What should change first?", ["Send the same message more often", "Replace open rate with meaning and feedback checks, then refine message and channel", "Escalate employees who did not respond", "Pause all communication"], 1, "Reach is not understanding. Use feedback and comprehension evidence to improve content, channel and credibility."],
    ["Training completion is high, but supervisors cannot perform the new approval workflow. What is the best next step?", ["Celebrate completion", "Diagnose the performance gap and add role-based practice with feedback", "Extend the course deadline", "Send the user guide again"], 1, "Learning is proven by capability in context. Diagnose know, can and will gaps before reinforcing."],
    ["A stakeholder has high influence, high impact and low commitment. How should they be managed?", ["Keep informed only", "Prioritize direct engagement and address the specific loss or concern", "Exclude them to protect momentum", "Use only a mass email"], 1, "High influence and impact make the stakeholder adoption-critical. Engagement must be active and tailored."],
    ["Two regions have different legal constraints and trust levels. Which strategy is strongest?", ["One global tactic for fairness", "A consistent outcome with locally adapted pathways", "Let each region define its own future state", "Delay both regions indefinitely"], 1, "The destination and ethical standards remain consistent while engagement, channel and sequencing can adapt to context."],
    ["A sponsor coalition is visible, but decisions remain unresolved. What is missing?", ["More town halls", "Decision rights, routines and accountability", "A larger coalition", "More branding"], 1, "Sponsorship must be operationalized through decisions, barrier removal and reinforcement routines."],
    ["The organization can fund the change, but frontline workload leaves no time to learn. How should this be classified?", ["A communication issue", "A capacity constraint", "A vision defect", "A closure issue"], 1, "Available funding does not remove workload or absorptive-capacity constraints."],
    ["Which option is a leading indicator rather than a lagging benefit?", ["Annual cost reduction", "Customer retention after twelve months", "Weekly correct use of the new workflow", "Final ROI"], 2, "Behavior adoption appears earlier and predicts later operational and benefit outcomes."],
    ["A manager rewards speed using the old process while asking staff to adopt the new controlled process. What should the change lead address?", ["Message design only", "Incentive and consequence alignment", "Course branding", "The project charter"], 1, "What gets rewarded wins. The system must make the new behavior rational."],
    ["A risk response says 'communicate more.' What is the strongest improvement?", ["Increase email volume", "Define the risk cause, trigger, owner and targeted control", "Add the phrase to the plan", "Move it to the issue log"], 1, "A response must control a specific cause or consequence and have an owner and trigger."],
    ["A readiness survey is positive, but no user has completed the future-state task. What should governance do?", ["Approve launch based on sentiment", "Require behavioral evidence at the readiness gate", "Cancel the initiative", "Repeat the same survey"], 1, "Readiness is decision evidence, not general optimism."],
    ["A change impacts managers and employees differently. What should the learning plan do?", ["Use the same course for consistency", "Segment by role, task, risk and required proficiency", "Train managers only", "Train employees after launch"], 1, "Role-based learning aligns practice with what each group must do and decide."],
    ["The project ends at go-live. What must the change plan protect beyond that date?", ["Only archived documents", "Adoption, reinforcement and benefit realization", "The vendor contract only", "The original launch campaign"], 1, "Change continues after delivery. Sustainment ownership and benefit measures must continue."],
  ]),
  advanced: logic("advanced", [
    ["A pilot meets adoption targets, but only because the change team manually resolves every exception. What is the best conclusion?", ["The pilot proves scale readiness", "Adoption is dependent on temporary support and is not yet sustainable", "The exceptions are irrelevant", "The sponsor should announce success"], 1, "A sustainable operating model must absorb exceptions without permanent change-team intervention."],
    ["A high-impact group is quiet in workshops but uses informal workarounds. What is the best diagnostic move?", ["Treat silence as support", "Map informal influence and observe work in context", "Increase executive emails", "Remove workaround access immediately"], 1, "Quiet resistance and informal systems require observation, trust and influence mapping, not assumptions."],
    ["A vision is inspiring but does not change decisions. What is the strongest refinement?", ["Make it longer", "Translate it into specific choices, behaviors and benefits", "Add more aspirational language", "Publish it more widely"], 1, "A future-state vision becomes useful when people can apply it to daily priorities and trade-offs."],
    ["A readiness dashboard averages all groups to green, but one critical control team is red. What should happen?", ["Launch because the average passed", "Use dependency-based gating and address the critical team", "Remove the team from scope", "Change the color threshold"], 1, "A critical dependency cannot be hidden by averages. Readiness gates must reflect launch risk."],
    ["An initiative is strategically aligned, but its KPIs reward the old behavior. Which assessment result is most accurate?", ["Fully aligned", "Strategic intent is aligned, but performance measurement is not", "Ready to launch", "Only a communication problem"], 1, "Alignment includes strategy, measures, governance and incentives."],
    ["A sponsor asks the practitioner to suppress a negative readiness finding until after launch. What should the practitioner do?", ["Comply because the sponsor is accountable", "Present accurate evidence and use the ethical escalation path", "Delete the finding", "Share it publicly without governance"], 1, "Honesty and professional responsibility require accurate representation and appropriate escalation."],
    ["Learning confidence rises while task error rates do not improve. What should the team infer?", ["The program is successful", "Self-report is not supported by performance evidence", "Errors are unrelated to learning", "More certificates are needed"], 1, "Confidence is useful but cannot substitute for observed proficiency."],
    ["A resistance hotspot is caused by loss of expert status. Which response is most likely to help?", ["More technical training", "Create a credible future-state role and involve experts in design", "Repeat the business case", "Threaten compliance"], 1, "Identity and status loss require role meaning, participation and fair transition support."],
    ["Benefits improve briefly, then decline when project resources leave. Which design failed?", ["Initial communication", "Ownership transfer and reinforcement system", "Business analysis", "The launch date"], 1, "Sustainment requires business-as-usual ownership, measurement, reinforcement and improvement."],
    ["External regulation changes midway through rollout. What is the best response?", ["Follow the original plan to preserve discipline", "Reassess impacts, risks and adoption costs, then modify the plan through governance", "Stop measuring adoption", "Let each team improvise"], 1, "CCMP execution includes controlled adaptation when context changes."],
    ["A metric is easy to improve without changing behavior. How should it be treated?", ["Use it as the primary KPI", "Pair or replace it with behavior and outcome evidence", "Increase its target", "Hide it from governance"], 1, "Measurement integrity requires resistance to vanity metrics and gaming."],
    ["Which closure condition is strongest?", ["The project team has disbanded", "Objectives are evaluated, ownership is accepted and sustainment controls are operating", "The final email was sent", "The budget is exhausted"], 1, "Formal closure requires outcome evaluation, accepted ownership and continued sustainment capability."],
  ]),
  expert: logic("expert", [
    ["A change produces the intended behavior but reduces psychological safety and conceals exceptions. What should the practitioner conclude?", ["Adoption is successful because behavior changed", "The outcome is ethically and operationally unstable", "The issue belongs only to HR", "Measure benefits before acting"], 1, "Professional change practice evaluates how outcomes are achieved, not only whether compliance is visible."],
    ["A sponsor coalition agrees publicly, but regional leaders protect local incentives that contradict the change. What is the highest-leverage action?", ["Add more sponsors", "Make the incentive conflict a governance decision with named accountability", "Run another vision workshop", "Increase employee training"], 1, "The barrier is a system-level leadership decision, not a communication deficit."],
    ["A launch gate has strong training, communication and sentiment results, but weak process reliability. What is the best decision?", ["Launch because people are ready", "Treat operational reliability as a readiness dependency and delay or constrain launch", "Ignore technical evidence", "Change the pass mark"], 1, "Readiness integrates people and operating conditions required for safe adoption."],
    ["A practitioner can either disclose a risk now or protect a confidential source. What is the strongest approach?", ["Reveal the source", "Suppress the risk", "Report the verified risk while protecting identifying information and following governance", "Post it anonymously"], 2, "Honesty and confidentiality can both be protected through careful evidence handling and proper escalation."],
    ["A successful pilot relied on a charismatic local leader. What must be tested before scale?", ["Whether the leader can present globally", "Whether the adoption mechanism works without that unique dependency", "Whether the pilot team is satisfied", "Whether the branding is consistent"], 1, "Scale requires mechanisms that survive beyond a single individual or exceptional context."],
    ["The team must reduce rollout scope. Which principle best protects benefit realization?", ["Cut the least visible activities", "Preserve the minimum conditions and behaviors that create the benefit chain", "Keep every communication item", "Prioritize the easiest units"], 1, "Minimum viable change protects the causal path from behavior to outcome and benefit."],
    ["A dashboard shows increased usage, but users complete the new system only after doing the work in the old one. What is the true adoption state?", ["Full adoption", "Duplicate-process compliance with hidden rework", "Readiness", "Sustainment"], 1, "Usage alone can mask workarounds and duplicate effort. Process observation reveals the actual state."],
    ["Which closure decision best reflects residual risk?", ["Close once objectives are met on average", "Transfer named residual risks with owners, triggers and review cadence", "Delete risks that did not occur", "Keep the change team indefinitely"], 1, "Residual risks remain managed after formal closure through accepted ownership and controls."],
    ["A benefit target improves while the stakeholder group bearing the cost deteriorates. What should governance do?", ["Celebrate the aggregate result", "Examine distributional impact and fairness before declaring success", "Remove the stakeholder measure", "Move the cost to another report"], 1, "Fairness requires examining who bears costs and who receives benefits, not only aggregate outcomes."],
    ["A change lead wants to modify the plan after a weak leading indicator. What evidence is strongest?", ["One anecdote", "A sustained signal linked to a defined trigger and corroborated by qualitative evidence", "Social media sentiment alone", "The practitioner's intuition"], 1, "Decision-grade adaptation combines thresholds, trend evidence and context."],
    ["The organization asks for a universal playbook across cultures. What is the best design?", ["A single script", "Common principles, controls and outcomes with context-sensitive execution", "Independent local standards", "No enterprise guidance"], 1, "Consistency should sit at the level of principles and outcomes, while tactics adapt to context."],
    ["What most clearly distinguishes professional judgment from memorization on the CCMP exam?", ["Recalling a named proprietary model", "Selecting the action that fits evidence, ethics, lifecycle stage and stakeholder context", "Choosing the longest response", "Prioritizing project mechanics"], 1, "CCMP tests vendor-neutral judgment across the change lifecycle, grounded in the ACMP Standard."],
  ]),
};

const blueprintLevels: Record<string, BlueprintItem[]> = {
  foundation: blueprint("foundation", [
    ["Stakeholder analysis", "Evaluate", "Identify affected stakeholders and influence"],
    ["Organizational readiness assessment", "Evaluate", "Determine launch conditions"],
    ["Communication strategy", "Strategy", "Define message architecture and channels"],
    ["Sponsorship strategy", "Strategy", "Define sponsor coverage and accountabilities"],
    ["Communication plan", "Plan", "Schedule audiences, messages, owners and cadence"],
    ["Learning and development plan", "Plan", "Sequence role-based capability building"],
    ["Execute stakeholder engagement plan", "Execute", "Activate two-way engagement"],
    ["Monitor adoption indicators", "Execute", "Track behavior and adjust implementation"],
    ["Lessons learned evaluation", "Close", "Capture transferable learning"],
    ["Transfer sustainment ownership", "Close", "Move accountability into business as usual"],
    ["Duty of honesty", "Ethics", "Represent evidence accurately"],
    ["Duty of respect", "Ethics", "Protect dignity and stakeholder voice"],
  ]),
  applied: blueprint("applied", [
    ["Change impact assessment", "Evaluate", "Map role, process and behavior impacts"],
    ["Culture assessment", "Evaluate", "Surface spoken and unspoken operating rules"],
    ["Resource strategy", "Strategy", "Match adoption support to change load"],
    ["Measurement and benefit realization strategy", "Strategy", "Connect behaviors to outcomes"],
    ["Readiness plan", "Plan", "Define gates, evidence and actions"],
    ["Sponsorship plan", "Plan", "Put sponsor routines into the calendar"],
    ["Execute learning and development plan", "Execute", "Build and verify proficiency"],
    ["Modify the change management plan", "Execute", "Respond to evidence through governance"],
    ["Evaluate outcomes against objectives", "Close", "Compare achieved results to approved criteria"],
    ["Release resources after approval", "Close", "Complete formal closure"],
    ["Duty of responsibility", "Ethics", "Act for affected people and the profession"],
    ["Duty of fairness", "Ethics", "Address competing interests equitably"],
  ]),
  advanced: blueprint("advanced", [
    ["Capacity versus willingness matrix", "Evaluate", "Separate ability to absorb from desire to change"],
    ["Cause-event-impact risk statement", "Evaluate", "Make adoption risk decision-ready"],
    ["Stakeholder engagement strategy", "Strategy", "Choose participation by impact, influence and commitment"],
    ["Sustainability strategy", "Strategy", "Design ownership, reinforcement and improvement"],
    ["Integrated change and project plan", "Plan", "Align technical delivery and adoption dependencies"],
    ["Feedback mechanisms", "Plan", "Define signals, thresholds and response ownership"],
    ["Execute measurement and benefit realization plan", "Execute", "Use leading and lagging indicators"],
    ["Execute sustainability plan", "Execute", "Embed behavior and system reinforcement"],
    ["Gain closure approval", "Close", "Confirm objectives, ownership and residual risk"],
    ["Transfer continuous-improvement backlog", "Close", "Preserve unresolved improvement work"],
    ["Protect confidential stakeholder evidence", "Ethics", "Balance confidentiality and truthful reporting"],
    ["Support practitioner development", "Ethics", "Advance professional capability"],
  ]),
  expert: blueprint("expert", [
    ["Minimum viable readiness gate", "Evaluate", "Protect critical launch dependencies"],
    ["External factor scenario assessment", "Evaluate", "Translate uncertainty into adoption implications"],
    ["Adoptability equation", "Strategy", "Balance value, friction, trust and capability"],
    ["Sponsor coalition coverage map", "Strategy", "Cover impact zones beyond the org chart"],
    ["Behavior-to-benefit traceability chain", "Plan", "Link actions, outcomes and value"],
    ["Residual-risk response ownership", "Plan", "Define post-launch triggers and decisions"],
    ["Calibrated plan modification", "Execute", "Change course from corroborated evidence"],
    ["Exception-pattern intervention", "Execute", "Target recurring friction without masking it"],
    ["Distributional outcome review", "Close", "Test fairness across affected groups"],
    ["Formal ownership acceptance", "Close", "Confirm business-as-usual accountability"],
    ["Ethical escalation with protected source", "Ethics", "Preserve honesty and confidentiality"],
    ["Conflict-of-interest disclosure", "Ethics", "Protect impartial professional judgment"],
  ]),
};

const narrativeLevels: Record<string, NarrativeItem[]> = {
  foundation: narrative("foundation", [
    ["The structured comparison between present conditions and the desired future is the", "change impact assessment", ["change impact assessment", "communication plan", "issue log", "resource calendar"]],
    ["The executive who actively champions the change and removes barriers is the", "sponsor", ["sponsor", "change agent", "project scheduler", "trainer"]],
    ["Evidence that people can perform the future-state behavior supports a", "readiness decision", ["readiness decision", "scope baseline", "vendor review", "budget forecast"]],
    ["The document that explains why movement from current to future state is necessary is the", "case for change", ["case for change", "risk register", "learning plan", "closure report"]],
    ["The point at which new ways of working become normal and durable is", "sustainability", ["sustainability", "awareness", "delivery", "initiation"]],
    ["The people, groups or organizations affected by or able to influence the change are", "stakeholders", ["stakeholders", "auditors", "vendors", "facilitators"]],
    ["The observable use of a new behavior, process or system is", "adoption", ["adoption", "approval", "attendance", "alignment"]],
    ["The ability of an organization to absorb additional change demand is its", "change capacity", ["change capacity", "change vision", "change scope", "change benefit"]],
    ["A measurable improvement created by sustained adoption is a", "benefit", ["benefit", "deliverable", "milestone", "channel"]],
    ["The ethical duty requiring accurate representation of evidence is", "honesty", ["honesty", "fairness", "respect", "advocacy"]],
  ]),
  applied: narrative("applied", [
    ["When a team knows what to do but workload prevents performance, the primary constraint is", "capacity", ["capacity", "awareness", "vision", "sponsorship"]],
    ["When leaders say the right things but reward old behavior, the missing condition is", "incentive alignment", ["incentive alignment", "message reach", "course completion", "stakeholder identification"]],
    ["The chain connecting objectives, behaviors, outputs, outcomes and value is the", "benefit realization chain", ["benefit realization chain", "communication cascade", "risk taxonomy", "resource matrix"]],
    ["A metric that predicts later outcomes by tracking behavior early is a", "leading indicator", ["leading indicator", "lagging indicator", "vanity metric", "baseline exception"]],
    ["The analysis of what people must stop, start and continue doing is", "behavior mapping", ["behavior mapping", "budget profiling", "scope control", "vendor segmentation"]],
    ["A named condition that determines whether implementation may proceed is a", "readiness gate", ["readiness gate", "learning objective", "sponsor message", "project assumption"]],
    ["An influential employee who helps peers interpret and adopt the change may serve as a", "change agent", ["change agent", "project sponsor", "benefit owner", "auditor"]],
    ["The structured ownership of decisions, escalation and accountability is", "governance", ["governance", "engagement", "communication", "facilitation"]],
    ["A cause, event and impact statement describes a", "change risk", ["change risk", "success criterion", "learning path", "stakeholder benefit"]],
    ["The plan that schedules messages, audiences, owners, channels and timing is the", "communication plan", ["communication plan", "communication strategy", "stakeholder register", "change charter"]],
    ["The professional duty to act equitably amid competing interests is", "fairness", ["fairness", "honesty", "confidentiality", "competence"]],
    ["The approved transfer of ongoing reinforcement into normal operations is", "ownership transfer", ["ownership transfer", "scope handoff", "issue escalation", "resource loading"]],
  ]),
  advanced: narrative("advanced", [
    ["A green average that hides a critical unready dependency is an example of", "aggregation risk", ["aggregation risk", "change saturation", "scope creep", "message fatigue"]],
    ["Repeated use of the new system while work is still completed in the old process indicates", "false adoption", ["false adoption", "full proficiency", "benefit realization", "sustainability"]],
    ["The combination of formal authority and informal influence across impact zones forms the", "sponsor coverage map", ["sponsor coverage map", "learning calendar", "benefit register", "issue hierarchy"]],
    ["The practice of testing what a stakeholder believes they will lose is the", "loss map", ["loss map", "impact score", "vision test", "capacity scan"]],
    ["The minimum evidence required for a safe launch is", "minimum viable readiness", ["minimum viable readiness", "minimum viable product", "baseline compliance", "change saturation"]],
    ["A measure that looks positive but can improve without real behavior change is a", "vanity metric", ["vanity metric", "leading indicator", "success criterion", "benefit measure"]],
    ["The ability to learn and apply new capability while under workload is", "absorptive capacity", ["absorptive capacity", "stakeholder influence", "message credibility", "strategic alignment"]],
    ["The formal mechanism for adjusting implementation in response to evidence is", "controlled adaptation", ["controlled adaptation", "informal workaround", "scope avoidance", "benefit inflation"]],
    ["A response prepared for use only if a defined risk trigger occurs is a", "contingency", ["contingency", "prevention control", "baseline", "leading measure"]],
    ["The handover of unresolved enhancements into normal operations is the", "continuous-improvement backlog", ["continuous-improvement backlog", "project archive", "issue closure", "training catalogue"]],
    ["The ethical obligation to protect private information while reporting truthfully is", "confidentiality", ["confidentiality", "fairness", "sponsorship", "alignment"]],
    ["The structured review of what worked, what failed and what should transfer is the", "lessons learned evaluation", ["lessons learned evaluation", "readiness survey", "benefit forecast", "resource strategy"]],
  ]),
  expert: narrative("expert", [
    ["When visible compliance disappears as soon as observation ends, the missing mechanism is", "reinforcement", ["reinforcement", "awareness", "scope control", "stakeholder reach"]],
    ["The decision discipline that links strategy, capabilities, behaviors and measures is", "traceability", ["traceability", "communication", "facilitation", "budgeting"]],
    ["A change that reaches targets by silencing dissent fails the ethical duty of", "respect", ["respect", "competence", "confidentiality", "advocacy"]],
    ["The risk remaining after controls are applied is", "residual risk", ["residual risk", "inherent benefit", "future state", "change load"]],
    ["The recurring cycle of reinforce, measure, improve and socialize is the", "sustainment flywheel", ["sustainment flywheel", "sponsorship ladder", "impact stack", "readiness triad"]],
    ["A launch decision based on demonstrated capability, aligned systems and active sponsorship uses the", "readiness triad", ["readiness triad", "impact stack", "engagement ladder", "resource load"]],
    ["The design principle that preserves common outcomes while adapting local execution is", "same truth, different doorway", ["same truth, different doorway", "single source of truth", "one-size rollout", "local autonomy"]],
    ["The moment a risk crosses its predefined threshold and activates a response is the", "trigger", ["trigger", "baseline", "benefit", "assumption"]],
    ["The formal acceptance of post-project accountability by an operational owner is", "closure approval", ["closure approval", "project delivery", "stakeholder consent", "resource release"]],
    ["The test of who receives benefits and who bears costs is", "distributional fairness", ["distributional fairness", "aggregate adoption", "schedule variance", "message consistency"]],
    ["The obligation to disclose a competing personal or professional interest is", "conflict-of-interest disclosure", ["conflict-of-interest disclosure", "sponsor alignment", "issue escalation", "stakeholder mapping"]],
    ["The vendor-neutral application of evidence, ethics and lifecycle context is", "professional judgment", ["professional judgment", "template compliance", "project mechanics", "method loyalty"]],
  ]),
};

const scenarioLenses: Record<string, Array<{ lead: string; tag: string }>> = {
  foundation: [
    { lead: "During an HR platform rollout", tag: "HR platform" },
    { lead: "In a regional banking transformation", tag: "Regional bank" },
    { lead: "During a public-sector service redesign", tag: "Public service" },
    { lead: "In a healthcare workflow change", tag: "Healthcare" },
  ],
  applied: [
    { lead: "While a global operating model is being introduced", tag: "Global model" },
    { lead: "During a merger with uneven trust across units", tag: "Merger integration" },
    { lead: "In a regulated customer-data transformation", tag: "Regulated change" },
    { lead: "During a phased ERP rollout across business units", tag: "ERP rollout" },
  ],
  advanced: [
    { lead: "Under a fixed regulatory deadline and high change saturation", tag: "Deadline pressure" },
    { lead: "Across regions with conflicting incentives and local power structures", tag: "Regional complexity" },
    { lead: "During a transformation where benefits depend on several critical groups", tag: "Dependency network" },
    { lead: "In a low-trust organization with strong informal workarounds", tag: "Low-trust culture" },
  ],
  expert: [
    { lead: "During an enterprise change with incomplete evidence and significant ethical tension", tag: "Ethical complexity" },
    { lead: "In a portfolio where several transformations compete for the same scarce capability", tag: "Portfolio collision" },
    { lead: "During scale-up after a successful but highly supported pilot", tag: "Scale transition" },
    { lead: "In a cross-border change where aggregate results conceal unequal impact", tag: "Distributional impact" },
  ],
};

function expandMindset(levelId: string, items: MindsetItem[]) {
  return items.flatMap((item, itemIndex) => scenarioLenses[levelId].map((lens, variant) => ({
    ...item,
    id: `${item.id}-v${variant + 1}`,
    prompt: `${lens.lead}, ${item.prompt.charAt(0).toLowerCase()}${item.prompt.slice(1)}`,
    context: `${item.context} · ${lens.tag}`,
    variantOrder: itemIndex,
  }))).map(({ variantOrder: _variantOrder, ...item }) => item);
}

function expandLogic(levelId: string, items: LogicItem[]) {
  return items.flatMap((item, itemIndex) => scenarioLenses[levelId].map((lens, variant) => ({
    ...item,
    id: `${item.id}-v${variant + 1}`,
    prompt: `${lens.lead}. ${item.prompt}`,
    explanation: `${item.explanation} Apply this judgment to the ${lens.tag.toLowerCase()} context rather than relying on a generic tactic.`,
    variantOrder: itemIndex,
  }))).map(({ variantOrder: _variantOrder, ...item }) => item);
}

function expandBlueprint(levelId: string, items: BlueprintItem[]) {
  return items.flatMap(item => scenarioLenses[levelId].slice(0, 3).map((lens, variant) => ({
    ...item,
    id: `${item.id}-v${variant + 1}`,
    process: `${lens.tag}: ${item.process.charAt(0).toLowerCase()}${item.process.slice(1)}`,
  })));
}

const narrativeQuadrants = ["Evidence", "Strategy", "Delivery", "Governance"];
function expandNarrative(levelId: string, items: NarrativeItem[]) {
  return items.flatMap((item, itemIndex) => scenarioLenses[levelId].map((lens, variant) => ({
    ...item,
    id: `${item.id}-v${variant + 1}`,
    before: `${lens.lead}, ${item.before.charAt(0).toLowerCase()}${item.before.slice(1)}`,
    quadrant: narrativeQuadrants[itemIndex % narrativeQuadrants.length],
    hint: `Look for the term that best completes the ${lens.tag.toLowerCase()} decision, not merely a related concept.`,
  })));
}

const expandedMindset = Object.fromEntries(Object.entries(mindsetLevels).map(([levelId, items]) => [levelId, expandMindset(levelId, items)]));
const expandedLogic = Object.fromEntries(Object.entries(logicLevels).map(([levelId, items]) => [levelId, expandLogic(levelId, items)]));
const expandedBlueprint = Object.fromEntries(Object.entries(blueprintLevels).map(([levelId, items]) => [levelId, expandBlueprint(levelId, items)]));
const expandedNarrative = Object.fromEntries(Object.entries(narrativeLevels).map(([levelId, items]) => [levelId, expandNarrative(levelId, items)]));

export const ccmpCoursePack: CoursePack = {
  id: "ccmp",
  name: "CCMP Certified Change Management Professional",
  shortName: "CCMP",
  levels,
  gameConfig: {
    mindsetChoices: [
      { value: "evidence", label: "Diagnostic evidence", description: "A signal that reveals the current change condition." },
      { value: "intervention", label: "Change intervention", description: "A deliberate response intended to shift adoption." },
    ],
    blueprintZones: [
      { id: "Evaluate", label: "Evaluate", displayLabel: "Evaluate impact", tone: "blue", asset: "/assets/narrative-quest/icons/target-02-24.svg" },
      { id: "Strategy", label: "Strategy", displayLabel: "Formulate strategy", tone: "purple", asset: "/assets/narrative-quest/icons/startup-01-24.svg" },
      { id: "Plan", label: "Plan", displayLabel: "Develop plan", tone: "orange", asset: "/assets/narrative-quest/icons/book-open-16.svg" },
      { id: "Execute", label: "Execute", displayLabel: "Execute & monitor", tone: "green", asset: "/assets/narrative-quest/icons/play-circle-20.svg" },
      { id: "Close", label: "Close", displayLabel: "Close effort", tone: "navy", asset: "/assets/narrative-quest/icons/checkmark-badge-16.svg" },
      { id: "Ethics", label: "Ethics", displayLabel: "Ethical practice", tone: "red", asset: "/assets/mindset-sprint/icons/justice-scale.svg" },
    ],
  },
  games: {
    mindset: { levels: expandedMindset },
    logic: { levels: expandedLogic },
    blueprint: { levels: expandedBlueprint },
    narrative: { levels: expandedNarrative },
  },
};
