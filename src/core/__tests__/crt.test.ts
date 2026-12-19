import { describe, expect, it } from 'vitest';
import {
  computeEliminationStages,
  generateGroupCards,
  parseCustomModuli,
  solveCRT,
} from '../crt';

describe('CRT solver', () => {
  it('exhaustively solves all 105 values for classic (3, 5, 7)', () => {
    for (let x = 0; x < 105; x += 1) {
      const res = solveCRT([
        { remainder: BigInt(x % 3), modulus: 3n },
        { remainder: BigInt(x % 5), modulus: 5n },
        { remainder: BigInt(x % 7), modulus: 7n },
      ]);
      expect(res.solvable).toBe(true);
      expect(res.isPairwiseCoprime).toBe(true);
      expect(res.solution).toBe(BigInt(x));
      expect(res.modulus).toBe(105n);
      expect(res.terms).toHaveLength(3);
      // Verify classic multipliers 70, 21, 15
      expect(res.terms[0]!.partialProduct * res.terms[0]!.inverse).toBe(70n);
      expect(res.terms[1]!.partialProduct * res.terms[1]!.inverse).toBe(21n);
      expect(res.terms[2]!.partialProduct * res.terms[2]!.inverse).toBe(15n);
    }
  });

  it('solves consistent non-coprime systems via generalized CRT', () => {
    // x ≡ 2 (mod 4), x ≡ 4 (mod 6) => x ≡ 10 (mod 12)
    const res = solveCRT([
      { remainder: 2n, modulus: 4n },
      { remainder: 4n, modulus: 6n },
    ]);
    expect(res.solvable).toBe(true);
    expect(res.isPairwiseCoprime).toBe(false);
    expect(res.solution).toBe(10n);
    expect(res.modulus).toBe(12n);
  });

  it('detects inconsistent non-coprime systems', () => {
    // x ≡ 1 (mod 4) and x ≡ 2 (mod 6) have no solution since gcd(4,6)=2 does not divide (2-1)
    const res = solveCRT([
      { remainder: 1n, modulus: 4n },
      { remainder: 2n, modulus: 6n },
    ]);
    expect(res.solvable).toBe(false);
    expect(res.reason).toBe('inconsistent');
    expect(res.conflictStepIndex).toBe(1);
  });

  it('handles negative remainders and large BigInt moduli', () => {
    const res = solveCRT([
      { remainder: -1n, modulus: 1000003n },
      { remainder: 42n, modulus: 1000033n },
      { remainder: 7n, modulus: 1000037n },
    ]);
    expect(res.solvable).toBe(true);
    const x = res.solution!;
    expect(x % 1000003n).toBe(1000002n);
    expect(x % 1000033n).toBe(42n);
    expect(x % 1000037n).toBe(7n);
  });

  it('tracks elimination stages accurately down to a single survivor', () => {
    // Target x = 73 => 73 % 3 = 1, 73 % 5 = 3, 73 % 7 = 3
    const stages = computeEliminationStages([3, 5, 7], [1, 3, 3]);
    expect(stages).toHaveLength(3);
    expect(stages[0]!.survivors).toHaveLength(35);
    expect(stages[1]!.survivors).toHaveLength(7);
    expect(stages[2]!.survivors).toEqual([73]);
  });

  it('generates partitioned group cards with optional shuffling', () => {
    const ordered = generateGroupCards(3, 15, false);
    expect(ordered).toEqual([
      [0, 3, 6, 9, 12],
      [1, 4, 7, 10, 13],
      [2, 5, 8, 11, 14],
    ]);

    const shuffled = generateGroupCards(3, 15, true, 42);
    expect(shuffled.map((g) => [...g].sort((a, b) => a - b))).toEqual(ordered);
  });

  it('validates custom moduli input', () => {
    expect(parseCustomModuli('3, 5, 8').valid).toBe(true);
    expect(parseCustomModuli('4, 6').error).toBe('not_coprime');
    expect(parseCustomModuli('7').error).toBe('too_few');
    expect(parseCustomModuli('11, 12, 13, 7').error).toBe('product_too_large');
  });
});
