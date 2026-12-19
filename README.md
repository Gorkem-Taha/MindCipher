# MindCipher

[![CI](https://github.com/Gorkem-Taha/MindCipher/actions/workflows/ci.yml/badge.svg)](https://github.com/Gorkem-Taha/MindCipher/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-22d3ee.svg)](LICENSE)

**MindCipher** turns the **Chinese Remainder Theorem (CRT)** into a minimalist mathematical mind-reading trick — available both as an **instant web experience** and as a **Python desktop app** (`main.py`).

> **Live Web App:** [gorkem-taha.github.io/MindCipher](https://gorkem-taha.github.io/MindCipher/)

---

## How the Trick Works

You think of any integer $x$ between $0$ and $104$. MindCipher shows three sets of shuffled cards and only asks which card contains your number — silently collecting its remainders modulo $3$, $5$, and $7$:

$$
\begin{aligned}
x &\equiv a \pmod{3} \\
x &\equiv b \pmod{5} \\
x &\equiv c \pmod{7}
\end{aligned}
$$

Because $3$, $5$, and $7$ are pairwise coprime, the **Chinese Remainder Theorem** guarantees a single unique solution in $[0, 105)$:

$$x = (70a + 21b + 15c) \bmod 105$$

After the reveal, click **"How did you know?"** in the web app to watch the live $105 \to 35 \to 7 \to 1$ elimination grid and inspect the exact constructive CRT formula and Extended Euclidean steps.

## Features

- **Distraction-free Magic Flow:** Clean 3-step card selection with optional card shuffling so modular patterns stay hidden.
- **Interactive Reveal ("How did you know?"):** Step-by-step elimination replay grid and constructive CRT breakdown unlocked only after the trick ends.
- **Multiple Ranges:** Play with `0–14` (mod 3, 5), `0–104` (mod 3, 5, 7), or `0–139` (mod 4, 5, 7).
- **Bilingual UI:** English and Turkish (`EN / TR`).
- **Python Desktop Edition (`main.py`):** Clean, self-contained `customtkinter` desktop application with card shuffling, safe UI scheduling, and formula summary.

---

## Running Locally

### Web App (React + TypeScript + Vite)

**Prerequisites:** Node.js 20+ and `pnpm`.

```bash
git clone https://github.com/Gorkem-Taha/MindCipher.git
cd MindCipher
pnpm install
pnpm dev
```

Verification:

```bash
pnpm verify   # tsc --noEmit, eslint (--max-warnings=0), vitest, vite build
```

### Python Desktop App (`main.py`)

**Prerequisites:** Python 3.10+.

```bash
pip install -r requirements.txt
python main.py
```

For Windows users who prefer a standalone binary, see the [Releases](https://github.com/Gorkem-Taha/MindCipher/releases) page.

---

## Project Structure

```text
├── main.py                # Python desktop edition (CustomTkinter)
├── requirements.txt       # Python dependency
├── src/
│   ├── core/              # Pure BigInt math & CRT engine + unit tests
│   ├── i18n/              # EN / TR translations
│   └── components/        # Minimalist Mind Reader UI, elimination grid & formula breakdown
└── .github/workflows/     # CI verification & GitHub Pages deployment
```

## License

Licensed under the [MIT License](LICENSE). Developed by [Görkem Taha Çanakcı](https://github.com/Gorkem-Taha).
