export interface EuclidStep {
  a: bigint;
  b: bigint;
  quotient: bigint;
  remainder: bigint;
}

export interface ExtendedGcdResult {
  gcd: bigint;
  x: bigint;
  y: bigint;
  steps: EuclidStep[];
}

export function normalizeMod(value: bigint, modulus: bigint): bigint {
  if (modulus <= 0n) {
    throw new RangeError('Modulus must be a positive integer.');
  }
  const result = value % modulus;
  return result < 0n ? result + modulus : result;
}

export function absBigInt(value: bigint): bigint {
  return value < 0n ? -value : value;
}

export function gcd(a: bigint, b: bigint): bigint {
  let x = absBigInt(a);
  let y = absBigInt(b);
  while (y !== 0n) {
    const r = x % y;
    x = y;
    y = r;
  }
  return x;
}

export function lcm(a: bigint, b: bigint): bigint {
  if (a === 0n || b === 0n) return 0n;
  return absBigInt((a / gcd(a, b)) * b);
}

/**
 * Extended Euclidean Algorithm: finds (g, x, y) such that a*x + b*y = g = gcd(|a|, |b|),
 * along with every division step for educational visualization.
 */
export function extendedGcd(a: bigint, b: bigint): ExtendedGcdResult {
  const steps: EuclidStep[] = [];
  let oldR = a;
  let r = b;
  let oldS = 1n;
  let s = 0n;
  let oldT = 0n;
  let t = 1n;

  while (r !== 0n) {
    const quotient = oldR / r;
    const remainder = oldR - quotient * r;
    steps.push({ a: oldR, b: r, quotient, remainder });

    [oldR, r] = [r, remainder];
    [oldS, s] = [s, oldS - quotient * s];
    [oldT, t] = [t, oldT - quotient * t];
  }

  if (oldR < 0n) {
    return { gcd: -oldR, x: -oldS, y: -oldT, steps };
  }

  return { gcd: oldR, x: oldS, y: oldT, steps };
}

/**
 * Computes the modular multiplicative inverse of `a` modulo `m`,
 * or returns null when gcd(a, m) !== 1.
 */
export function modInverse(a: bigint, m: bigint): bigint | null {
  if (m <= 0n) {
    throw new RangeError('Modulus must be a positive integer.');
  }
  if (m === 1n) return 0n;
  const normalized = normalizeMod(a, m);
  const { gcd: g, x } = extendedGcd(normalized, m);
  if (g !== 1n) return null;
  return normalizeMod(x, m);
}

function modPow(base: bigint, exp: bigint, mod: bigint): bigint {
  if (mod === 1n) return 0n;
  let result = 1n;
  let b = normalizeMod(base, mod);
  let e = exp;
  while (e > 0n) {
    if ((e & 1n) === 1n) {
      result = (result * b) % mod;
    }
    b = (b * b) % mod;
    e >>= 1n;
  }
  return result;
}

const SMALL_PRIMES = [
  2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n,
];

/**
 * Deterministic Miller-Rabin primality test (exact for all 64-bit integers and beyond).
 */
export function isPrime(n: bigint): boolean {
  if (n < 2n) return false;
  for (const p of SMALL_PRIMES) {
    if (n === p) return true;
    if (n % p === 0n) return false;
  }

  let d = n - 1n;
  let s = 0;
  while ((d & 1n) === 0n) {
    d >>= 1n;
    s += 1;
  }

  for (const a of SMALL_PRIMES) {
    if (a >= n) continue;
    let x = modPow(a, d, n);
    if (x === 1n || x === n - 1n) continue;

    let composite = true;
    for (let r = 1; r < s; r += 1) {
      x = (x * x) % n;
      if (x === n - 1n) {
        composite = false;
        break;
      }
    }
    if (composite) return false;
  }

  return true;
}

export function nextPrime(after: bigint): bigint {
  if (after < 2n) return 2n;
  let candidate = after + 1n;
  if (candidate > 2n && candidate % 2n === 0n) {
    candidate += 1n;
  }
  while (!isPrime(candidate)) {
    candidate += 2n;
  }
  return candidate;
}

export interface NonCoprimePair {
  i: number;
  j: number;
  gcd: bigint;
}

export function findNonCoprimePairs(moduli: readonly bigint[]): NonCoprimePair[] {
  const pairs: NonCoprimePair[] = [];
  for (let i = 0; i < moduli.length; i += 1) {
    for (let j = i + 1; j < moduli.length; j += 1) {
      const mi = moduli[i];
      const mj = moduli[j];
      if (mi === undefined || mj === undefined) continue;
      const g = gcd(mi, mj);
      if (g > 1n) {
        pairs.push({ i, j, gcd: g });
      }
    }
  }
  return pairs;
}
