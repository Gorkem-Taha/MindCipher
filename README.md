<div align="center">

<img src="docs/banner.webp" alt="MindCipher — Chinese Remainder Puzzle" width="880" />

<br /><br />

**A minimalist mathematical mind-reading trick powered by the Chinese Remainder Theorem.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-22d3ee?style=for-the-badge&logo=githubpages&logoColor=090b10)](https://gorkem-taha.github.io/MindCipher/)
[![CI](https://img.shields.io/github/actions/workflow/status/Gorkem-Taha/MindCipher/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/Gorkem-Taha/MindCipher/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/Gorkem-Taha/MindCipher?style=for-the-badge&color=10b981)](https://github.com/Gorkem-Taha/MindCipher/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-94a3b8?style=for-the-badge)](LICENSE)

<br />

<img src="docs/preview.png" alt="MindCipher Web App Preview" width="880" />

</div>

---

## Overview

**MindCipher** turns an ancient number theory result — the **Chinese Remainder Theorem (CRT)** — into a clean, distraction-free mind-reading experience. Think of any integer in your head, pick the card that contains it three times, and watch MindCipher pinpoint your exact number. Once the trick is over, open **"How did you know?"** to reveal the live candidate-elimination funnel and the constructive CRT formula behind it.

Available in two editions in the same repository:

| Edition | Stack | Highlights |
|---|---|---|
| **Web App** *(Primary)* | React 19 · TypeScript · Tailwind CSS v4 · Vite | Instant browser demo, shuffled cards, multiple ranges (`0–14`, `0–104`, `0–139`), post-reveal `105 → 35 → 7 → 1` elimination replay, Extended Euclidean breakdown, EN/TR UI |
| **Desktop App** (`main.py`) | Python 3.10+ · CustomTkinter | Lightweight standalone dark-mode desktop client with shuffled cards, thread-safe transitions, and post-reveal CRT formula summary |

---

## The Mathematics Behind the Trick

Each round silently asks for your secret number's remainder modulo a set of **pairwise-coprime** integers. In the classic `0–104` mode ($M = 3 \times 5 \times 7 = 105$):

$$
\begin{aligned}
x &\equiv a \pmod{3} \\
x &\equiv b \pmod{5} \\
x &\equiv c \pmod{7}
\end{aligned}
$$

Using the constructive proof of the Chinese Remainder Theorem, MindCipher computes the partial products $M_i = M / m_i$ and their modular multiplicative inverses $y_i \equiv M_i^{-1} \pmod{m_i}$ via the **Extended Euclidean Algorithm**:

| Step | Modulus $m_i$ | Partial Product $M_i$ | Inverse $y_i$ | Multiplier $M_i y_i$ | Candidates Left |
|---:|---:|---:|---:|---:|---:|
| 0 | — | — | — | — | `105` |
| 1 | `3` | `35` | `2` | `70` | `35` |
| 2 | `5` | `21` | `1` | `21` | `7` |
| 3 | `7` | `15` | `1` | `15` | **`1`** |

Combining the three answers yields the unique solution in $[0, 105)$:

$$x = (70a + 21b + 15c) \bmod 105$$

Because card orderings are shuffled by default, players never notice the underlying modular classes — making the reveal feel genuinely magical while remaining 100% deterministic mathematics.

---

## Quick Start

### 1. Try Online (Zero Install)
Open the live web app directly in any desktop or mobile browser:
**[https://gorkem-taha.github.io/MindCipher/](https://gorkem-taha.github.io/MindCipher/)**

### 2. Run the Web App Locally

**Prerequisites:** Node.js 20+ and [`pnpm`](https://pnpm.io/).

```bash
git clone https://github.com/Gorkem-Taha/MindCipher.git
cd MindCipher
pnpm install
pnpm dev
```

### 3. Run the Python Desktop App

**Prerequisites:** Python 3.10+.

```bash
git clone https://github.com/Gorkem-Taha/MindCipher.git
cd MindCipher
pip install -r requirements.txt
python main.py
```

> Windows users can also download the prebuilt `MindCipher.exe` from the [Releases](https://github.com/Gorkem-Taha/MindCipher/releases) page.

---

## Architecture & Quality

The mathematical core (`src/core/`) is written in pure, UI-agnostic TypeScript using native `BigInt` arithmetic and verified with exhaustive unit tests (including all 105 residues of the classic system, generalized non-coprime LCM merging, inconsistency detection, and elimination stage tracking).

```text
MindCipher/
├── .github/workflows/
│   ├── ci.yml                 # Typecheck, lint, unit tests & production build on every push/PR
│   └── deploy.yml             # Automatic GitHub Pages deployment from main
├── docs/
│   └── preview.png            # Web app preview screenshot
├── src/
│   ├── core/                  # Pure BigInt math & CRT engine + Vitest test suite
│   │   ├── math.ts            # gcd, lcm, Extended Euclidean trace, modInverse, Miller-Rabin
│   │   ├── crt.ts             # Constructive & Generalized CRT solver, elimination funnel, presets
│   │   └── __tests__/         # Exhaustive unit tests
│   ├── i18n/                  # Type-safe EN / TR localization
│   └── components/            # Minimalist Mind Reader UI, NumberGrid & FormulaBreakdown
├── main.py                    # Python desktop edition (CustomTkinter)
└── requirements.txt           # Python runtime dependency
```

### Verification Commands

```bash
pnpm typecheck          # Strict TypeScript checking (tsc --noEmit)
pnpm lint               # ESLint with --max-warnings=0
pnpm test               # Vitest unit test suite
pnpm build              # Production Vite bundle
pnpm verify             # Run all web checks in sequence
python3 -m py_compile main.py   # Python desktop syntax check
```

---

## License

Released under the [MIT License](LICENSE).  
Created by **[Görkem Taha Çanakcı](https://github.com/Gorkem-Taha)**.
