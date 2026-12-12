import type { SeriesKey } from '../lib/series';
import type { OdeSpec } from '../lib/ode';
import type { Proof } from '../lib/proofs';

/** Rich text: prose with $inline$ and $$display$$ LaTeX and **bold**. */
export type Rich = string;

export type WidgetName =
  | 'epsN' | 'epsDelta' | 'bisection' | 'riemann' | 'secant' | 'accumulate' | 'taylor' | 'partialSums' | 'graph' | 'supinf' | 'counterexample' | 'mvt' | 'tube';

export interface LessonPage {
  kind: 'analogy' | 'formal' | 'example' | 'yourTurn';
  title: string;
  body: Rich;
  widget?: { name: WidgetName; params?: Record<string, string | number> };
  /** "your turn" pages embed a challenge */
  challenge?: Challenge;
}

export interface LessonTopic { id: string; title: string; pages: LessonPage[] }

interface ChallengeBase {
  id: string;
  title: string;
  prompt: Rich;
  hints: [Rich, Rich, Rich]; // nudge, bigger hint, near-solution
  solution: Rich;
  examTip: Rich; // what to write in the exam
  /** shown in the notebook as "why" if the student gets it wrong */
  why?: string;
  /** credits in a mock exam (default 2) */
  points?: number;
  exam?: boolean; // eligible for timed sets / mock exam
}

export type Challenge = ChallengeBase & (
  | { type: 'expr'; answer: string; vars?: string[]; integerVars?: string[]; check?: 'equal' | 'antiderivative'; integrand?: string; diagnose?: { kind: 'derivative'; f: string } | { kind: 'integral'; integrand: string }; answerLabel?: string }
  | { type: 'number'; answer: string; answerLabel?: string }
  | { type: 'limit'; f: string; at: string; answer: string; side?: 'left' | 'right' | 'both'; form?: '0/0' | 'inf/inf' | '1^inf' | '0*inf' | 'inf-inf' }
  | { type: 'choice'; options: Rich[]; correct: number; explain?: Rich[] }
  | { type: 'multi'; options: Rich[]; correct: number[] }
  | { type: 'set'; answer: string }
  | { type: 'supinf'; answers: { sup: string; inf: string; max: string; min: string } }
  | { type: 'series'; key: SeriesKey; detailAnswer?: string; detailLabel?: string }
  | { type: 'radius'; radius: string; interval: string }
  | { type: 'epsdelta'; f: string; a: number; L: number; mode: 'delta' | 'N'; eps: number[] }
  | { type: 'proof'; proofId: string }
  | { type: 'truefalse'; isTrue: boolean; statementId?: string; explanation: Rich }
  | { type: 'sketch'; f: string; window: [number, number] }
  | { type: 'ode'; spec: OdeSpec; reference: string }
  | { type: 'text'; keyPhrases: string[][]; model: Rich }
  | { type: 'technique'; integrand: string; technique: 'basic' | 'substitution' | 'parts' | 'partial-fractions' }
);

export type ChallengeType = Challenge['type'];

export interface Flashcard {
  id: string;
  kind: 'definition' | 'theorem';
  name: string;
  statement: Rich;
  hypotheses?: string[]; // what the exam loves to drop
  keyPhrases: string[][]; // for the "state it exactly" drill
  source: string;
}

export interface Formula { title: string; latex: string }

export interface Module {
  id: string;
  number: number;
  title: string;
  short: string;
  lecture: string; // which lecture chapter
  summary: Rich; // what this module is about, in one friendly paragraph
  topics: LessonTopic[];
  remember: { prompt: Rich; answer: Rich };
  stuck: { visual: Rich; algebraic: Rich };
  challenges: Challenge[];
  proofs: Proof[];
  flashcards: Flashcard[];
  formulas: Formula[];
  placeholder?: boolean;
}
