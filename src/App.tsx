import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { games, type GameId } from "./data";
import { useSound } from "./useSound";
import { buildRound, createBlankCoursePack, getStarterCoursePacks, loadActiveCourseId, loadCoursePack, loadCoursePacks, loadProgress, resetCoursePack, saveActiveCourseId, saveCoursePack, saveCoursePacks, saveProgress, shuffle, type BlueprintItem, type CoursePack, type GameItem, type LevelDefinition, type LogicItem, type MindsetItem, type NarrativeItem, type ProgressStore } from "./content";

type Screen = "catalog" | "intro" | "play" | "result";
type Result = { win: boolean; accuracy: number; correct: number; wrong: number; score: number };
type SoundState = ReturnType<typeof useSound>;
const publicAsset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;
const A = publicAsset("assets/figma-desktop");

function Icon({ src, className = "" }: { src: string; className?: string }) {
  return <img className={`svg-icon ${className}`} src={src} alt="" aria-hidden="true" />;
}

export default function App() {
  const params = new URLSearchParams(window.location.search);
  const previewGame = params.get("game") as GameId | null;
  const previewScreen = params.get("screen") as Screen | null;
  const requestedCourseId = params.get("course");
  const [game, setGame] = useState<GameId | null>(previewGame);
  const [screen, setScreen] = useState<Screen>(previewScreen || (previewGame ? "intro" : "catalog"));
  const [result, setResult] = useState<Result | null>(previewScreen === "result" ? { win: new URLSearchParams(window.location.search).get("win") !== "0", accuracy: 78, correct: 7, wrong: 3, score: 1480 } : null);
  const [course, setCourse] = useState<CoursePack>(() => {
    const packs = loadCoursePacks();
    return packs.find(pack => pack.id === (requestedCourseId || loadActiveCourseId())) || packs.find(pack => pack.id === "ccmp") || loadCoursePack();
  });
  const [progress, setProgress] = useState<ProgressStore>(() => loadProgress(course.id));
  const [levelIndex, setLevelIndex] = useState(0);
  const sound = useSound();
  const reduced = useReducedMotion();
  const changeCourse = (id: string) => {
    const next = loadCoursePacks().find(pack => pack.id === id);
    if (!next) return;
    saveCoursePack(next);
    saveActiveCourseId(id);
    setCourse(structuredClone(next));
    setProgress(loadProgress(next.id));
    setGame(null);
    setScreen("catalog");
  };
  const open = (id: GameId) => { sound.tone("click"); setGame(id); setLevelIndex(Math.min(progress[id].unlockedLevel, course.levels.length - 1)); setScreen("intro"); setResult(null); };
  const close = () => { setGame(null); setScreen("catalog"); setResult(null); };
  const finish = (value: Result) => {
    if (!game) return;
    const level = course.levels[levelIndex];
    const next = structuredClone(progress);
    next[game].highScores[level.id] = Math.max(next[game].highScores[level.id] || 0, value.score);
    next[game].lifetimeScore += value.score;
    if (value.win) next[game].unlockedLevel = Math.min(course.levels.length - 1, Math.max(next[game].unlockedLevel, levelIndex + 1));
    setProgress(next); saveProgress(next, course.id); setResult(value); setScreen("result");
  };
  if (!game) return <Catalog open={open} course={course} progress={progress} onCourse={changeCourse} />;
  const level = course.levels[levelIndex];
  const items = course.games[game].levels[level.id] || [];
  return <Arena game={game} course={course} screen={screen} result={result} sound={sound} onQuit={close} timed={screen === "play" && (game === "mindset" || game === "logic")}>
    <AnimatePresence mode="wait"><motion.div key={`${game}-${screen}`} className="stage" initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .22 }}>
      {screen === "intro" && <Intro game={game} course={course} onBack={close} onStart={() => setScreen("play")} levels={course.levels} selected={levelIndex} unlocked={progress[game].unlockedLevel} onLevel={setLevelIndex} highScores={progress[game].highScores} />}
      {screen === "play" && game === "mindset" && <Mindset finish={finish} sound={sound} level={level} items={items as MindsetItem[]} choices={course.gameConfig?.mindsetChoices} sessionKey={`${course.id}:mindset:${level.id}`} />}
      {screen === "play" && game === "logic" && <Logic finish={finish} sound={sound} level={level} items={items as LogicItem[]} sessionKey={`${course.id}:logic:${level.id}`} />}
      {screen === "play" && game === "blueprint" && <Blueprint finish={finish} sound={sound} level={level} items={items as BlueprintItem[]} zones={course.gameConfig?.blueprintZones} roundSize={course.gameConfig?.blueprintRoundSizes?.[level.id]} sessionKey={`${course.id}:blueprint:${level.id}`} />}
      {screen === "play" && game === "narrative" && <Narrative finish={finish} sound={sound} level={level} items={items as NarrativeItem[]} sessionKey={`${course.id}:narrative:${level.id}`} />}
      {screen === "result" && result && <ResultScreen game={game} course={course} result={result} level={level} highScore={progress[game].highScores[level.id] || result.score} onExit={close} onAgain={() => { setResult(null); setScreen("play"); }} onNext={() => { setLevelIndex(v => Math.min(course.levels.length - 1, v + 1)); setResult(null); setScreen("intro"); }} sound={sound} />}
    </motion.div></AnimatePresence>
  </Arena>;
}

const catalogIcons = ["14", "16", "18", "20"];
const catalogButtonIcons = ["15", "17", "19", "21"];
function Catalog({ open, course, progress, onCourse }: { open: (id: GameId) => void; course: CoursePack; progress: ProgressStore; onCourse: (id: string) => void }) {
  const nav = ["Dashboard", "Progress", "Resources", "Practice games", "Practice exam", "Community", "Settings"];
  const [courseMenu, setCourseMenu] = useState(false);
  return <div className="dashboard-shell">
    <aside className="side-nav">
      <div className="side-header"><img className="wordmark" src={`${A}/catalog/catalog-img2214726694608.svg`} alt="CertSprints" /><button className="collapse" aria-label="Collapse navigation"><Icon src={`${A}/catalog/catalog-imgElements.svg`} /></button></div>
      <nav>{nav.map((item, i) => <button key={item} className={item === "Practice games" ? "active" : ""}><span className="nav-icon"><Icon src={`${A}/catalog/catalog-imgElements${i + 1}.svg`} /></span><span>{item}</span></button>)}</nav>
      <div className="side-foot"><button>Help &amp; Support <Icon src={`${A}/catalog/catalog-imgElements8.svg`} /></button><button>Resources <Icon src={`${A}/catalog/catalog-imgElements8.svg`} /></button></div>
    </aside>
    <header className="app-topbar"><div className="top-course-picker"><button className="course-switch light" aria-expanded={courseMenu} onClick={() => setCourseMenu(value => !value)}><Icon src={`${A}/catalog/catalog-imgElements9.svg`} /><span>{course.name}</span><Icon src={`${A}/catalog/catalog-imgElements10.svg`} /></button>{courseMenu && <div className="top-course-menu">{loadCoursePacks().map(pack => <button key={pack.id} className={pack.id === course.id ? "active" : ""} onClick={() => { onCourse(pack.id); setCourseMenu(false); }}><small>{pack.shortName}</small><span>{pack.name}</span>{pack.id === course.id && <b>✓</b>}</button>)}</div>}</div><div className="top-actions"><span className="streak"><span className="streak-icon"><Icon src={`${A}/catalog/catalog-imgElements11.svg`} /></span><strong>123 days</strong></span><button aria-label="Notifications"><Icon src={`${A}/catalog/catalog-imgElements12.svg`} /></button><button aria-label="Settings"><Icon src={`${A}/catalog/catalog-imgElements13.svg`} /></button><button className="user-menu" aria-label="Open user menu"><img className="avatar" src={`${A}/catalog/catalog-avatar.png`} alt="User profile" /><Icon src={`${A}/catalog/catalog-imgElements10.svg`} /></button></div></header>
    <main className="catalog-panel"><section className="catalog-heading"><div><h1>Practice <span>Games</span></h1><p>Sharpen your situational reflexes through gameplay. Every completed challenge directly synchronizes a Readiness Boost to your profile.</p></div></section>
      <section className="game-grid">{games.map((g, i) => <article key={g.id} className="game-card"><div className="card-title"><span className={`game-mark ${i % 2 ? "orange" : "blue"}`}><Icon src={`${A}/catalog/catalog-imgElements${catalogIcons[i]}.svg`} /></span><div><h2>{g.title}</h2><p>Mode: {g.mode}</p></div></div><div className="card-stats"><div><small>Difficulty</small><strong>{["RAPID", "STRICT", "HARD", "MEDIUM"][i]}</strong></div><div><small>Session</small><strong>{["40 DRILLS", "15 ITEMS", "10 BLUEPRINTS", "12 MISSIONS"][i]}</strong></div><div><small>Focus</small><strong>{["INSTINCT", "FILTERING", "RECALL", "CONTEXT"][i]}</strong></div></div><p className="card-desc">{[
        <>{course.id === "ccmp" ? "Read a live change signal and decide whether it is diagnostic evidence or an intervention. " : "The ultimate intuition test. Classify situational prompts into Action or Assessment in under 3 seconds. "}<b>Build professional muscle memory.</b></>,
        <>Identify and neutralize “correct-sounding” distractors. Manually strike through flawed logic to isolate the standard answer. <b>Sharpen your analytical focus.</b></>,
        <>{course.id === "ccmp" ? "Map professional change work across the six CCMP exam domains. " : "Construct the PMP framework from scratch. Link the 49 processes in high-speed rounds to "}<b>solidify your structural recall</b>{course.id === "ccmp" ? "." : " of the project life cycle."}</>,
        <>Embark on missions where the project story has been sabotaged. Inject the correct terminology to fix logic gaps and complete the narrative. <b>Master the mindset.</b></>
      ][i]}</p><div className="game-progress"><span>Level {progress[g.id].unlockedLevel + 1} unlocked</span><strong>{progress[g.id].lifetimeScore.toLocaleString()} pts</strong></div><button className="primary" onClick={() => open(g.id)}>{["Play Blitz", "Launch Duel", "Enter Build Site", "Launch Quest"][i]} <Icon src={`${A}/catalog/catalog-imgElements${catalogButtonIcons[i]}.svg`} /></button></article>)}</section>
      <section className="mechanics"><span className="mechanic-icon">⌘</span><div><strong>GAME MECHANICS</strong><p>Performance in games calibrates your Decision Velocity. High-accuracy completion awards micro-boosts to your Readiness Score™.</p></div></section>
    </main>
  </div>;
}

