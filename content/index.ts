import type { Module, Challenge, Flashcard } from './types';
import type { Proof } from '../lib/proofs';
import { language } from './modules/m01_language';
import { fields } from './modules/m02_fields';
import { order } from './modules/m03_order';
import { supinf } from './modules/m04_supinf';
import { metric } from './modules/m05_metric';
import { sequences } from './modules/m06_sequences';
import { series } from './modules/m07_series';
import { power } from './modules/m08_power';
import { limits } from './modules/m09_limits';
import { continuity } from './modules/m10_continuity';
import { derivatives } from './modules/m11_derivatives';
import { mvt } from './modules/m12_mvt';
import { taylor } from './modules/m13_taylor';
import { multivar } from './modules/m14_multivar';
import { integral } from './modules/m15_integral';
import { techniques } from './modules/m16_techniques';
import { improper } from './modules/m17_improper';
import { ode } from './modules/m18_ode';
import { fourier } from './modules/m19_fourier';

export const MODULES: Module[] = [language, fields, order, supinf, metric, sequences, series, power, limits, continuity, derivatives, mvt, taylor, multivar, integral, techniques, improper, ode, fourier];

export const moduleById = (id: string) => MODULES.find((m) => m.id === id);

/** Every challenge, including the embedded "your turn" ones. */
export function allChallenges(m: Module): Challenge[] {
  const embedded = m.topics.flatMap((t) => t.pages.flatMap((p) => (p.challenge ? [p.challenge] : [])));
  return [...m.challenges, ...embedded];
}

export function findChallenge(moduleId: string, challengeId: string): Challenge | undefined {
  const m = moduleById(moduleId);
  return m ? allChallenges(m).find((c) => c.id === challengeId) : undefined;
}

export const ALL_PROOFS: Proof[] = MODULES.flatMap((m) => m.proofs);
export const proofById = (id: string) => ALL_PROOFS.find((p) => p.id === id);
export const ALL_FLASHCARDS: (Flashcard & { moduleId: string })[] = MODULES.flatMap((m) => m.flashcards.map((f) => ({ ...f, moduleId: m.id })));

export function nextModule(id: string): Module | undefined {
  const i = MODULES.findIndex((m) => m.id === id);
  return i >= 0 ? MODULES[i + 1] : undefined;
}
