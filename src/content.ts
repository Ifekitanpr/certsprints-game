import { type GameId } from "./data";
import { ccmpCoursePack } from "./ccmp-content";
import { pmpCoursePack } from "./pmp-content";

export type LevelDefinition = {
  id: string;
  name: string;
  difficulty: "Foundation" | "Applied" | "Advanced" | "Expert";
  multiplier: number;
  passMark: number;
  roundSize: number;
};

export type MindsetItem = { id: string; prompt: string; answer: string; context: string };
export type LogicItem = { id: string; prompt: string; options: string[]; correct: number; explanation: string };
export type BlueprintItem = { id: string; name: string; zone: string; process: string };
export type NarrativeItem = { id: string; before: string; answer: string; options: string[]; quadrant?: string; hint?: string };
export type GameItem = MindsetItem | LogicItem | BlueprintItem | NarrativeItem;
export type GameContent = { levels: Record<string, GameItem[]> };
export type CoursePack = {
  id: string;
  contentVersion?: number;
  name: string;
  shortName: string;
  levels: LevelDefinition[];
  games: Record<GameId, GameContent>;
  gameConfig?: {
    mindsetChoices?: Array<{ value: string; label: string; description: string }>;
    blueprintZones?: Array<{ id: string; label: string; displayLabel: string; tone: string; asset?: string }>;
    blueprintRoundSizes?: Record<string, number>;
  };
};

const levels: LevelDefinition[] = [
  { id: "foundation", name: "Foundation", difficulty: "Foundation", multiplier: 1, passMark: 65, roundSize: 8 },
  { id: "applied", name: "Applied", difficulty: "Applied", multiplier: 1.5, passMark: 70, roundSize: 10 },
  { id: "advanced", name: "Advanced", difficulty: "Advanced", multiplier: 2, passMark: 75, roundSize: 12 },
  { id: "expert", name: "Expert", difficulty: "Expert", multiplier: 3, passMark: 80, roundSize: 14 },
];

export const defaultCoursePack: CoursePack = ccmpCoursePack;

export type GameProgress = { unlockedLevel: number; highScores: Record<string, number>; lifetimeScore: number };
export type ProgressStore = Record<GameId, GameProgress>;

const CONTENT_KEY = "certsprints-game-content-v1";
const CONTENT_LIBRARY_KEY = "certsprints-game-course-library-v1";
const ACTIVE_COURSE_KEY = "certsprints-game-active-course-v1";
const PROGRESS_KEY = "certsprints-game-progress-v1";
const RECENT_KEY = "certsprints-game-recent-v1";
const freshProgress = (): ProgressStore => ({
  mindset: { unlockedLevel: 0, highScores: {}, lifetimeScore: 0 },
  logic: { unlockedLevel: 0, highScores: {}, lifetimeScore: 0 },
  blueprint: { unlockedLevel: 0, highScores: {}, lifetimeScore: 0 },
  narrative: { unlockedLevel: 0, highScores: {}, lifetimeScore: 0 },
});

export function loadCoursePack(): CoursePack {
  try {
    const saved = localStorage.getItem(CONTENT_KEY);
    const parsed = saved ? JSON.parse(saved) as CoursePack : null;
    const valid = parsed && Array.isArray(parsed.levels) && parsed.levels.length > 0 && parsed.games && (["mindset", "logic", "blueprint", "narrative"] as GameId[]).every(game => parsed.games[game]?.levels);
    if (!valid) return structuredClone(defaultCoursePack);
    if (parsed.id === defaultCoursePack.id && (parsed.contentVersion || 0) < (defaultCoursePack.contentVersion || 0)) return structuredClone(defaultCoursePack);
    return parsed;
  } catch {
    return structuredClone(defaultCoursePack);
  }
}

export function saveCoursePack(pack: CoursePack) {
  localStorage.setItem(CONTENT_KEY, JSON.stringify(pack));
}