function Arena({ game, course, screen, result, sound, onQuit, timed, children }: { game: GameId; course: CoursePack; screen: Screen; result: Result | null; sound: SoundState; onQuit: () => void; timed: boolean; children: React.ReactNode }) {
  const warm = game === "logic" || game === "narrative";
  const blueprintIntro = game === "blueprint" && screen === "intro";
  const resultState = result?.win ? (game === "mindset" || game === "logic" ? "success" : "win") : game === "logic" ? "result-alt" : game === "mindset" ? "failed" : game === "narrative" ? "lose" : "lost";
  const patternState = screen === "play" ? "game" : screen === "result" ? resultState : "intro";
  return <div className={`arena ${warm ? "orange" : "blue"} ${screen === "play" && game === "blueprint" ? "blueprint-arena" : ""} ${blueprintIntro ? "blueprint-intro-arena" : ""}`}>
    <header className="arena-nav">
      <button className={`course-switch dark ${blueprintIntro ? "compact" : ""}`}>
        <Icon src={`${A}/${game}/intro-imgElements.svg`} />
        {!blueprintIntro && <span>{course.name}</span>}
        {blueprintIntro ? <BlueprintHeaderChevron /> : <Icon src={`${A}/${game}/intro-imgElements1.svg`} />}
      </button>
      <div className="arena-actions">
        {timed && <div className="clock">◷ <span>Timed round</span></div>}
        <button onClick={sound.toggle}>{blueprintIntro ? <BlueprintHeaderSound /> : <Icon src={`${A}/${game}/intro-imgElements2.svg`} />}<span>{sound.enabled ? (blueprintIntro ? "Sound On" : "Sound on") : (blueprintIntro ? "Sound Off" : "Sound off")}</span></button>
        <button onClick={onQuit}>{blueprintIntro ? <BlueprintHeaderExit /> : <Icon src={`${A}/${game}/intro-imgElements3.svg`} />}<span>{blueprintIntro ? "Exit Game" : game === "mindset" ? "Quit Arena" : "Quit"}</span></button>
      </div>
    </header>
    <div className="arena-field" style={{ "--pattern": `url(${A}/${game}/${patternState}-imgLayerX00201.svg)` } as React.CSSProperties}>{children}</div>
  </div>;
}

function BlueprintHeaderChevron() {
  return <svg className="blueprint-header-icon blueprint-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="M16.293 9.293 12 13.586 7.707 9.293l-1.414 1.414L12 16.414l5.707-5.707z" /></svg>;
}

function BlueprintHeaderSound() {
  return <svg className="blueprint-header-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 14.814V9.186c0-3.145 0-4.717-.925-5.109-.926-.391-2.015.721-4.193 2.945-1.128 1.152-1.771 1.407-3.376 1.407-1.403 0-2.105 0-2.609.344C1.85 9.487 2.009 10.882 2.009 12s-.159 2.513.888 3.227c.504.344 1.206.344 2.609.344 1.605 0 2.248.255 3.376 1.407 2.178 2.224 3.267 3.336 4.193 2.945.925-.392.925-1.964.925-5.109Z"/><path d="M17 9c.625.82 1 1.863 1 3s-.375 2.18-1 3M20 7c1.251 1.366 2 3.106 2 5s-.749 3.634-2 5"/></svg>;
}

function BlueprintHeaderExit() {
  return <svg className="blueprint-header-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6.001 17.999M17.999 18 6 6.001"/></svg>;
}

const introData = {
  mindset: { mission: "MISSION: COGNITIVE REFLEX", title: ["MINDSET", "SPRINT"], copy: "Precision-engineer the structural framework of project success. Weld high-fidelity ITTO components to the blueprint anchor to solidify your strategic mastery.", heading: "DECISION LOGIC", rows: [["ASSESSMENT", "Identify, Analyze, or Verify data."], ["ACTION", "Implement, Inform, or Update."]], tip: <>You have <b>3 seconds</b> per item.<br/>Remember the rule: <i>Assess before Action.</i></>, art: "intro-imgFrame2147224880.svg", cta: "Initialize Mission" },
  logic: { mission: "MISSION: TACTICAL ELIMINATION", title: ["LOGIC", "SNIPER"], copy: "Scenarios will orbit the arena. Neutralize the traps before they reach the decision point.", heading: "COMBAT MECHANICS", rows: [["NEUTRALIZE", "Strike the 3 distractors first."], ["ANCHOR LOCK", "Secure the final logic anchor."]], tip: <>Eliminate options that use Absolute Qualifiers like “Always” or “Immediately.”</>, art: "intro-imgFrame2147224874.svg", cta: "Initialize Battle Arena" },
  blueprint: { mission: "PMP FRAMEWORK PROTOCOL", title: ["BLUEPRINT", "BUILDER"], copy: "Precision-engineer the structural framework of project success. Weld high-fidelity ITTO components to the blueprint anchor to solidify your strategic mastery.", heading: "WELD PROTOCOL", rows: [["INPUTS (CIRCLE)", "Identify foundational resources like EEFs or OPAs."], ["TOOLS & TECH (STAR)", "Apply Expert Judgment or analytical methods."], ["OUTPUTS (SQUARE)", "Generate critical results like Charters or Logs."]], tip: <>“Scrap piles collapse the site. Ensure your <i>Mastery Stack</i> outweighs your logic faults.”<small>LOGIC TIP: INPUTS FEED THE PROCESS, TOOLS TRANSFORM THE DATA, AND OUTPUTS ARE THE FINAL PRODUCTS.</small></>, art: "intro-imgImage16.svg", cta: "Initialize Build Site" },
  narrative: { mission: "MISSION: NEURAL RESTORATION", title: ["NARRATIVE", "QUEST"], copy: "Restore the logical flow of the project narrative across the circuit.", heading: "CIRCUIT PROTOCOL", rows: [["CLOCKWISE TRACE", "The Specialist travels the outer perimeter. Secure 14 nodes to enter the Home Stretch."], ["SIGNAL DECAY", "Each logical error causes 15% signal corruption. Zero integrity ends the mission."]], tip: <>“Differentiate between Conditions (the start) and Interventions (the action). One wrong injection breaks the entire circuit loop.”</>, art: "intro-imgImage17.svg", cta: "Start" },
};

