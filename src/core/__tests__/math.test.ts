import { describe, expect, it } from 'vitest';
import {
  extendedGcd,
  findNonCoprimePairs,
  gcd,
  isPrime,
  lcm,
  modInverse,
  nextPrime,
  normalizeMod,
} from '../math';

describe('math core', () => {
  it('normalizes positive, zero, and negative residues', () => {
    expect(normalizeMod(17n, 5n)).toBe(2n);
    expect(normalizeMod(0n, 7n)).toBe(0n);
    expect(normalizeMod(-1n, 7n)).toBe(6n);
    expect(normalizeMod(-15n, 4n)).toBe(1n);
    expect(() => normalizeMod(5n, 0n)).toThrow(RangeError);
  });

  it('computes gcd and lcm accurately', () => {
    expect(gcd(48n, 18n)).toBe(6n);
    expect(gcd(17n, 13n)).toBe(1n);
    expect(gcd(-24n, 36n)).toBe(12n);
    expect(lcm(12n, 18n)).toBe(36n);
    expect(lcm(0n, 5n)).toBe(0n);
  });

  it('satisfies Bezout identity in extendedGcd with recorded steps', () => {
    const res = extendedGcd(240n, 46n);
    expect(res.gcd).toBe(2n);
    expect(240n * res.x + 46n * res.y).toBe(res.gcd);
    expect(res.steps.length).toBeGreaterThan(0);
  });

  it('computes modular multiplicative inverses', () => {
    expect(modInverse(35n, 3n)).toBe(2n); // 35*2 = 70 ≡ 1 (mod 3)
    expect(modInverse(21n, 5n)).toBe(1n); // 21*1 = 21 ≡ 1 (mod 5)
    expect(modInverse(15n, 7n)).toBe(1n); // 15*1 = 15 ≡ 1 (mod 7)
    expect(modInverse(6n, 9n)).toBeNull();
  });

  it('detects primality and finds next primes', () => {
    expect(isPrime(1n)).toBe(false);
    expect(isPrime(2n)).toBe(true);
    expect(isPrime(97n)).toBe(true);
    expect(isPrime(100n)).toBe(false);
    expect(isPrime(104729n)).toBe(true);
    expect(isPrime(561n)).toBe(false); // Carmichael number
    expect(nextPrime(100n)).toBe(101n);
    expect(nextPrime(101n)).toBe(103n);
  });

  it('finds non-coprime modulus pairs', () => {
    expect(findNonCoprimePairs([3n, 5n, 7n])).toEqual([]);
    expect(findNonCoprimePairs([4n, 5n, 7n])).toEqual([]);
    expect(findNonCoprimePairs([4n, 6n, 9n])).toEqual([
      { i: 0, j: 1, gcd: 2n },
      { i: 1, j: 2, gcd: 3n },
    ]);
  });
});