export function loadCoursePacks(): CoursePack[] {
  try {
    const saved = localStorage.getItem(CONTENT_LIBRARY_KEY);
    const parsed = saved ? JSON.parse(saved) as CoursePack[] : [];
    const valid = parsed.filter(pack => pack?.id && pack?.games && Array.isArray(pack.levels));
    const active = loadCoursePack();
    const builtIns = [structuredClone(ccmpCoursePack), structuredClone(pmpCoursePack)];
    const withSaved = builtIns.map(pack => {
      const savedPack = valid.find(candidate => candidate.id === pack.id);
      if (!savedPack) return pack;
      return (savedPack.contentVersion || 0) >= (pack.contentVersion || 0) ? savedPack : pack;
    });
    valid.forEach(pack => { if (!withSaved.some(existing => existing.id === pack.id)) withSaved.push(pack); });
    const merged = withSaved.map(pack => pack.id === active.id ? active : pack);
    if (!merged.some(pack => pack.id === active.id)) merged.unshift(active);
    return merged;
  } catch {
    return [loadCoursePack()];
  }
}

export function saveCoursePacks(packs: CoursePack[]) {
  localStorage.setItem(CONTENT_LIBRARY_KEY, JSON.stringify(packs));
}

export function loadActiveCourseId() {
  return localStorage.getItem(ACTIVE_COURSE_KEY) || "ccmp";
}

export function saveActiveCourseId(courseId: string) {
  localStorage.setItem(ACTIVE_COURSE_KEY, courseId);
}

export function resetCoursePack() {
  localStorage.removeItem(CONTENT_KEY);
  localStorage.removeItem(CONTENT_LIBRARY_KEY);
  return structuredClone(defaultCoursePack);
}

export function getStarterCoursePacks() {
  return [structuredClone(ccmpCoursePack), structuredClone(pmpCoursePack)];
}

export function createBlankCoursePack(name = "New certification course"): CoursePack {
  const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || `course-${Date.now()}`;
  return {
    id,
    name,
    shortName: "NEW",
    levels: structuredClone(levels),
    games: {
      mindset: { levels: Object.fromEntries(levels.map(level => [level.id, []])) },
      logic: { levels: Object.fromEntries(levels.map(level => [level.id, []])) },
      blueprint: { levels: Object.fromEntries(levels.map(level => [level.id, []])) },
      narrative: { levels: Object.fromEntries(levels.map(level => [level.id, []])) },
    },
  };
}

export function loadProgress(courseId = "pmp"): ProgressStore {
  try {
    const saved = localStorage.getItem(`${PROGRESS_KEY}:${courseId}`);
    const parsed = saved ? JSON.parse(saved) as Partial<ProgressStore> : null;
    const base = freshProgress();
    if (!parsed) return base;
    (Object.keys(base) as GameId[]).forEach(game => {
      const value = parsed[game];
      if (value && typeof value.unlockedLevel === "number") base[game] = { unlockedLevel: value.unlockedLevel, highScores: value.highScores || {}, lifetimeScore: value.lifetimeScore || 0 };
    });
    return base;
  } catch {
    return freshProgress();
  }
}

export function saveProgress(progress: ProgressStore, courseId = "pmp") {
  localStorage.setItem(`${PROGRESS_KEY}:${courseId}`, JSON.stringify(progress));
}

export function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const target = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[target]] = [copy[target], copy[index]];
  }
  return copy;
}

export function buildRound<T extends { id?: string }>(items: readonly T[], count: number, historyKey?: string): T[] {
  if (!items.length) return [];
  let pool = [...items];
  if (historyKey) {
    try {
      const history = JSON.parse(localStorage.getItem(RECENT_KEY) || "{}") as Record<string, string[]>;
      const recent = new Set(history[historyKey] || []);
      const unseen = pool.filter(item => !item.id || !recent.has(item.id));
      if (unseen.length >= Math.min(count, pool.length)) pool = unseen;
      const picked: T[] = [];
      while (picked.length < count) picked.push(...shuffle(pool));
      const round = picked.slice(0, count);
      const ids = round.map(item => item.id).filter(Boolean) as string[];
      const historyLimit = Math.max(0, Math.min(items.length - Math.min(count, items.length), count * 4));
      history[historyKey] = historyLimit ? [...ids, ...(history[historyKey] || [])].slice(0, historyLimit) : [];
      localStorage.setItem(RECENT_KEY, JSON.stringify(history));
      return round;
    } catch {
      pool = [...items];
    }
  }
  const round: T[] = [];
  while (round.length < count) round.push(...shuffle(pool));
  return round.slice(0, count);
}