function Intro({ game, course, onBack, onStart, levels, selected, unlocked, onLevel, highScores }: { game: GameId; course: CoursePack; onBack: () => void; onStart: () => void; levels: LevelDefinition[]; selected: number; unlocked: number; onLevel: (index: number) => void; highScores: Record<string, number> }) {
  if (game === "blueprint") return <BlueprintIntro course={course} onBack={onBack} onStart={onStart} />;
  const base = introData[game];
  const d = course.id === "ccmp" && game === "mindset" ? { ...base, mission: "MISSION: CHANGE JUDGMENT", copy: "Read the organizational signal under pressure. Separate diagnostic evidence from the intervention intended to shift adoption.", heading: "DECISION LENS", rows: [["DIAGNOSTIC EVIDENCE", "A signal that reveals the current condition."], ["CHANGE INTERVENTION", "A deliberate response designed to shift adoption."]], tip: <>Do not classify by the first verb. Decide whether the statement <b>reveals a condition</b> or <b>changes one</b>.</> } : base;
  return <div className={`intro-card ${game}`}>
    <div className="intro-hero">
      <div className="intro-copy"><span className="mission-chip"><Icon src={`${A}/${game}/intro-imgElements4.svg`} />{d.mission}</span><h1>{d.title[0]}<em>{d.title[1]}</em></h1><p>{d.copy}</p></div>
      <img className="intro-art" src={`${A}/${game}/${d.art}`} alt="" />
    </div>
    <div className="level-picker" aria-label="Select difficulty level">{levels.map((level, index) => { const locked = index > unlocked; return <button key={level.id} disabled={locked} className={selected === index ? "active" : ""} onClick={() => onLevel(index)}><span>{locked ? "Locked" : `Level ${index + 1}`}</span><strong>{level.name}</strong><small>{highScores[level.id] ? `${highScores[level.id].toLocaleString()} high score` : `${level.multiplier}x score`}</small></button>; })}</div>
    <div className="intro-lower">
      <div className="protocol"><small>{d.heading}</small>{d.rows.map(([title, copy], i) => <div className="protocol-row" key={title}><span><Icon src={`${A}/${game}/intro-imgElements${5 + Math.min(i, 2)}.svg`} /></span><div><strong>{title}</strong><p>{copy}</p></div></div>)}</div>
      <div className="expert"><small>EXPERT TIP</small><div><Icon src={`${A}/${game}/intro-imgElements7.svg`} /><p>{d.tip}</p></div></div>
    </div>
    <div className="intro-footer"><button className="secondary" onClick={onBack}>←&nbsp;&nbsp; Back</button><button className="primary" onClick={onStart}>{d.cta}&nbsp;&nbsp; →</button></div>
  </div>;
}

function BlueprintProtocolIcon({ type }: { type: "input" | "tool" | "output" }) {
  if (type === "input") return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 12C22 6.477 17.523 2 12 2S2 6.477 2 12s4.477 10 10 10 10-4.477 10-10Z"/><path d="M16 12H8"/></svg>;
  if (type === "tool") return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m13.728 3.444 1.759 3.549c.24.494.88.968 1.42 1.058l3.19.535c2.04.342 2.52 1.835 1.05 3.306l-2.48 2.5c-.42.424-.65 1.24-.52 1.825l.71 3.096c.56 2.45-.73 3.397-2.88 2.117l-2.99-1.785c-.54-.322-1.43-.322-1.98 0L8.018 21.43c-2.14 1.28-3.44.322-2.88-2.117l.71-3.096c.13-.585-.1-1.401-.52-1.825l-2.48-2.5c-1.46-1.471-.99-2.964 1.05-3.306l3.19-.535c.53-.09 1.17-.564 1.41-1.058l1.76-3.549c.96-1.925 2.52-1.925 3.47 0Z"/></svg>;
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12c0-4.478 0-6.718 1.391-8.109C5.282 2.5 7.522 2.5 12 2.5s6.718 0 8.109 1.391C21.5 5.282 21.5 7.522 21.5 12s0 6.718-1.391 8.109C18.718 21.5 16.478 21.5 12 21.5s-6.718 0-8.109-1.391C2.5 18.718 2.5 16.478 2.5 12Z"/><path d="M17 10s-3.682 4-5 4-5-4-5-4"/></svg>;
}

function BlueprintIntro({ course, onBack, onStart }: { course: CoursePack; onBack: () => void; onStart: () => void }) {
  const ccmp = course.id === "ccmp";
  const rows = [
    { type: "input" as const, title: "INPUTS (CIRCLE)", copy: "Identify foundational resources like EEFs or OPAs." },
    { type: "tool" as const, title: "TOOLS & TECH (STAR)", copy: "Apply Expert Judgment or analytical methods." },
    { type: "output" as const, title: "OUTPUTS (SQUARE)", copy: "Generate critical results like Charters or Logs." },
  ];
  return <div className="blueprint-live-intro">
    <div className="blueprint-intro-content">
      <div className="blueprint-intro-hero">
        <div className="blueprint-intro-copy">
          <div className="blueprint-protocol-badge">{ccmp ? "CCMP LIFECYCLE PROTOCOL" : "PMP FRAMEWORK PROTOCOL"}</div>
          <div className="blueprint-title-block">
            <h1>BLUEPRINT</h1>
            <h1>BUILDER</h1>
            <p>{ccmp ? "Map professional change work across the six CCMP exam domains. Build lifecycle judgment from evaluation through ethical closure." : "Precision-engineer the structural framework of project success. Weld high-fidelity ITTO components to the blueprint anchor to solidify your strategic mastery."}</p>
          </div>
        </div>
        <div className="blueprint-intro-art"><img src={`${A}/blueprint/intro-imgImage16.svg`} alt="Blueprint Graphic" /></div>
      </div>
      <div className="blueprint-intro-details">
        <section className="blueprint-protocol-list">
          <h3>{ccmp ? "DOMAIN PROTOCOL" : "WELD PROTOCOL"}</h3>
          <div className="blueprint-protocol-rows">{rows.map(row => <div className={`blueprint-protocol-row ${row.type}`} key={row.title}>
            <span><BlueprintProtocolIcon type={row.type} /></span>
            <div><strong>{row.title}</strong><small>{row.copy}</small></div>
          </div>)}</div>
        </section>
        <section className="blueprint-guidance">
          <h3>TACTICAL GUIDANCE</h3>
          <div className="blueprint-guidance-card">
            <svg className="blueprint-cube" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21c.279 0 .539-.127 1.058-.382l4.172-2.044C19.077 17.669 20 17.216 20 16.5v-9M12 21c-.279 0-.539-.127-1.058-.382L6.77 18.574C4.923 17.669 4 17.216 4 16.5v-9M12 21v-9"/><path d="M10.942 3.382C11.461 3.127 11.721 3 12 3s.539.127 1.058.382l4.172 2.044C19.077 6.331 20 6.784 20 7.5s-.923 1.169-2.77 2.074l-4.172 2.044C12.539 11.873 12.279 12 12 12s-.539-.127-1.058-.382L6.77 9.574C4.923 8.669 4 8.216 4 7.5s.923-1.169 2.77-2.074l4.172-2.044Z"/></svg>
            <div><p>{ccmp ? <>Map the work by its <em>purpose in the change lifecycle</em>, not by a familiar word in the label.</> : <>&quot;Scrap piles collapse the site. Ensure your <em>Mastery Stack</em> outweighs your logic faults.&quot;</>}</p><small>{ccmp ? "LOGIC TIP: EVALUATE FIRST, FORMULATE DIRECTION, PLAN THE WORK, EXECUTE WITH EVIDENCE, CLOSE FORMALLY, AND APPLY ETHICS THROUGHOUT." : "LOGIC TIP: INPUTS FEED THE PROCESS, TOOLS TRANSFORM THE DATA, AND OUTPUTS ARE THE FINAL PRODUCTS."}</small></div>
          </div>
        </section>
      </div>
      <div className="blueprint-intro-divider" />
      <div className="blueprint-intro-actions">
        <button className="blueprint-back" onClick={onBack}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 19-7-7 7-7M19 12H5"/></svg><span>Back</span></button>
        <button className="blueprint-start" onClick={onStart}><span>Initialize Build Site</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg></button>
      </div>
    </div>
  </div>;
}

