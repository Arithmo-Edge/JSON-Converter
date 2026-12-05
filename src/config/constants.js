export const MAX_QUESTIONS = 10;
export const MIN_HINT_CHARS = 30;
export const MIN_TAGS_PER_QUESTION = 3;
export const CIRCLE_CIRCUMFERENCE = 264; // 2 * pi * 42
export const CUSTOM_HUB_VALUE = "Custom Seasonal Championships";
export const DEFAULT_FILENAME = "Arithmo_Edge_Golden_Set.json";
export const THEME_STORAGE_KEY = "df_theme";
export const DRAFT_STORAGE_KEY = "arithmo_edge_draft_v1";
export const DRAFT_DEBOUNCE_MS = 400;

export const MAIN_HUBS = [
  "Number Theory",
  "Algebra",
  "Geometry",
  "Combinatorics and Permutation",
  "Mixed Mathematical Olympiad",
  "Sunday Grand Contest",
  "Custom Seasonal Championships",
];

export const EXPERT_SEGMENTS = [
  { value: "Segment_1_Apprentice", label: "Segment 1 : Apprentice" },
  { value: "Segment_2_Intermediate", label: "Segment 2 : Intermediate" },
  { value: "Segment_3_Vanguard", label: "Segment 3 : Vanguard" },
  { value: "Segment_4_Apex", label: "Segment 4 : Apex" },
];

// 25-Asset Random Pre-Compensation Algorithm Matrix (5 Pools of 5 Technical Statements)
export const COMPILATION_POOLS = [
  // Pool 1 (Second 1)
  [
    "Booting Arithmo-Edge core...",
    "Initiating JSON compilation...",
    "Opening problem stream...",
    "Loading vault headers...",
    "Connecting schema handshakes...",
  ],
  // Pool 2 (Second 2)
  [
    "Parsing Golden Bank schema...",
    "Extracting hub & segment tokens...",
    "Scanning per-problem tag nodes...",
    "Reading problem sequences...",
    "Mapping core math variables...",
  ],
  // Pool 3 (Second 3)
  [
    "Sanitizing statement whitespace...",
    "Converting plain math to LaTeX...",
    "Formatting exponent & root nodes...",
    "Validating single-value answers...",
    "Verifying solve_hint depth...",
  ],
  // Pool 4 (Second 4)
  [
    "Indexing q_index 1 through 10...",
    "Verifying set_id signature...",
    "Structuring problem_count...",
    "Compiling LaTeX expressions...",
    "Auditing JSON syntax tree...",
  ],
  // Pool 5 (Second 5)
  [
    "Building Golden JSON payload...",
    "Injecting ecosystem metadata...",
    "Finalizing UTF-8 encoding...",
    "Packaging production .json...",
    "Deploying vault metrics...",
  ],
];
