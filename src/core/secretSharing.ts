import { nextPrime, normalizeMod } from './math';
import { solveCRT } from './crt';

export interface SecretShare {
  id: number;
  modulus: bigint;
  remainder: bigint;
}

export interface AsmuthBloomBundle {
  secret: bigint;
  threshold: number;
  totalShares: number;
  basePrime: bigint;
  alpha: bigint;
  liftedSecret: bigint;
  minThresholdProduct: bigint;
  maxInvalidProduct: bigint;
  shares: SecretShare[];
}

export interface ReconstructionResult {
  success: boolean;
  reconstructedLifted: bigint;
  reconstructedModulus: bigint;
  recoveredSecret: bigint;
  meetsThreshold: boolean;
}

/**
 * Encodes a short UTF-8 string (up to 8 bytes) into a non-negative BigInt.
 */
export function textToBigInt(text: string): bigint {
  const bytes = new TextEncoder().encode(text);
  let value = 0n;
  for (const byte of bytes) {
    value = (value << 8n) | BigInt(byte);
  }
  return value;
}

/**
 * Decodes a non-negative BigInt back into UTF-8 text.
 */
export function bigIntToText(value: bigint): string {
  if (value <= 0n) return '';
  const bytes: number[] = [];
  let v = value;
  while (v > 0n) {
    bytes.push(Number(v & 0xffn));
    v >>= 8n;
  }
  bytes.reverse();
  try {
    return new TextDecoder('utf-8', { fatal: false }).decode(new Uint8Array(bytes));
  } catch {
    return '';
  }
}

function randomBigIntBelow(maxExclusive: bigint): bigint {
  if (maxExclusive <= 1n) return 0n;
  const bitLength = maxExclusive.toString(2).length;
  const byteLength = Math.ceil(bitLength / 8);
  const buffer = new Uint8Array(byteLength);

  for (let attempt = 0; attempt < 64; attempt += 1) {
    if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.getRandomValues) {
      globalThis.crypto.getRandomValues(buffer);
    } else {
      for (let i = 0; i < byteLength; i += 1) {
        buffer[i] = Math.floor(Math.random() * 256);
      }
    }
    let val = 0n;
    for (const byte of buffer) {
      val = (val << 8n) | BigInt(byte);
    }
    const candidate = val % maxExclusive;
    if (candidate > 0n) return candidate;
  }
  return 1n;
}

/**
 * Generates an Asmuth-Bloom (k, n) threshold secret sharing bundle.
 *
 * Security condition:
 *   m_1 * m_2 * ... * m_k  >  p * m_{n-k+2} * ... * m_n
 *   where p > secret and p < m_1 < m_2 < ... < m_n are distinct primes.
 */
export function createAsmuthBloomShares(
  secret: bigint,
  threshold: number,
  totalShares: number,
  fixedAlpha?: bigint,
): AsmuthBloomBundle {
  if (secret < 0n) {
    throw new RangeError('Secret must be a non-negative integer.');
  }
  if (threshold < 2 || totalShares < threshold || totalShares > 8) {
    throw new RangeError('Requires 2 <= threshold <= totalShares <= 8.');
  }

  // Pick base prime p strictly greater than secret (and at least 101 for readable math)
  const minBase = secret + 1n > 100n ? secret + 1n : 100n;
  const basePrime = nextPrime(minBase);

  // Pick n consecutive primes larger than basePrime such that the Asmuth-Bloom inequality holds.
  // Starting from a comfortable gap above basePrime guarantees the inequality holds immediately.
  let startCandidate = basePrime * 2n + 1n;
  let moduli: bigint[] = [];
  let minThresholdProduct = 1n;
  let maxInvalidProduct = 1n;

  for (let attempt = 0; attempt < 16; attempt += 1) {
    moduli = [];
    let current = startCandidate;
    for (let i = 0; i < totalShares; i += 1) {
      current = nextPrime(current);
      moduli.push(current);
    }

    minThresholdProduct = moduli
      .slice(0, threshold)
      .reduce((acc, m) => acc * m, 1n);
    const largestInvalidSlice = moduli.slice(totalShares - threshold + 1);
    maxInvalidProduct =
      basePrime * largestInvalidSlice.reduce((acc, m) => acc * m, 1n);

    if (minThresholdProduct > maxInvalidProduct) {
      break;
    }
    startCandidate *= 2n;
  }

  // Choose alpha such that secret + alpha * basePrime < minThresholdProduct
  const maxAlpha = (minThresholdProduct - 1n - secret) / basePrime;
  const alphaBound = maxAlpha > 1n ? maxAlpha : 1n;
  const alpha =
    fixedAlpha !== undefined && fixedAlpha >= 1n && fixedAlpha <= alphaBound
      ? fixedAlpha
      : randomBigIntBelow(alphaBound) || 1n;

  const liftedSecret = secret + alpha * basePrime;

  const shares: SecretShare[] = moduli.map((modulus, idx) => ({
    id: idx + 1,
    modulus,
    remainder: normalizeMod(liftedSecret, modulus),
  }));

  return {
    secret,
    threshold,
    totalShares,
    basePrime,
    alpha,
    liftedSecret,
    minThresholdProduct,
    maxInvalidProduct,
    shares,
  };
}

/**
 * Reconstructs the candidate secret from any subset of shares via CRT.
 * If fewer than `threshold` shares are provided, CRT still computes a unique
 * value modulo the subset product, illustrating why insufficient shares yield
 * a meaningless result mod p.
 */
export function reconstructAsmuthBloomSecret(
  shares: readonly SecretShare[],
  basePrime: bigint,
  threshold: number,
): ReconstructionResult {
  if (shares.length === 0) {
    return {
      success: false,
      reconstructedLifted: 0n,
      reconstructedModulus: 1n,
      recoveredSecret: 0n,
      meetsThreshold: false,
    };
  }

  const crt = solveCRT(
    shares.map((s) => ({ remainder: s.remainder, modulus: s.modulus })),
  );

  if (!crt.solvable || crt.solution === undefined || crt.modulus === undefined) {
    return {
      success: false,
      reconstructedLifted: 0n,
      reconstructedModulus: 1n,
      recoveredSecret: 0n,
      meetsThreshold: false,
    };
  }

  return {
    success: true,
    reconstructedLifted: crt.solution,
    reconstructedModulus: crt.modulus,
    recoveredSecret: normalizeMod(crt.solution, basePrime),
    meetsThreshold: shares.length >= threshold,
  };
}