function Hud({ accuracy, streak, progress, total, dark = false }: { accuracy: number; streak: number; progress: number; total: number; dark?: boolean }) {
  return <div className={`hud ${dark ? "dark" : ""}`}><div><small>{dark ? "PRECISION" : "ACCURACY"}</small><strong>{accuracy}%</strong></div><div><small>STREAK</small><strong className="hot">X{streak}</strong></div><div><small>{dark ? "SESSION TARGET" : "PROGRESS"}</small><strong>{String(progress).padStart(2, "0")} / {total}</strong></div></div>;
}

function Mindset({ finish, sound, level, items, choices, sessionKey }: { finish: (r: Result) => void; sound: SoundState; level: LevelDefinition; items: MindsetItem[]; choices?: Array<{ value: string; label: string; description: string }>; sessionKey: string }) {
  const deck = useMemo(() => buildRound(items, level.roundSize, sessionKey), [items, level.roundSize, sessionKey]);
  const availableChoices = choices || [{ value: "assessment", label: "Assessment", description: "Identify, analyze or verify." }, { value: "action", label: "Action", description: "Implement, inform or update." }];
  const [index, setIndex] = useState(0), [correct, setCorrect] = useState(0), [streak, setStreak] = useState(0), [choice, setChoice] = useState<string | null>(null);
  const timeLimit = ({ Foundation: 7, Applied: 6, Advanced: 5, Expert: 4 } as Record<string, number>)[level.difficulty] || 6;
  const [timeLeft, setTimeLeft] = useState(timeLimit);
  const answered = useRef(false);
  const sides = useMemo(() => shuffle(availableChoices), [index, choices]);
  const answer = (value: string) => { if (answered.current) return; answered.current = true; setChoice(value); const ok = deck[index]?.answer === value; sound.tone(ok ? "correct" : "wrong"); window.setTimeout(() => { const nextCorrect = correct + (ok ? 1 : 0); const accuracy = Math.round(nextCorrect / deck.length * 100); if (index === deck.length - 1) finish({ win: accuracy >= level.passMark, accuracy, correct: nextCorrect, wrong: deck.length - nextCorrect, score: Math.round((nextCorrect * 100 + streak * 15) * level.multiplier) }); else { setIndex(v => v + 1); setCorrect(nextCorrect); setStreak(ok ? streak + 1 : 0); setChoice(null); answered.current = false; } }, 620); };
  useEffect(() => { if (!deck.length) return; setTimeLeft(timeLimit); const timer = window.setInterval(() => setTimeLeft(value => { if (value <= 1) { window.clearInterval(timer); window.setTimeout(() => answer("__timeout__"), 0); return 0; } return value - 1; }), 1000); return () => window.clearInterval(timer); }, [index, timeLimit, deck.length]);
  if (!deck.length) return <EmptyBank />;
  const incorrect = choice !== null && deck[index].answer !== choice;
  return <div className={`mindset-play ${incorrect ? "feedback-wrong" : ""}`}><Hud accuracy={index ? Math.round(correct / index * 100) : 0} streak={streak} progress={index + 1} total={deck.length}/><div className="play-guide"><b>Timed decision</b><span>Choose the stronger classification before the clock reaches zero.</span></div><div className="timer-track timed"><span key={index} style={{ animationDuration: `${timeLimit}s` }}/><b>{timeLeft}s</b></div><div className="mindset-stack"><div className="prompt-ghost"/><AnimatePresence><motion.div key={index} className="prompt-card" initial={{ opacity: 0, y: 12 }} animate={choice ? { x: Math.max(0, sides.findIndex(item => item.value === choice)) ? 650 : -650, y: 100, rotate: Math.max(0, sides.findIndex(item => item.value === choice)) ? 14 : -14, opacity: 1 } : { x: 0, y: 0, rotate: 0, opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .58, ease: [0.22, 1, 0.36, 1] }}><span className="mission-chip">{deck[index].context}</span><h2>“{deck[index].prompt}”</h2></motion.div></AnimatePresence></div><div className="mindset-choices">{sides.map((item, sideIndex) => <button key={item.value} className={choice === item.value ? "selected" : ""} onClick={() => answer(item.value)}><span className={`choice-icon ${sideIndex ? "blue" : "orange"}`}><Icon src={`${A}/mindset/game-imgElements${sideIndex ? 6 : 5}.svg`} /></span><strong>{item.label.toUpperCase()}</strong><small>{item.description}</small></button>)}</div></div>;
}

function Logic({ finish, sound, level, items, sessionKey }: { finish: (r: Result) => void; sound: SoundState; level: LevelDefinition; items: LogicItem[]; sessionKey: string }) {
  const deck = useMemo(() => buildRound(items, level.roundSize, sessionKey).map(question => { const correctText = question.options[question.correct]; const options = shuffle(question.options); return { ...question, options, correct: options.indexOf(correctText) }; }), [items, level.roundSize, sessionKey]);
  const [index, setIndex] = useState(0), [correct, setCorrect] = useState(0), [streak, setStreak] = useState(0), [eliminated, setEliminated] = useState<number[]>([]), [locked, setLocked] = useState<number | null>(null);
  const timeLimit = ({ Foundation: 50, Applied: 42, Advanced: 36, Expert: 30 } as Record<string, number>)[level.difficulty] || 42;
  const [timeLeft, setTimeLeft] = useState(timeLimit);
  const q = deck[index];
  const neutralize = (i: number) => { if (!q || locked !== null || eliminated.includes(i)) return; if (i === q.correct) lock(i); else { sound.tone("click"); setEliminated(v => [...v, i]); } };
  const lock = (i: number) => { if (!q || locked !== null) return; setLocked(i); const ok = i === q.correct; sound.tone(ok ? "correct" : "wrong"); if (ok) { setCorrect(v => v + 1); setStreak(v => v + 1); } else setStreak(0); };
  useEffect(() => { if (!q) return; setTimeLeft(timeLimit); const timer = window.setInterval(() => setTimeLeft(value => { if (value <= 1) { window.clearInterval(timer); window.setTimeout(() => lock(-1), 0); return 0; } return value - 1; }), 1000); return () => window.clearInterval(timer); }, [index, timeLimit, Boolean(q)]);
  if (!q) return <EmptyBank />;
  const next = () => { const nextCorrect = correct + (locked === q.correct ? 0 : 0); if (index === deck.length - 1) { const accuracy = Math.round(nextCorrect / deck.length * 100); finish({ win: accuracy >= level.passMark, accuracy, correct: nextCorrect, wrong: deck.length - nextCorrect, score: Math.round((nextCorrect * 120 + streak * 20) * level.multiplier) }); } else { setIndex(v => v + 1); setEliminated([]); setLocked(null); } };
  const incorrect = locked !== null && locked !== q.correct;
  return <div className={`logic-play ${incorrect ? "feedback-wrong" : ""}`}><Hud dark accuracy={index ? Math.round(correct / index * 100) : 0} streak={streak} progress={index + 1} total={deck.length}/><div className="logic-timer"><span>Target window</span><strong>{timeLeft}s</strong><i style={{ width: `${timeLeft / timeLimit * 100}%` }}/></div><div className="play-guide logic-guide"><b>Eliminate, then lock</b><span>Strike weak distractors first. Lock only the strongest standards-based response.</span></div><div className="logic-board"><div className="logic-center"><span className="mission-chip">TACTICAL LOGIC FEED</span><h2>“{q.prompt}”</h2></div>{q.options.map((option, i) => <div key={`${option}-${i}`} className={`logic-option pos-${i} ${eliminated.includes(i) ? "eliminated" : ""}`}><p>{option}</p><div><button className="neutralize" aria-label={`Neutralize ${option}`} onClick={() => neutralize(i)}><Icon src={`${A}/logic/game-imgElements5.svg`} /></button><button className="lock" aria-label={`Lock ${option}`} onClick={() => lock(i)}><Icon src={`${A}/logic/game-imgElements6.svg`} /></button></div></div>)}</div><AnimatePresence>{locked !== null && <motion.aside className="explanation" initial={{ x: 70, opacity: 0 }} animate={{ x: 0, opacity: 1 }}><header>⌑&nbsp; Explanation <button onClick={() => setLocked(null)}>×</button></header><div className={locked === q.correct ? "secured" : "misfire"}>✓<span>{locked === q.correct ? "LOGIC ANCHOR SECURED" : locked === -1 ? "TIME EXPIRED" : "TACTICAL MISFIRE"}</span></div><section><b>Tactical Rationale:</b><p>{q.explanation}</p></section><button className="primary" onClick={next}>⊕&nbsp; Next Sniper Target</button></motion.aside>}</AnimatePresence></div>;
}

