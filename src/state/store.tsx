import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { load, save } from './storage';
import { ReviewItem, newItem, review as srsReview, dayKey } from '../../lib/srs';

export interface MistakeEntry {
  id: string;
  moduleId: string;
  challengeId: string;
  topic: string;
  wrong: string;
  correct: string;
  why: string;
  createdAt: number;
  srs: ReviewItem;
}

export interface ExamResult { id: string; at: number; kind: 'timed' | 'mock'; score: number; max: number; perTopic: Record<string, { got: number; max: number }> }

export interface Settings { haptics: boolean; sounds: boolean; reminders: boolean; reminderHour: number }

export interface AppState {
  stars: number;
  solved: Record<string, { at: number; usedSolution: boolean; attempts: number }>; // key: moduleId/challengeId
  lessonsDone: Record<string, boolean>; // moduleId/topicId
  modulesUnlocked: Record<string, boolean>;
  proofsDone: Record<string, { modes: string[] }>;
  notebook: MistakeEntry[];
  practiceDays: string[];
  exams: ExamResult[];
  flashcards: Record<string, { right: number; wrong: number; last: number }>;
  settings: Settings;
  onboarded: boolean;
}

const DEFAULT: AppState = {
  stars: 5,
  solved: {},
  lessonsDone: {},
  modulesUnlocked: { language: true },
  proofsDone: {},
  notebook: [],
  practiceDays: [],
  exams: [],
  flashcards: {},
  settings: { haptics: true, sounds: true, reminders: false, reminderHour: 18 },
  onboarded: false,
};

const KEY = 'calculus-gym-state-v1';

interface Store {
  state: AppState;
  ready: boolean;
  update: (fn: (s: AppState) => AppState) => void;
  markSolved: (moduleId: string, challengeId: string, usedSolution: boolean) => void;
  spendStar: () => boolean;
  addStars: (n: number) => void;
  addMistake: (m: Omit<MistakeEntry, 'id' | 'createdAt' | 'srs'>) => void;
  reviewMistake: (id: string, correct: boolean) => void;
  removeMistake: (id: string) => void;
  markLesson: (moduleId: string, topicId: string) => void;
  unlockModule: (moduleId: string) => void;
  markProof: (proofId: string, mode: string) => void;
  recordExam: (r: Omit<ExamResult, 'id' | 'at'>) => void;
  recordFlashcard: (id: string, right: boolean) => void;
  setSettings: (s: Partial<Settings>) => void;
  practiced: () => void;
  reset: () => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(DEFAULT);
  const [ready, setReady] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    load(KEY, DEFAULT).then((s) => {
      setState({ ...DEFAULT, ...s, settings: { ...DEFAULT.settings, ...s.settings } });
      setReady(true);
    });
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => save(KEY, state), 300);
  }, [state, ready]);

  const update = useCallback((fn: (s: AppState) => AppState) => setState((s) => fn(s)), []);

  const store = useMemo<Store>(() => {
    const practicedFn = (s: AppState): AppState => {
      const k = dayKey();
      return s.practiceDays.includes(k) ? s : { ...s, practiceDays: [...s.practiceDays.slice(-120), k] };
    };
    return {
      state,
      ready,
      update,
      markSolved: (moduleId, challengeId, usedSolution) =>
        update((s) => {
          const key = `${moduleId}/${challengeId}`;
          const prev = s.solved[key];
          const firstTime = !prev;
          const reward = firstTime && !usedSolution ? 1 : 0;
          return practicedFn({ ...s, stars: s.stars + reward, solved: { ...s.solved, [key]: { at: Date.now(), usedSolution: (prev?.usedSolution ?? false) || usedSolution, attempts: (prev?.attempts ?? 0) + 1 } } });
        }),
      spendStar: () => {
        if (state.stars <= 0) return false;
        update((s) => ({ ...s, stars: Math.max(0, s.stars - 1) }));
        return true;
      },
      addStars: (n) => update((s) => ({ ...s, stars: s.stars + n })),
      addMistake: (m) =>
        update((s) => {
          // one entry per challenge: refresh it instead of piling up duplicates
          const existing = s.notebook.find((e) => e.challengeId === m.challengeId && e.moduleId === m.moduleId);
          const id = existing?.id ?? `${m.moduleId}/${m.challengeId}/${Date.now()}`;
          const entry: MistakeEntry = { ...m, id, createdAt: Date.now(), srs: newItem(id) };
          return practicedFn({ ...s, notebook: [entry, ...s.notebook.filter((e) => e.id !== id)] });
        }),
      reviewMistake: (id, correct) =>
        update((s) => practicedFn({ ...s, notebook: s.notebook.map((e) => (e.id === id ? { ...e, srs: srsReview(e.srs, correct) } : e)) })),
      removeMistake: (id) => update((s) => ({ ...s, notebook: s.notebook.filter((e) => e.id !== id) })),
      markLesson: (moduleId, topicId) => update((s) => practicedFn({ ...s, lessonsDone: { ...s.lessonsDone, [`${moduleId}/${topicId}`]: true } })),
      unlockModule: (moduleId) => update((s) => ({ ...s, modulesUnlocked: { ...s.modulesUnlocked, [moduleId]: true } })),
      markProof: (proofId, mode) =>
        update((s) => {
          const prev = s.proofsDone[proofId]?.modes ?? [];
          return practicedFn({ ...s, proofsDone: { ...s.proofsDone, [proofId]: { modes: prev.includes(mode) ? prev : [...prev, mode] } } });
        }),
      recordExam: (r) => update((s) => practicedFn({ ...s, exams: [...s.exams.slice(-30), { ...r, id: String(Date.now()), at: Date.now() }] })),
      recordFlashcard: (id, right) =>
        update((s) => {
          const prev = s.flashcards[id] ?? { right: 0, wrong: 0, last: 0 };
          return practicedFn({ ...s, flashcards: { ...s.flashcards, [id]: { right: prev.right + (right ? 1 : 0), wrong: prev.wrong + (right ? 0 : 1), last: Date.now() } } });
        }),
      setSettings: (p) => update((s) => ({ ...s, settings: { ...s.settings, ...p } })),
      practiced: () => update(practicedFn),
      reset: () => setState(DEFAULT),
    };
  }, [state, ready, update]);

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore outside StoreProvider');
  return s;
}
