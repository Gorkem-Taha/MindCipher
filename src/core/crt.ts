import {
  extendedGcd,
  findNonCoprimePairs,
  lcm,
  modInverse,
  normalizeMod,
  type EuclidStep,
  type NonCoprimePair,
} from './math';

export interface Congruence {
  remainder: bigint;
  modulus: bigint;
}

export interface CrtTerm {
  index: number;
  remainder: bigint;
  modulus: bigint;
  partialProduct: bigint;
  inverse: bigint;
  contribution: bigint;
  euclidSteps: EuclidStep[];
}

export interface GeneralMergeStep {
  stepIndex: number;
  leftRemainder: bigint;
  leftModulus: bigint;
  rightRemainder: bigint;
  rightModulus: bigint;
  gcd: bigint;
  consistent: boolean;
  mergedRemainder?: bigint;
  mergedModulus?: bigint;
}

export interface CrtSolution {
  solvable: boolean;
  reason?: 'empty' | 'invalid_modulus' | 'inconsistent';
  solution?: bigint;
  modulus?: bigint;
  isPairwiseCoprime: boolean;
  nonCoprimePairs: NonCoprimePair[];
  terms: CrtTerm[];
  rawSum?: bigint;
  mergeSteps: GeneralMergeStep[];
  conflictStepIndex?: number;
}

/**
 * Solves any system of simultaneous congruences x ≡ a_i (mod m_i).
 * - When moduli are pairwise coprime, provides both the constructive CRT terms
 *   (M_i, y_i, a_i * M_i * y_i) and step-by-step merge history.
 * - When moduli share common factors, applies the Generalized CRT and checks
 *   consistency (gcd(m_1, m_2) | (a_2 - a_1)).
 */
export function solveCRT(congruences: readonly Congruence[]): CrtSolution {
  if (congruences.length === 0) {
    return {
      solvable: false,
      reason: 'empty',
      isPairwiseCoprime: true,
      nonCoprimePairs: [],
      terms: [],
      mergeSteps: [],
    };
  }

  for (const eq of congruences) {
    if (eq.modulus <= 0n) {
      return {
        solvable: false,
        reason: 'invalid_modulus',
        isPairwiseCoprime: false,
        nonCoprimePairs: [],
        terms: [],
        mergeSteps: [],
      };
    }
  }

  const normalized = congruences.map((eq) => ({
    remainder: normalizeMod(eq.remainder, eq.modulus),
    modulus: eq.modulus,
  }));

  const moduli = normalized.map((eq) => eq.modulus);
  const nonCoprimePairs = findNonCoprimePairs(moduli);
  const isPairwiseCoprime = nonCoprimePairs.length === 0;

  // Step-by-step generalized CRT merge (works for both coprime and non-coprime moduli)
  const first = normalized[0]!;
  let currentR = first.remainder;
  let currentM = first.modulus;
  const mergeSteps: GeneralMergeStep[] = [];

  for (let i = 1; i < normalized.length; i += 1) {
    const next = normalized[i]!;
    const { gcd: g, x: s } = extendedGcd(currentM, next.modulus);
    const diff = next.remainder - currentR;

    if (diff % g !== 0n) {
      mergeSteps.push({
        stepIndex: i,
        leftRemainder: currentR,
        leftModulus: currentM,
        rightRemainder: next.remainder,
        rightModulus: next.modulus,
        gcd: g,
        consistent: false,
      });

      return {
        solvable: false,
        reason: 'inconsistent',
        isPairwiseCoprime,
        nonCoprimePairs,
        terms: [],
        mergeSteps,
        conflictStepIndex: i,
      };
    }

    const mergedMod = lcm(currentM, next.modulus);
    const stepScale = next.modulus / g;
    const k = normalizeMod((diff / g) * s, stepScale);
    const mergedRem = normalizeMod(currentR + currentM * k, mergedMod);

    mergeSteps.push({
      stepIndex: i,
      leftRemainder: currentR,
      leftModulus: currentM,
      rightRemainder: next.remainder,
      rightModulus: next.modulus,
      gcd: g,
      consistent: true,
      mergedRemainder: mergedRem,
      mergedModulus: mergedMod,
    });

    currentR = mergedRem;
    currentM = mergedMod;
  }

  // Constructive CRT decomposition when pairwise coprime
  const terms: CrtTerm[] = [];
  let rawSum: bigint | undefined;

  if (isPairwiseCoprime) {
    const totalProduct = moduli.reduce((acc, m) => acc * m, 1n);
    let sum = 0n;

    for (let i = 0; i < normalized.length; i += 1) {
      const eq = normalized[i]!;
      const partialProduct = totalProduct / eq.modulus;
      const euclid = extendedGcd(normalizeMod(partialProduct, eq.modulus), eq.modulus);
      const inverse = modInverse(partialProduct, eq.modulus) ?? 0n;
      const contribution = eq.remainder * partialProduct * inverse;
      sum += contribution;

      terms.push({
        index: i,
        remainder: eq.remainder,
        modulus: eq.modulus,
        partialProduct,
        inverse,
        contribution,
        euclidSteps: euclid.steps,
      });
    }

    rawSum = sum;
  }

  return {
    solvable: true,
    solution: currentR,
    modulus: currentM,
    isPairwiseCoprime,
    nonCoprimePairs,
    terms,
    rawSum,
    mergeSteps,
  };
}