type BlueprintZone = { id: string; label: string; displayLabel: string; tone: string; asset?: string };
function Blueprint({ finish, sound, level, items, zones, roundSize, sessionKey }: { finish: (r: Result) => void; sound: SoundState; level: LevelDefinition; items: BlueprintItem[]; zones?: BlueprintZone[]; roundSize?: number; sessionKey: string }) {
  const custom = Boolean(zones?.length);
  const target = Math.min(items.length, roundSize || (custom ? level.roundSize : 14));
  const deck = useMemo(() => buildRound(items, target, sessionKey), [items, target, sessionKey]);
  const [index, setIndex] = useState(0), [correct, setCorrect] = useState(0), [faults, setFaults] = useState(0), [placed, setPlaced] = useState<BlueprintItem["zone"] | null>(null), [dragging, setDragging] = useState(false), [hovered, setHovered] = useState<BlueprintItem["zone"] | null>(null), [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null), [offset, setOffset] = useState({ x: 0, y: 0 }), [showHint, setShowHint] = useState(false);
  const lastPointer = useRef({ x: 0, y: 0 });
  if (!deck.length) return <EmptyBank />;
  const card = deck[index % deck.length];
  const place = (zone: BlueprintItem["zone"]) => {
    if (placed) return;
    setPlaced(zone);
    const ok = zone === card.zone;
    setFeedback(ok ? "correct" : "wrong");
    sound.tone(ok ? "blueprint-correct" : "blueprint-wrong");
    window.setTimeout(() => {
      const nextCorrect = correct + (ok ? 1 : 0);
      const nextFaults = faults + (ok ? 0 : 1);
      const nextIntegrity = Math.max(0, 100 - nextFaults * 15);
      const attempts = nextCorrect + nextFaults;
      if ((custom ? attempts >= target : nextCorrect >= target) || nextIntegrity <= 0) {
        const accuracy = attempts ? Math.round(nextCorrect / attempts * 100) : 0;
        finish({ win: custom ? accuracy >= level.passMark : nextCorrect >= target, accuracy, correct: nextCorrect, wrong: nextFaults, score: Math.max(0, Math.round((nextCorrect * 140 - nextFaults * 20) * level.multiplier)) });
      } else {
        setCorrect(nextCorrect);
        setFaults(nextFaults);
        setIndex(v => v + 1);
        setPlaced(null);
        setFeedback(null);
        setOffset({ x: 0, y: 0 });
        setShowHint(false);
      }
    }, 400);
  };
  const integrity = Math.max(0, 100 - faults * 15);
  const zoneAt = (x: number, y: number) => {
    const target = document.elementsFromPoint(x, y).find(node => (node as HTMLElement).dataset.blueprintZone) as HTMLElement | undefined;
    return target?.dataset.blueprintZone as BlueprintItem["zone"] | undefined;
  };
  const dragCard = <div key={`${card.id}-${index}`} className={`itto-card live-card ${custom ? "ccmp-card" : ""} ${placed ? "placed" : ""} ${feedback ? `feedback-${feedback}` : ""}`} onPointerDown={event => { if (placed) return; event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); lastPointer.current = { x: event.clientX, y: event.clientY }; setDragging(true); setHovered(null); }} onPointerMove={event => { if (!dragging || placed) return; const dx = event.clientX - lastPointer.current.x, dy = event.clientY - lastPointer.current.y; setOffset(value => ({ x: value.x + dx, y: value.y + dy })); lastPointer.current = { x: event.clientX, y: event.clientY }; setHovered(zoneAt(event.clientX, event.clientY) || null); }} onPointerUp={event => { if (!dragging || placed) return; event.currentTarget.releasePointerCapture(event.pointerId); const zone = zoneAt(event.clientX, event.clientY) || hovered; setDragging(false); setHovered(null); if (zone) place(zone); else setOffset({ x: 0, y: 0 }); }} onPointerCancel={event => { if (!dragging || placed) return; event.currentTarget.releasePointerCapture(event.pointerId); setDragging(false); setHovered(null); setOffset({ x: 0, y: 0 }); }} style={{ transform: `translate(${offset.x}px, ${offset.y}px) rotate(${offset.x * .05}deg)`, transition: dragging ? "none" : "transform .4s cubic-bezier(.23, 1, .32, 1), box-shadow .2s ease, opacity .3s ease, background-color .3s ease, border-color .3s ease" }}><span className="scan-overlay"/><small>{custom ? "CHANGE LIFECYCLE COMPONENT" : "ITTO COMPONENT"}</small><h2>{card.name}</h2></div>;
  const defaultZones: BlueprintZone[] = [
    { id: "Inputs", label: "Inputs", displayLabel: "Inputs", tone: "inputs", asset: "login-02.svg" },
    { id: "Outputs", label: "Outputs", displayLabel: "Outputs", tone: "outputs", asset: "file-verified.svg" },
    { id: "Tools", label: "Tools", displayLabel: "Tools & Techniques", tone: "tools", asset: "wrench-01.svg" },
    { id: "Trash", label: "Trash", displayLabel: "Trash", tone: "trash", asset: "delete-02.svg" },
  ];
  const activeZones = zones || defaultZones;
  const hint = custom
    ? `Focus on the lifecycle purpose described in “${card.process}”, then choose the domain that owns that work.`
    : card.zone === "Inputs" ? "This artifact already exists when the process begins."
      : card.zone === "Outputs" ? "This artifact is created or updated by the process."
        : card.zone === "Tools" ? "This is a technique used to perform the process."
          : "This item is not a formal ITTO for the named process.";
  return <div className={`blueprint-live ${custom ? "ccmp-blueprint" : ""} ${feedback === "wrong" ? "screen-flash-red" : ""}`}><div className="blueprint-hud"><div><small>Mastery</small><strong>{correct}/{target}</strong></div><div className="integrity-bar"><small>Integrity <b>{integrity}%</b></small><span><i style={{ width: `${integrity}%`, background: integrity < 35 ? "#ef4444" : integrity < 65 ? "#f97316" : "#22c55e" }} /></span></div><div><small>Faults</small><strong className="faults">{faults}/7</strong></div></div><div className="blueprint-helpbar"><span><b>How to play:</b> Drag the card into its correct bucket.</span><button type="button" onClick={() => setShowHint(value => !value)}>{showHint ? "Hide hint" : "Need a hint?"}</button></div>{showHint && <div className="blueprint-hint"><b>Hint</b><span>{hint}</span></div>}<div className="mission-objective"><small>Mission objective</small><h2>Map the component to the <u>{card.process}</u> flow.</h2></div>{custom ? <div className={`ccmp-build-area ${dragging ? "is-dragging" : ""}`}>{dragCard}<div className="ccmp-drop-grid">{activeZones.map(zone => <DropZone key={zone.id} label={zone.id} displayLabel={zone.displayLabel} asset={zone.asset} tone={zone.tone} hovered={hovered}/>)}</div></div> : <div className={`live-build-area ${dragging ? "is-dragging" : ""}`}><DropZone label="Inputs" asset="login-02.svg" hovered={hovered}/><DropZone label="Outputs" asset="file-verified.svg" hovered={hovered}/>{dragCard}<DropZone label="Tools" displayLabel="Tools & Techniques" asset="wrench-01.svg" hovered={hovered}/><DropZone label="Trash" asset="delete-02.svg" hovered={hovered}/></div>}</div>;
}
function DropZone({ label, displayLabel, asset, tone, hovered }: { label: BlueprintItem["zone"]; displayLabel?: string; asset?: string; tone?: string; hovered: BlueprintItem["zone"] | null }) {
  const zoneTone = tone || label.toLowerCase();
  const assetUrl = asset ? publicAsset(asset.startsWith("/") ? asset : `assets/blueprint-builder/icons/${asset}`) : null;
  return <div data-blueprint-zone={label} className={`drop-zone ${zoneTone} ${hovered === label ? "drop-hover" : ""}`}>{assetUrl ? <span className="zone-icon" style={{ "--zone-icon": `url(${assetUrl})` } as React.CSSProperties}/> : <span className="zone-letter">{displayLabel?.slice(0, 1) || label.slice(0, 1)}</span>}<strong>{displayLabel || label}</strong></div>;
}

