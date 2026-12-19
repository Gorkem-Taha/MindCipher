import { describe, expect, it } from 'vitest';
import {
  bigIntToText,
  createAsmuthBloomShares,
  reconstructAsmuthBloomSecret,
  textToBigInt,
} from '../secretSharing';

describe('Asmuth-Bloom secret sharing', () => {
  it('round-trips short UTF-8 text via BigInt encoding', () => {
    expect(bigIntToText(textToBigInt('CRT!'))).toBe('CRT!');
    expect(bigIntToText(textToBigInt('Mind2026'))).toBe('Mind2026');
  });

  it('reconstructs secret from any k shares of n', () => {
    const secret = 4209n;
    const bundle = createAsmuthBloomShares(secret, 3, 5);

    expect(bundle.minThresholdProduct > bundle.maxInvalidProduct).toBe(true);
    expect(bundle.shares).toHaveLength(5);

    // Every 3-share combination must recover the exact secret
    for (let i = 0; i < 5; i += 1) {
      for (let j = i + 1; j < 5; j += 1) {
        for (let k = j + 1; k < 5; k += 1) {
          const subset = [
            bundle.shares[i]!,
            bundle.shares[j]!,
            bundle.shares[k]!,
          ];
          const res = reconstructAsmuthBloomSecret(
            subset,
            bundle.basePrime,
            bundle.threshold,
          );
          expect(res.success).toBe(true);
          expect(res.meetsThreshold).toBe(true);
          expect(res.recoveredSecret).toBe(secret);
        }
      }
    }
  });

  it('marks reconstruction below threshold as insufficient', () => {
    const secret = textToBigInt('KEY42');
    const bundle = createAsmuthBloomShares(secret, 3, 5);
    const twoShares = bundle.shares.slice(0, 2);

    const res = reconstructAsmuthBloomSecret(
      twoShares,
      bundle.basePrime,
      bundle.threshold,
    );
    expect(res.success).toBe(true);
    expect(res.meetsThreshold).toBe(false);
    // With k-1 shares, lifted value modulo subset product cannot uniquely pin liftedSecret
    expect(res.reconstructedModulus < bundle.liftedSecret).toBe(true);
  });

  it('recovers text secrets faithfully', () => {
    const secret = textToBigInt('CIPHER');
    const bundle = createAsmuthBloomShares(secret, 3, 4);
    const res = reconstructAsmuthBloomSecret(
      [bundle.shares[0]!, bundle.shares[2]!, bundle.shares[3]!],
      bundle.basePrime,
      bundle.threshold,
    );
    expect(bigIntToText(res.recoveredSecret)).toBe('CIPHER');
  });
});
