# MindCipher

[![CI](https://github.com/Gorkem-Taha/MindCipher/actions/workflows/ci.yml/badge.svg)](https://github.com/Gorkem-Taha/MindCipher/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-22d3ee.svg)](LICENSE)

**MindCipher** is an interactive web laboratory for exploring the **Chinese Remainder Theorem (CRT)** through a mathematical mind-reading game, live candidate elimination grids, a general `BigInt` congruence solver, and an **Asmuth–Bloom threshold secret sharing** simulator.

> **Live Demo:** [gorkem-taha.github.io/MindCipher](https://gorkem-taha.github.io/MindCipher/) *(deployed automatically from `main` via GitHub Pages)*

---

## Modules

### 1. Mind Reader (Game & Live X-Ray Visualizer)
Think of a secret integer in $[0, M)$ and identify which card contains it for each pairwise-coprime modulus:
- **Presets & Custom Moduli:** Play with Quick `(3, 5)`, Classic `(3, 5, 7)`, Composite Coprime `(4, 5, 7)`, Master `(3, 5, 7, 11)`, or enter your own pairwise-coprime moduli.
- **Magician Mode (Shuffle):** Randomizes card orderings so modular patterns stay hidden from the player.
- **Live X-Ray & Elimination Replay:** Watch the candidate space shrink step by step ($105 \to 35 \to 7 \to 1$) and replay the exact funnel after the reveal.
- **Constructive Formula Breakdown:** Inspect $M_i = M / m_i$, modular inverses $y_i$ (with expandable Extended Euclidean division traces), and per-modulus verification — or transfer the system directly into **CRT Lab**.

### 2. CRT Lab (General Congruence Solver)
Solve arbitrary systems of simultaneous congruences $x \equiv a_i \pmod{m_i}$ with exact `BigInt` arithmetic:
- Automatically uses the **constructive CRT formula** when moduli are pairwise coprime.
- Seamlessly switches to **Generalized CRT (iterative LCM merging)** when moduli share common factors, checking $\gcd(m_1, m_2) \mid (a_2 - a_1)$ and pinpointing contradictions when no solution exists.
- Includes historical and edge-case presets (including Sunzi's 3rd-century problem) and an interactive residue grid for $M \le 225$.

### 3. Cipher Lab (Asmuth–Bloom Secret Sharing)
Experience how CRT powers real-world $(k, n)$ threshold cryptography:
- Protect an integer or short UTF-8 string by masking $S' = S + \alpha \cdot p$ and distributing modular remainders $y_i = S' \bmod m_i$ across $n$ distinct primes satisfying:
  $$m_1 m_2 \cdots m_k > p \cdot m_{n-k+2} \cdots m_n$$
- Toggle shares on and off to observe live CRT reconstruction: selecting $k-1$ shares produces a mathematically plausible but **wrong decoy value** modulo $p$, while activating the $k$-th share unlocks the true secret instantly.

---

## Tech Stack

- **Core Math & Crypto:** Pure TypeScript with native `BigInt` (`src/core/`) — zero UI dependencies
- **UI:** React 19, TypeScript (strict), Tailwind CSS v4, Lucide Icons, EN/TR i18n
- **Tooling:** Vite, Vitest, ESLint, GitHub Actions (CI + GitHub Pages)

## Local Development

**Prerequisites:** Node.js 20+ and `pnpm`.

```bash
git clone https://github.com/Gorkem-Taha/MindCipher.git
cd MindCipher
pnpm install
pnpm dev
```

### Verification Commands

```bash
pnpm typecheck   # TypeScript strict check
pnpm lint        # ESLint (--max-warnings=0)
pnpm test        # Vitest unit tests (math, CRT, Asmuth-Bloom)
pnpm build       # Production bundle
pnpm verify      # Run all checks above in sequence
```

## Project Structure

```text
src/
├── core/                  # Pure BigInt math, CRT engine & Asmuth-Bloom crypto
│   ├── math.ts
│   ├── crt.ts
│   ├── secretSharing.ts
│   └── __tests__/
├── i18n/                  # Bilingual EN/TR translations & context
└── components/            # MindReaderTab, CrtLabTab, CipherLabTab, NumberGrid, FormulaBreakdown
```

## Legacy v1.0 (Python / CustomTkinter)

The original v1.0 desktop prototype (`main.py` and Windows executable) remains archived under the [`v1.0.0` release](https://github.com/Gorkem-Taha/MindCipher/releases/tag/v1.0.0).

## License

Licensed under the [MIT License](LICENSE). Developed by [Görkem Taha Çanakcı](https://github.com/Gorkem-Taha).