const pmpNarrativeTerms: Record<string, string[]> = {
  Conditions: ["Project Charter", "Business Case", "Stakeholder Register", "WBS", "Assumption Log", "Scope Baseline", "Benefits Management Plan", "Risk Register", "Risk Report"],
  Intervention: ["Impact Analysis", "Root Cause Analysis", "Expert Judgment", "Inspection", "Negotiation", "Data Analysis", "Facilitation", "Conflict Management"],
  Results: ["Accepted Deliverables", "Lessons Learned Register", "Work Performance Information", "Work Performance Report", "Change Log", "Quality Report", "Final Report", "Project Archive"],
  Authority: ["Formal Change Control", "Project Sponsor", "Change Control Board", "Escalation Path", "Governance Framework", "Project Management Plan", "Configuration Management Plan", "Agreements"],
};
const ccmpNarrativeTerms: Record<string, string[]> = {
  Evidence: ["Readiness assessment", "Change impact assessment", "Capacity scan", "Stakeholder analysis", "Culture assessment", "Leading indicator", "Adoption measure", "Risk signal"],
  Strategy: ["Communication strategy", "Sponsorship strategy", "Resource strategy", "Stakeholder engagement strategy", "Sustainability strategy", "Measurement strategy", "Learning strategy", "Readiness strategy"],
  Delivery: ["Communication plan", "Learning plan", "Feedback loop", "Sponsor intervention", "Manager coaching", "Controlled adaptation", "Reinforcement routine", "Readiness action"],
  Governance: ["Sponsor", "Decision rights", "Readiness gate", "Change control", "Closure approval", "Benefit owner", "Risk owner", "Ethical escalation"],
};
function Narrative({ finish, sound, level, items, sessionKey }: { finish: (r: Result) => void; sound: SoundState; level: LevelDefinition; items: NarrativeItem[]; sessionKey: string }) {
  const deck = useMemo(() => buildRound(items, level.roundSize, sessionKey), [items, level.roundSize, sessionKey]);
  const [index, setIndex] = useState(0), [correct, setCorrect] = useState(0), [integrity, setIntegrity] = useState(100), [selected, setSelected] = useState<string | null>(null), [dice, setDice] = useState(1), [tokenStep, setTokenStep] = useState(0), [showHint, setShowHint] = useState(false);
  const node = deck[index];
  const bank = node?.quadrant ? ccmpNarrativeTerms : pmpNarrativeTerms;
  const quadrantNames = Object.keys(bank);
  const currentQuadrant = node && quadrantNames.includes(node.quadrant || "") ? node.quadrant! : node ? quadrantNames.find(name => bank[name].some(term => term.toLowerCase() === node.answer.toLowerCase())) || quadrantNames[0] : quadrantNames[0];
  const groups = useMemo(() => quadrantNames.map(name => {
    const terms = shuffle([...bank[name]]).slice(0, 4);
    if (node && name === currentQuadrant && !terms.some(term => term.toLowerCase() === node.answer.toLowerCase())) terms[Math.floor(Math.random() * terms.length)] = node.answer;
    return shuffle([...new Set(terms)]).slice(0, 4);
  }), [index, currentQuadrant, node?.answer]);
  const route = useMemo(() => [
    [5.2, 50], [12.4, 50], [20.1, 50], [27.8, 50], [31, 50],
    [31, 42], [31, 34], [31, 31],
    [38, 31], [46, 31], [54, 31], [62, 31], [69, 31],
    [69, 38], [69, 46], [69, 54], [69, 62], [69, 69],
    [62, 69], [54, 69], [46, 69], [38, 69], [31, 69],
    [31, 62], [31, 54], [31, 46], [31, 42], [27.8, 50], [20.1, 50], [12.4, 50],
  ] as const, []);
  const routePosition = route[tokenStep % route.length];
  if (!node) return <EmptyBank />;
  const choose = (label: string) => { if (selected) return; setSelected(label); const ok = label.toLowerCase() === node.answer.toLowerCase(); sound.tone(ok ? "correct" : "wrong"); if (ok) { const roll = Math.floor(Math.random() * 6) + 1; setDice(roll); setTokenStep(value => value + roll); } window.setTimeout(() => { const nextCorrect = correct + (ok ? 1 : 0); const nextIntegrity = ok ? integrity : Math.max(0, integrity - 15); const accuracy = Math.round(nextCorrect / (index + 1) * 100); if (index === deck.length - 1 || nextIntegrity === 0) finish({ win: accuracy >= level.passMark, accuracy, correct: nextCorrect, wrong: index + 1 - nextCorrect, score: Math.max(0, Math.round((nextCorrect * 150 + nextIntegrity * 2) * level.multiplier)) }); else { setCorrect(nextCorrect); setIntegrity(nextIntegrity); setIndex(v => v + 1); setSelected(null); setShowHint(false); } }, 700); };
  return <div className="narrative-play"><aside className="integrity"><small>INTEGRITY (FAIL AT 0%)</small><strong>{integrity}%</strong><small>STREAK</small><b>X{correct}</b><small>ANCHORS SECURED</small><em>{index} / {deck.length}</em><div className="narrative-mini-guide"><b>How to play</b><span>Find the missing term. Every correct answer rolls the die and advances it around the board.</span></div></aside><section className="circuit-board"><div className="ludo-grid" aria-hidden="true">{Array.from({ length: 121 }, (_, cell) => { const row = Math.floor(cell / 11), col = cell % 11; const corner = (row < 4 || row > 6) && (col < 4 || col > 6); const lane = col === 5 && row < 5 ? " lane-green" : row === 5 && col < 5 ? " lane-blue" : row === 5 && col > 5 ? " lane-orange" : col === 5 && row > 5 ? " lane-purple" : ""; return <i key={cell} className={`ludo-cell${corner ? " corner" : ""}${lane}`}/>; })}</div><CircuitHouse title={quadrantNames[0].toUpperCase()} tone="conditions" icon="game-imgElements4.svg" options={groups[0]} selected={selected} answer={node.answer} choose={choose}/><CircuitHouse title={quadrantNames[1].toUpperCase()} tone="intervention" icon="game-imgElements5.svg" options={groups[1]} selected={selected} answer={node.answer} choose={choose}/><CircuitHouse title={quadrantNames[2].toUpperCase()} tone="results" icon="game-imgElements6.svg" options={groups[2]} selected={selected} answer={node.answer} choose={choose}/><CircuitHouse title={quadrantNames[3].toUpperCase()} tone="authority" icon="game-imgElements7.svg" options={groups[3]} selected={selected} answer={node.answer} choose={choose}/><motion.div className="narrative-die" aria-label={`Die rolled ${dice}. Board position ${tokenStep}.`} animate={{ left: `${routePosition[0]}%`, top: `${routePosition[1]}%`, rotate: tokenStep * 45, scale: [1, 1.12, 1] }} transition={{ left: { duration: .72, ease: [0.22, 1, 0.36, 1] }, top: { duration: .72, ease: [0.22, 1, 0.36, 1] }, rotate: { duration: .72 }, scale: { duration: .42 } }}><Icon src={`${A}/narrative/game-imgGroup.svg`}/><span className="sr-only">Rolled {dice}</span></motion.div><motion.div key={index} className="narrative-card" initial={{ x: "-50%", y: "-50%", scale: .96, opacity: 0 }} animate={{ x: "-50%", y: "-50%", scale: 1, opacity: 1 }}><span className="mission-chip">LOGIC ANCHOR NODE</span><h2>{node.before}<br/><u>{selected || "                         "}</u>.</h2><button className="narrative-hint" onClick={() => setShowHint(value => !value)}>{showHint ? "Hide hint" : "Need a hint?"}</button>{showHint && <p className="narrative-hint-copy">{node.hint || "Look for the term that completes the sentence precisely, not merely one related to the topic."}</p>}</motion.div></section></div>;
}
function CircuitHouse({ title, tone, icon, options, selected, answer, choose }: { title: string; tone: string; icon: string; options: string[]; selected: string | null; answer: string; choose: (s: string) => void }) { return <div className={`circuit-house ${tone}`}><div className="circuit-title"><Icon src={`${A}/narrative/${icon}`}/><small>{title}</small></div>{options.map(option => <button key={option} className={selected === option ? (option.toLowerCase() === answer.toLowerCase() ? "correct" : "wrong") : ""} onClick={() => choose(option)}>{option}</button>)}</div>; }