export interface EliminationStage {
  step: number;
  modulus: number;
  remainder: number;
  survivors: number[];
  eliminatedCount: number;
}

/**
 * Tracks how the candidate space [0, M) shrinks after each modular constraint.
 */
export function computeEliminationStages(
  moduli: readonly number[],
  remainders: readonly number[],
): EliminationStage[] {
  const totalProduct = moduli.reduce((acc, m) => acc * m, 1);
  let candidates = Array.from({ length: totalProduct }, (_, i) => i);
  const stages: EliminationStage[] = [];

  for (let i = 0; i < moduli.length; i += 1) {
    const m = moduli[i];
    const r = remainders[i];
    if (m === undefined || r === undefined) break;

    const nextCandidates = candidates.filter((n) => n % m === r);
    stages.push({
      step: i + 1,
      modulus: m,
      remainder: r,
      survivors: nextCandidates,
      eliminatedCount: candidates.length - nextCandidates.length,
    });
    candidates = nextCandidates;
  }

  return stages;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateGroupCards(
  modulus: number,
  maxExclusive: number,
  shuffle: boolean,
  seed = 1337,
): number[][] {
  const groups: number[][] = Array.from({ length: modulus }, () => []);
  for (let n = 0; n < maxExclusive; n += 1) {
    groups[n % modulus]!.push(n);
  }

  if (shuffle) {
    const rand = mulberry32(seed);
    for (const group of groups) {
      for (let i = group.length - 1; i > 0; i -= 1) {
        const j = Math.floor(rand() * (i + 1));
        const tmp = group[i]!;
        group[i] = group[j]!;
        group[j] = tmp;
      }
    }
  }

  return groups;
}

export interface GamePreset {
  id: 'quick' | 'classic' | 'composite' | 'master';
  moduli: number[];
  maxExclusive: number;
}

export const GAME_PRESETS: readonly GamePreset[] = [
  { id: 'quick', moduli: [3, 5], maxExclusive: 15 },
  { id: 'classic', moduli: [3, 5, 7], maxExclusive: 105 },
  { id: 'composite', moduli: [4, 5, 7], maxExclusive: 140 },
  { id: 'master', moduli: [3, 5, 7, 11], maxExclusive: 1155 },
] as const;

export function parseCustomModuli(input: string): {
  valid: boolean;
  moduli: number[];
  error?: 'empty' | 'too_few' | 'too_many' | 'invalid_number' | 'out_of_range' | 'not_coprime' | 'product_too_large';
} {
  const tokens = input
    .split(/[\s,;]+/)
    .map((t) => t.trim())
    .filter(Boolean);

  if (tokens.length === 0) {
    return { valid: false, moduli: [], error: 'empty' };
  }
  if (tokens.length < 2) {
    return { valid: false, moduli: [], error: 'too_few' };
  }
  if (tokens.length > 5) {
    return { valid: false, moduli: [], error: 'too_many' };
  }

  const moduli: number[] = [];
  for (const token of tokens) {
    if (!/^\d+$/.test(token)) {
      return { valid: false, moduli: [], error: 'invalid_number' };
    }
    const num = Number(token);
    if (!Number.isSafeInteger(num) || num < 2 || num > 13) {
      return { valid: false, moduli: [], error: 'out_of_range' };
    }
    moduli.push(num);
  }

  const nonCoprime = findNonCoprimePairs(moduli.map((m) => BigInt(m)));
  if (nonCoprime.length > 0) {
    return { valid: false, moduli, error: 'not_coprime' };
  }

  const product = moduli.reduce((acc, m) => acc * m, 1);
  if (product > 2000) {
    return { valid: false, moduli, error: 'product_too_large' };
  }

  return { valid: true, moduli };
}
