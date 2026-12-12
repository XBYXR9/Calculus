import { tryParse } from './expr/parser';
import { compareNodes } from './checker';

/** Data model for the proof builder. Content files fill these in. */
export interface ProofStep {
  id: string;
  text: string; // LaTeX-capable line; blanks are written as [[blankId]]
  justification?: string; // id of the correct justification option
}

export interface ProofBlank { id: string; accepted: string[]; kind: 'text' | 'math'; placeholder?: string; options?: string[] }

export interface Proof {
  id: string;
  title: string;
  statement: string; // what is proved (LaTeX allowed)
  source: string; // e.g. "Thm 4.12 (iv), lecture ch. 4"
  moduleId: string;
  idea: string; // the one-sentence proof idea
  steps: ProofStep[]; // in correct order
  blanks: ProofBlank[];
  justifications: { id: string; label: string }[]; // option pool
  examTemplate: string; // what to write in the exam
  keyPhrases?: string[][]; // for free-text reproduction: each group = alternatives, all groups needed
}

export interface OrderGrade { correct: boolean; firstWrong: number | null; inPlace: number; message: string }

/** Grade an ordering of step ids. Accepts alternative valid orders when steps are marked as swappable. */
export function gradeOrder(proof: Proof, order: string[], swappable: [string, string][] = []): OrderGrade {
  const target = proof.steps.map((s) => s.id);
  let firstWrong: number | null = null;
  let inPlace = 0;
  for (let i = 0; i < target.length; i++) {
    const ok = order[i] === target[i] || swappable.some(([a, b]) => (order[i] === a && target[i] === b) || (order[i] === b && target[i] === a));
    if (ok) inPlace++;
    else if (firstWrong === null) firstWrong = i;
  }
  const correct = firstWrong === null;
  return {
    correct,
    firstWrong,
    inPlace,
    message: correct ? 'Perfect order!' : `${inPlace} of ${target.length} steps are in the right place. Line ${firstWrong! + 1} is the first that does not follow yet.`,
  };
}

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, '').replace(/[\\{}]/g, '').replace(/varepsilon|epsilon|eps/g, 'ε').replace(/delta/g, 'δ').replace(/<=/g, '≤').replace(/>=/g, '≥');

export function gradeBlank(blank: ProofBlank, answer: string): boolean {
  if (!answer.trim()) return false;
  if (blank.accepted.some((a) => norm(a) === norm(answer))) return true;
  if (blank.kind === 'math') {
    const u = tryParse(answer.replace(/ε/g, 'eps').replace(/δ/g, 'delta'));
    if (!u.ok) return false;
    return blank.accepted.some((a) => {
      const r = tryParse(a.replace(/ε/g, 'eps').replace(/δ/g, 'delta'));
      if (!r.ok) return false;
      try {
        return compareNodes(u.node, r.node, { domain: [0.01, 3] }).ok;
      } catch {
        return false;
      }
    });
  }
  return false;
}

export function gradeJustifications(proof: Proof, picks: Record<string, string>): { correct: string[]; wrong: string[] } {
  const correct: string[] = [];
  const wrong: string[] = [];
  for (const s of proof.steps) {
    if (!s.justification) continue;
    if (picks[s.id] === s.justification) correct.push(s.id); else wrong.push(s.id);
  }
  return { correct, wrong };
}

/** Free text: every group of key phrases must be present (any alternative within a group). */
export function checkKeyPhrases(text: string, groups: string[][]): { ok: boolean; missing: string[] } {
  const t = norm(text);
  const missing: string[] = [];
  for (const g of groups) if (!g.some((p) => t.includes(norm(p)))) missing.push(g[0]);
  return { ok: missing.length === 0, missing };
}

/** Split a step text into literal pieces and blank ids. */
export function splitBlanks(text: string): ({ kind: 'text'; value: string } | { kind: 'blank'; id: string })[] {
  const out: ({ kind: 'text'; value: string } | { kind: 'blank'; id: string })[] = [];
  const re = /\[\[(\w+)\]\]/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ kind: 'text', value: text.slice(last, m.index) });
    out.push({ kind: 'blank', id: m[1] });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ kind: 'text', value: text.slice(last) });
  return out;
}