const resultCopy = {
  mindset: { win: ["MISSION", "COMPLETE"], lose: ["RECALIBRATION", "REQUIRED"], successIcon: "success-imgElements4.svg", failIcon: "failed-imgElements4.svg", ctaWin: "Go Again", ctaLose: "Re-Sprint Mission" },
  logic: { win: ["SNIPER MISSION", "SECURED"], lose: ["RECALIBRATION", "REQUIRED"], successIcon: "success-imgElements5.svg", failIcon: "result-alt-imgElements5.svg", ctaWin: "Finish Duel", ctaLose: "Reattempt" },
  blueprint: { win: ["STRUCTURE", "VERIFIED"], lose: ["BUILD", "COLLAPSED"], successIcon: "win-imgElements4.svg", failIcon: "lost-imgElements4.svg", ctaWin: "Advance to Level 2", ctaLose: "Restart Forge" },
  narrative: { win: ["TRACE SECURED", ""], lose: ["SYSTEM FAILURE", ""], successIcon: "win-imgElements4.svg", failIcon: "lose-imgElements4.svg", ctaWin: "Re-Initialize", ctaLose: "Re-Initialize" },
};
function LevelConfetti() { return <div className="level-confetti" aria-hidden="true">{Array.from({ length: 34 }, (_, index) => <i key={index} style={{ "--i": index } as React.CSSProperties}/>)}</div>; }
function ResultScreen({ game, course, result, level, highScore, onExit, onAgain, onNext, sound }: { game: GameId; course: CoursePack; result: Result; level: LevelDefinition; highScore: number; onExit: () => void; onAgain: () => void; onNext: () => void; sound: SoundState }) {
  const copy = resultCopy[game], state = result.win ? "win" : "lose";
  useEffect(() => { sound.tone(result.win ? "win" : "wrong"); }, []);
  if (game === "blueprint") return <div className={`result-card blueprint-live-result ${state}`}>{result.win && <LevelConfetti/>}<div className="result-icon"><Icon src={`${A}/blueprint/${result.win ? copy.successIcon : copy.failIcon}`} /></div><h1>{result.win ? "MISSION COMPLETE" : "RECALIBRATION REQUIRED"}</h1><p>{result.win ? (course.id === "ccmp" ? "Lifecycle mapping secured. Your CCMP domain judgment is ready for the next rank." : "Blueprint integrity secured. Your ITTO mapping is ready for the next build.") : (course.id === "ccmp" ? "The lifecycle map needs another pass. Recheck the purpose of each domain." : "The structure needs another pass. Review the ITTO flow and re-sprint the mission.")}</p><div className="result-stats"><div><small>PRECISION ACCURACY</small><strong>{result.accuracy}%</strong><em>{result.correct} OF {result.correct + result.wrong} VERIFIED</em></div><div><small>READINESS BOOST</small><strong className={result.win ? "green" : "red"}>{result.win ? "+0.2%" : "+0.0%"}</strong><em>{result.win ? "EVIDENCE RECORDED" : "NO BOOST AWARDED"}</em></div></div><div className="result-actions"><button className="secondary" onClick={onExit}>←&nbsp;&nbsp; Go Back</button>{!result.win && <button className="secondary" onClick={onAgain}>Re-Sprint Mission</button>}<button className="primary" onClick={result.win ? onNext : onAgain}>{result.win ? "Finish" : "Try Again"}&nbsp;&nbsp; →</button></div></div>;
  const narrative = game === "narrative";
  return <div className={`result-card ${state} ${game}`}>{result.win && <LevelConfetti/>}<div className="result-icon"><Icon src={`${A}/${game}/${result.win ? copy.successIcon : copy.failIcon}`} /></div><h1>{(result.win ? copy.win : copy.lose)[0]} <span>{(result.win ? copy.win : copy.lose)[1]}</span></h1>{narrative && <p>{result.win ? "Narrative circuit fully restored. The Specialist has reached the Neural Core." : "Neural pathway corruption detected. The logic anchors have failed to hold."}</p>}<div className="result-stats"><div><small>LEVEL SCORE</small><strong>{result.score.toLocaleString()}</strong><em>{level.multiplier}X MULTIPLIER</em></div><div className={game === "logic" ? "black" : ""}><small>HIGH SCORE</small><strong>{highScore.toLocaleString()}</strong><em>{result.accuracy}% ACCURACY</em></div></div><div className="result-actions"><button className="secondary" onClick={onExit}>←&nbsp;&nbsp; Exit to Dashboard</button><button className="secondary" onClick={onAgain}>Retry level</button><button className="primary" onClick={result.win ? onNext : onAgain}>{result.win ? "Continue" : copy.ctaLose}&nbsp;&nbsp; →</button></div></div>;
}

function EmptyBank() { return <div className="empty-bank"><strong>No content in this level yet.</strong><p>Add content in the CertSprints Content Bank, then return to the game.</p></div>; }

