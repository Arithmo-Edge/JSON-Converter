# ⚡ Arithmo-Edge: Golden Question Bank JSON Generator

**Live Web App:** [https://arithmo-edge.github.io/JSON-Converter/](https://arithmo-edge.github.io/JSON-Converter/)

---

## 1. Project Overview & Live Link

**Arithmo-Edge: Golden Question Bank JSON Generator** (`JSON-Converter`) is a browser-based authoring studio built for Olympiad problem setters and mathematical editors within the **Arithmo-Edge** (*Powered by Olympiad Edge*) ecosystem.

Manually writing and formatting 10-problem JSON datasets by hand is error-prone—a single missing key, invalid escape sequence, inconsistent LaTeX expression, duplicate statement, or missing pedagogical hint can break automated grading and ingestion pipelines. This web utility eliminates manual JSON editing by enforcing **Schema v1.2** validation directly in the browser before producing clean, deterministic, ready-to-deploy `.json` problem banks.

- **Launch the Generator:** [https://arithmo-edge.github.io/JSON-Converter/](https://arithmo-edge.github.io/JSON-Converter/)

---

## 2. Key Features

- **Clean Light Mode (Default) & Cyberpunk Dark Mode Toggle:**
  Opens in Clean Light Mode (`#f8fafc` / `#ffffff`) by default with a one-click header toggle (`☀️` / `🌙`) to switch into the high-contrast Cyberpunk Dark Matrix (`#0a0910` / `#1c192b`), with theme preference persisted in `localStorage`.
- **Dynamic Metadata Configuration:**
  Select from 7 Olympiad arenas in **Main Hub** (`Number Theory`, `Algebra`, `Geometry`, `Combinatorics and Permutation`, `Mixed Mathematical Olympiad`, `Sunday Grand Contest`, and `Custom Seasonal Championships`). Choosing **Custom Seasonal Championships** dynamically switches the **Expert Segment** selector into a custom text input for championship-specific tiers (e.g., `Winter Invitational 2026`).
- **10-Question Matrix Builder & Live Validation:**
  Enforces strictly 10 unique problems (`q_index` 1–10) per set with a real-time `#validationStatusBox` notice bar listing exact missing requirements and automatic duplicate-statement detection across all questions.
- **GitHub-Style Interactive Tag Chips:**
  Type any topic tag word and press **`Space`** to turn it into a rounded tag pill (`border-radius: 9999px`). Blank spaces and duplicate tags within the same question are ignored automatically; click **`×`** on any pill or press **`Backspace`** on an empty input to remove tags. At least **3 tag pills** are required per question (with no upper limit), with a proportional liquid cylinder fill indicator (`0%` → `33%` → `66%` → `100%`).
- **Mandatory `Solve Hint` Enforcement:**
  Every question requires a `Solve Hint` explaining the key insight or solution path with a strict **minimum of 30 characters** (trimmed) and no upper limit, complete with a live character counter (`0 / 30 min chars`) that turns green once `>= 30` characters are reached.
- **Automated Plain-Math to LaTeX Conversion:**
  Automatically converts plain-text mathematical expressions into KaTeX-ready `statement_latex` strings—handling fractions (`(a)/(b)` → `\frac{a}{b}`), square roots (`sqrt(x)` → `\sqrt{x}`), multi-character and parenthesized exponents (`2^12` → `2^{12}`, `x^(n+1)` → `x^{n+1}`), and relational operators (`<=`, `>=`, `!=` → `\le`, `\ge`, `\ne`) wrapped in `$...$`.
- **Live KaTeX Math Preview & Auto-Save Drafts:**
  Each question card renders a real-time KaTeX math preview directly beneath its statement input, supports collapsible card toggles (`Collapse All Valid ▲` / `Expand All ▼`), persists in-progress work automatically to `localStorage` (`arithmo_edge_draft_v1`), and tracks completion via a floating sticky progress pill.
- **5-Second Compilation Overlay & Zero-Friction Export:**
  Displays a dual circular + linear 5-second compilation overlay with an **Abort Compilation** control, followed by one-click **Copy to Clipboard** and deterministic **Download `.json`** export with sanitized filenames (`<Segment>_<Hub>_<Set_ID>.json`).

---

## 3. Output JSON Structure (`Schema v1.2`)

Every compiled payload conforms to **Schema v1.2**:

```json
{
  "schema_version": "1.2",
  "ecosystem": "Arithmo-Edge",
  "mode": "Expert",
  "segment": "Segment_1_Apprentice",
  "set_id": "001",
  "hub": "Number Theory",
  "round": "1",
  "tags_visibility": "unrated_practice_only",
  "hidden_during_live_contest": true,
  "problem_count": 10,
  "problems": [
    {
      "q_index": 1,
      "statement_plain": "Find the sum of all prime factors of 2^12 - 1.",
      "statement_latex": "$Find the sum of all prime factors of 2^{12} - 1.$",
      "tags": [
        "PrimeFactors",
        "ModularArithmetic",
        "CyclotomicIdentities"
      ],
      "answer": "44",
      "solve_hint": "Factor 2^12 - 1 repeatedly using difference of squares and cyclotomic identities to isolate every distinct prime divisor."
    }
  ]
}
```

### Field Reference

| Field | Scope | Description |
| :--- | :--- | :--- |
| `schema_version` | Top-level | Fixed `"1.2"` payload specification identifier. |
| `ecosystem` | Top-level | Fixed `"Arithmo-Edge"` platform identifier. |
| `mode` | Top-level | Locked `"Expert"` authoring mode. |
| `segment` | Top-level | Selected segment option (`Segment_1_Apprentice` – `Segment_4_Apex`) or trimmed custom championship tier. |
| `set_id` | Top-level | Numeric or alphanumeric problem set identifier (e.g., `001`, `S1-001`). |
| `hub` | Top-level | Selected Main Hub arena or special championship hub. |
| `round` | Top-level | Numeric round number (for standard hubs) or full contest & round name (for Custom Seasonal Championships). |
| `tags_visibility` | Top-level | Fixed `"unrated_practice_only"` policy flag. |
| `hidden_during_live_contest` | Top-level | Boolean `true` ensuring tags stay hidden during live rated contests. |
| `problem_count` | Top-level | Fixed integer `10`. |
| `problems[].q_index` | Problem | Sequential 1-based problem index (`1` through `10`). |
| `problems[].statement_plain` | Problem | Normalized single-line plain-text problem statement. |
| `problems[].statement_latex` | Problem | Auto-converted LaTeX-ready problem statement. |
| `problems[].tags` | Problem | Array of tag pill strings attached to the problem (minimum 3 tags required, no upper limit). |
| `problems[].answer` | Problem | Exact deterministic single-value answer string. |
| `problems[].solve_hint` | Problem | Mandatory solution approach hint (minimum 30 characters). |

---

## 4. How to Use (Step-by-Step Workflow)

1. **Configure Part 1 — Golden Question Bank Metadata:**
   - Select a **Main Hub** from the dropdown (including *Sunday Grand Contest* or *Custom Seasonal Championships*).
   - Enter a **Round Number** (digits only for standard hubs) or **Contest & Round Name** (alphabetical text required when *Custom Seasonal Championships* is selected).
   - Select an **Expert Segment** tier—or, if *Custom Seasonal Championships* is active, enter your custom championship segment name.
   - Enter a **Set ID** (e.g., `001` or `S1-001`).
2. **Author Part 2 — Golden Problem Matrix (10 Questions Required):**
   - Click **`+ Add Question`** until all 10 question cards (`Question #1` – `Question #10`) are present.
   - For each question, fill out:
     1. **Question Statement** (with live KaTeX math preview; must be unique across all 10 problems).
     2. **Problem Tags** (type a tag word and press **`Space`** to create a tag pill; at least 3 pills required, no upper limit).
     3. **Single-Value Answer** (exact canonical answer).
     4. **Solve Hint** (at least 30 characters; watch the live counter turn green).
3. **Verify Validation Status:**
   - Monitor the floating sticky progress pill or the validation bar above the action buttons. Once all metadata and all 10 questions pass validation, the red status box disappears and **`GENERATE GOLDEN JSON ⚡`** turns green.
4. **Compile & Export:**
   - Click **`GENERATE GOLDEN JSON ⚡`** and confirm compilation to run the 5-second progress loader (or click **`ABORT COMPILATION 🛑`** to cancel).
   - Inspect the compiled JSON output, then click **`COPY TO CLIPBOARD 📋`** or **`DOWNLOAD .JSON ⬇️`** to save the sanitized `.json` file. Click **`REGENERATE 🔄`** to return to the editor.

---

## 5. Project Structure (Modular Assets, CSS & Native ES6 Modules)

The application is built with zero build tools or bundlers, using organized assets, cascading modular CSS, dynamic DOM rendering, and Native ES6 Modules directly supported by modern browsers and GitHub Pages:

```text
JSON-Converter/
├── index.html                          # Minimal entry point (SEO, Open Graph, JSON-LD, KaTeX CDN, CSS/main.css, #app, JS/main.js)
├── README.md                           # Application documentation
├── assets/
│   └── icons/
│       └── favicon.jpg                 # Application icon & social card image
├── CSS/
│   ├── main.css                        # Master stylesheet importing sub-stylesheets in strict cascade order
│   ├── base/
│   │   ├── variables.css               # Dark cyberpunk & light theme CSS custom properties
│   │   └── reset.css                   # Box-sizing reset, themed scrollbars, body & ambient cyber grid
│   ├── layout/
│   │   ├── header.css                  # Sticky header, status/draft badges, theme toggle & mobile drawer
│   │   ├── container.css               # Main container layout, limit banner & form section wrapper
│   │   └── footer.css                  # Footer typography & spacing
│   ├── components/
│   │   ├── forms.css                   # Fieldsets, inputs, selects, textareas & validation border states
│   │   ├── tagChips.css                # GitHub-style tag chip container, pills & remove buttons
│   │   ├── questionCard.css            # Micro-labels, solve hint counters, KaTeX preview & collapsible cards
│   │   ├── validation.css              # Red validation status banner
│   │   ├── buttons.css                 # Dynamic row controls & primary/refresh action buttons
│   │   ├── output.css                  # Compiled JSON output card & export utility buttons
│   │   ├── loader.css                  # 5-second dual-progress loader overlay & abort button
│   │   └── stickyPill.css              # Floating sticky matrix progress pill
│   └── responsive/
│       └── breakpoints.css             # Tablet & mobile responsive overrides
└── JS/
    ├── main.js                         # Application entry point & bootstrapper
    ├── config/
    │   └── constants.js                # App constants (MAX_QUESTIONS, MIN_HINT_CHARS, MIN_TAGS_PER_QUESTION, hubs, segments, status pools)
    ├── ui/
    │   ├── layoutRenderer.js           # Dynamically builds Header, Mobile Drawer, Form Fieldsets, Output Card, Loader & Footer
    │   ├── questionCard.js             # Builds Question Cards, Tag Chip inputs, KaTeX Live Preview & Solve Hint counters
    │   └── themeAndNav.js              # Handles Light/Dark theme persistence & Mobile Hamburger drawer interactions
    ├── core/
    │   ├── draftManager.js             # Debounced localStorage auto-save, draft restoration & header badge pulse
    │   ├── validator.js                # Real-time form validation engine, sticky progress & duplicate detection
    │   └── latexConverter.js           # Plain-math to LaTeX parser, whitespace sanitizer & filename helpers
    └── engine/
        ├── compiler.js                 # 5-second dual-progress loader animation, abort protocol & Schema v1.2 builder
        └── exportActions.js            # Clipboard copy, .json download, batch collapse, Regenerate & Refresh All controls
```

---

## 6. Credits & License

- **Author & Chief System Architect:** Rayaan Tasnim
- **Ecosystem:** © Arithmo-Edge — *Powered by Olympiad Edge*
- **Rights:** © Arithmo-Edge. All Rights Reserved.