const gameLabels: Record<GameId, string> = { mindset: "Mindset Sprint", logic: "Logic Sniper", blueprint: "Blueprint Builder", narrative: "Narrative Quest" };
export function ContentManager({ course, onSave, onReset }: { course: CoursePack; onSave: (pack: CoursePack) => void; onReset: () => void }) {
  const [draft, setDraft] = useState(() => structuredClone(course));
  const [packs, setPacks] = useState<CoursePack[]>(() => loadCoursePacks());
  const [courseMenu, setCourseMenu] = useState(false);
  const [game, setGame] = useState<GameId>("mindset");
  const [levelId, setLevelId] = useState(course.levels[0].id);
  const [selected, setSelected] = useState(0);
  const [notice, setNotice] = useState("");
  const items = draft.games[game].levels[levelId] || [];
  const active = items[selected];
  const commit = (next: CoursePack, message = "Draft updated") => { setDraft(next); const nextPacks = packs.some(pack => pack.id === next.id) ? packs.map(pack => pack.id === next.id ? next : pack) : [...packs, next]; setPacks(nextPacks); saveCoursePacks(nextPacks); setNotice(message); window.setTimeout(() => setNotice(""), 1600); };
  const selectCourse = (next: CoursePack) => { setDraft(structuredClone(next)); setLevelId(next.levels[0].id); setSelected(0); setCourseMenu(false); setNotice(`Viewing ${next.name}`); };
  const addCourse = () => { const next = createBlankCoursePack(`Untitled certification course ${packs.length + 1}`); const nextPacks = [...packs, next]; setPacks(nextPacks); saveCoursePacks(nextPacks); selectCourse(next); };
  const updateLevel = (field: keyof LevelDefinition, value: string | number) => { const next = structuredClone(draft); const level = next.levels.find(x => x.id === levelId)!; (level as unknown as Record<string, string | number>)[field] = value; commit(next); };
  const updateItem = (field: string, value: string | string[] | number) => { if (!active) return; const next = structuredClone(draft); (next.games[game].levels[levelId][selected] as unknown as Record<string, unknown>)[field] = value; commit(next); };
  const addItem = () => { const next = structuredClone(draft); const id = `${game}-${Date.now()}`; const templates: Record<GameId, GameItem> = {
    mindset: { id, prompt: "New situational prompt", answer: draft.gameConfig?.mindsetChoices?.[0]?.value || "assessment", context: "Decision practice" },
    logic: { id, prompt: "New decision scenario", options: ["Option A", "Option B", "Option C", "Option D"], correct: 0, explanation: "Explain why this is the strongest response." },
    blueprint: { id, name: "New framework component", zone: draft.gameConfig?.blueprintZones?.[0]?.id || "Inputs", process: "Target process" },
    narrative: { id, before: "Complete this project narrative with the correct term", answer: "Correct term", options: ["Correct term", "Distractor 1", "Distractor 2", "Distractor 3"] },
  };
  next.games[game].levels[levelId].push(templates[game]); setSelected(next.games[game].levels[levelId].length - 1); commit(next, "Item added"); };
  const removeItem = () => { if (!active) return; const next = structuredClone(draft); next.games[game].levels[levelId].splice(selected, 1); setSelected(Math.max(0, selected - 1)); commit(next, "Item removed"); };
  const exportPack = () => { const blob = new Blob([JSON.stringify(draft, null, 2)], { type: "application/json" }); const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = `${draft.id}-game-content.json`; anchor.click(); URL.revokeObjectURL(url); };
  const importPack = async (file?: File) => { if (!file) return; try { const next = JSON.parse(await file.text()) as CoursePack; if (!next.games || !next.levels) throw new Error(); commit(next, "Course pack imported"); } catch { setNotice("That file is not a valid course pack"); } };
  return <div className="cms-shell">
    <header className="cms-top"><div className="cms-brand"><img src={`${A}/catalog/catalog-img2214726694608.svg`} alt="CertSprints"/><span>Game Studio</span></div><div className="cms-actions"><label className="secondary import-button">Import<input type="file" accept="application/json" onChange={event => importPack(event.target.files?.[0])}/></label><button className="secondary" onClick={exportPack}>Export</button><button className="primary" onClick={() => { onSave(draft); saveCoursePacks(packs.map(pack => pack.id === draft.id ? draft : pack)); setNotice("Changes published in this browser"); }}>Publish changes</button></div></header>
    <div className="cms-layout"><aside className="cms-sidebar"><div className="cms-sidebar-title"><small>Workspace</small><strong>Content bank</strong></div><div className="course-picker"><label>Certification course</label><button className="course-picker-trigger" aria-expanded={courseMenu} onClick={() => setCourseMenu(value => !value)}><span><small>{draft.shortName || "COURSE"}</small><strong>{draft.name}</strong></span><svg className={`course-chevron ${courseMenu ? "open" : ""}`} viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M5 7.5 10 12.5l5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg></button>{courseMenu && <div className="course-picker-menu">{packs.map(pack => <button key={pack.id} className={pack.id === draft.id ? "active" : ""} onClick={() => selectCourse(pack)}><span>{pack.shortName || "COURSE"}</span><strong>{pack.name}</strong>{pack.id === draft.id && <b>✓</b>}</button>)}<button className="add-course-option" onClick={addCourse}><span>＋</span><strong>Add new course</strong></button></div>}</div><div className="sidebar-section-label">Games</div><nav>{(Object.keys(gameLabels) as GameId[]).map((id, index) => <button key={id} className={game === id ? "active" : ""} onClick={() => { setGame(id); setSelected(0); }}><span className="cms-game-icon"><Icon src={`${A}/catalog/catalog-imgElements${catalogIcons[index]}.svg`} /></span><strong>{gameLabels[id]}</strong><em>{Object.values(draft.games[id].levels).reduce((sum, bank) => sum + bank.length, 0)}</em></button>)}</nav><div className="cms-sidebar-tools"><button onClick={() => { onReset(); resetCoursePack(); const starters = getStarterCoursePacks(); setPacks(starters); setDraft(starters[0]); }}>↻ <span>Restore starter content</span></button></div></aside>
      <main className="cms-main"><section className="cms-heading"><div><small>{draft.name}</small><h2>{gameLabels[game]}</h2><p>Edit difficulty rules and the question bank used to build each shuffled game session.</p></div>{notice && <span className="cms-notice">{notice}</span>}</section><div className="cms-levels">{draft.levels.map((level, index) => <button key={level.id} className={levelId === level.id ? "active" : ""} onClick={() => { setLevelId(level.id); setSelected(0); }}><span>Level {index + 1}</span><strong>{level.name}</strong><small>{draft.games[game].levels[level.id]?.length || 0} items</small></button>)}</div><section className="level-settings"><label>Level name<input value={draft.levels.find(x => x.id === levelId)?.name || ""} onChange={event => updateLevel("name", event.target.value)}/></label><label>Pass mark<input type="number" min="1" max="100" value={draft.levels.find(x => x.id === levelId)?.passMark || 70} onChange={event => updateLevel("passMark", Number(event.target.value))}/></label><label>Round size<input type="number" min="1" value={draft.levels.find(x => x.id === levelId)?.roundSize || 8} onChange={event => updateLevel("roundSize", Number(event.target.value))}/></label><label>Score multiplier<input type="number" min="1" step="0.5" value={draft.levels.find(x => x.id === levelId)?.multiplier || 1} onChange={event => updateLevel("multiplier", Number(event.target.value))}/></label></section><section className="cms-content"><div className="content-list"><header><strong>Content bank</strong><button onClick={addItem}>+ Add item</button></header>{items.map((item, index) => <button key={item.id} className={selected === index ? "active" : ""} onClick={() => setSelected(index)}><span>{String(index + 1).padStart(2, "0")}</span><strong>{itemTitle(item)}</strong><small>{itemMeta(game, item)}</small></button>)}</div><div className="content-editor">{active ? <><header><div><small>Item {selected + 1}</small><h3>Edit content</h3></div><button onClick={removeItem}>Delete</button></header><ItemEditor game={game} course={draft} item={active} update={updateItem}/></> : <EmptyBank />}</div></section></main>
    </div>
  </div>;
}

function itemTitle(item: GameItem) { if ("prompt" in item) return item.prompt; if ("name" in item) return item.name; return item.before; }
function itemMeta(game: GameId, item: GameItem) { if (game === "mindset") return (item as MindsetItem).answer; if (game === "logic") return "4 response options"; if (game === "blueprint") return (item as BlueprintItem).zone; return (item as NarrativeItem).answer; }
function ItemEditor({ game, course, item, update }: { game: GameId; course: CoursePack; item: GameItem; update: (field: string, value: string | string[] | number) => void }) {
  if (game === "mindset") { const value = item as MindsetItem; const choices = course.gameConfig?.mindsetChoices || [{ value: "assessment", label: "Assessment" }, { value: "action", label: "Action" }]; return <div className="editor-fields"><label>Situational prompt<textarea value={value.prompt} onChange={event => update("prompt", event.target.value)}/></label><label>Correct classification<select value={value.answer} onChange={event => update("answer", event.target.value)}>{choices.map(choice => <option key={choice.value} value={choice.value}>{choice.label}</option>)}</select></label><label>Context label<input value={value.context} onChange={event => update("context", event.target.value)}/></label></div>; }
  if (game === "logic") { const value = item as LogicItem; return <div className="editor-fields"><label>Scenario prompt<textarea value={value.prompt} onChange={event => update("prompt", event.target.value)}/></label>{value.options.map((option, index) => <label key={index}>Option {index + 1}<input value={option} onChange={event => update("options", value.options.map((old, optionIndex) => optionIndex === index ? event.target.value : old))}/></label>)}<label>Correct option<select value={value.correct} onChange={event => update("correct", Number(event.target.value))}>{value.options.map((option, index) => <option key={index} value={index}>{index + 1}. {option}</option>)}</select></label><label>Explanation<textarea value={value.explanation} onChange={event => update("explanation", event.target.value)}/></label></div>; }
  if (game === "blueprint") { const value = item as BlueprintItem; const zones = course.gameConfig?.blueprintZones?.map(zone => zone.id) || ["Inputs", "Tools", "Outputs", "Trash"]; return <div className="editor-fields"><label>Framework component<input value={value.name} onChange={event => update("name", event.target.value)}/></label><label>Correct blueprint zone<select value={value.zone} onChange={event => update("zone", event.target.value)}>{zones.map(zone => <option key={zone}>{zone}</option>)}</select></label><label>Target process<input value={value.process} onChange={event => update("process", event.target.value)}/></label></div>; }
  const value = item as NarrativeItem; return <div className="editor-fields"><label>Narrative setup<textarea value={value.before} onChange={event => update("before", event.target.value)}/></label>{value.options.map((option, index) => <label key={index}>Term {index + 1}<input value={option} onChange={event => { const options = value.options.map((old, optionIndex) => optionIndex === index ? event.target.value : old); update("options", options); if (oldMatches(value.answer, option)) update("answer", event.target.value); }}/></label>)}<label>Correct term<select value={value.answer} onChange={event => update("answer", event.target.value)}>{value.options.map(option => <option key={option}>{option}</option>)}</select></label></div>;
}
function oldMatches(answer: string, option: string) { return answer === option; }
