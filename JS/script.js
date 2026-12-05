document.addEventListener("DOMContentLoaded", () => {
  const MAX_QUESTIONS = 10;
  const MIN_SOLVE_HINT_CHARS = 60;
  const CUSTOM_HUB_VALUE = "Custom Seasonal Championships";

  // Core Elements
  const form = document.getElementById("metaForm");
  const btnGenerate = document.getElementById("btnGenerate");
  const validationStatusBox = document.getElementById("validationStatusBox");
  const btnRefreshAll = document.getElementById("btnRefreshAll");
  const btnCopy = document.getElementById("btnCopy");
  const btnDownloadJson = document.getElementById("btnDownloadJson");
  const btnGenerateAgain = document.getElementById("btnGenerateAgain");
  const formSection = document.getElementById("formSection");
  const outputCard = document.getElementById("outputCard");
  const codeOutput = document.getElementById("codeOutput");

  // Part-1 Conditional Segment Elements
  const segmentSelect = document.getElementById("segment");
  const segmentCustom = document.getElementById("segmentCustom");
  const segmentLabel = document.getElementById("segmentLabel");
  const segmentHint = document.getElementById("segmentHint");
  const errSegment = document.getElementById("err-segment");

  // Part-2 Dynamic Question Builder Elements
  const questionInputWrapper = document.getElementById("questionInputWrapper");
  const btnAddQuestion = document.getElementById("btnAddQuestion");
  const questionCounterHint = document.getElementById("questionCounterHint");

  // Header Elements
  const hamburgerBtn = document.getElementById("hamburgerBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const mainHeader = document.getElementById("mainHeader");
  const themeToggleTargets = document.querySelectorAll(".theme-toggle-target");

  // Loader Overlay Elements
  const loaderOverlay = document.getElementById("loaderOverlay");
  const circleFill = document.getElementById("circleFill");
  const circleTimerText = document.getElementById("circleTimerText");
  const linearProgressBar = document.getElementById("linearProgressBar");
  const loaderStatusText = document.getElementById("loaderStatusText");
  const btnAbort = document.getElementById("btnAbort");

  const metaInputs = {
    hub: document.getElementById("hub"),
    set_id: document.getElementById("set_id"),
  };

  let isGenerating = false;
  let compilationInterval = null;
  let currentCompilationSecond = 0;
  let lastGeneratedFilename = "Arithmo_Edge_Golden_Set.json";
  const CIRCLE_CIRCUMFERENCE = 264; // 2 * pi * 42

  // 25-Asset Random Pre-Compensation Algorithm Matrix (5 Pools of 5 Technical Statements)
  const compilationPools = [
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

  function getRandomPoolItem(poolIndex) {
    const pool = compilationPools[poolIndex];
    const randomIndex = Math.floor(Math.random() * pool.length);
    return pool[randomIndex];
  }

  function updateLoaderProgress(sec) {
    const percent = (sec / 5) * 100;
    linearProgressBar.style.width = `${percent}%`;

    const strokeOffset =
      CIRCLE_CIRCUMFERENCE - (percent / 100) * CIRCLE_CIRCUMFERENCE;
    circleFill.style.strokeDashoffset = strokeOffset;

    const remaining = 5 - sec;
    circleTimerText.textContent = `${remaining}s`;

    if (sec >= 1 && sec <= 5) {
      loaderStatusText.textContent = getRandomPoolItem(sec - 1);
    }
  }

  // 0. MOBILE HAMBURGER DRAWER LOGIC
  const toggleDrawer = (forceState) => {
    const isOpen =
      forceState !== undefined
        ? forceState
        : !mobileDrawer.classList.contains("open");
    mobileDrawer.classList.toggle("open", isOpen);
    hamburgerBtn.classList.toggle("active", isOpen);
    hamburgerBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    hamburgerBtn.textContent = isOpen ? "✕" : "☰";
  };

  hamburgerBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleDrawer();
  });

  document.addEventListener("click", (e) => {
    if (!mainHeader.contains(e.target)) {
      toggleDrawer(false);
    }
  });

  // 1. LIGHT / DARK THEME TOGGLE LOGIC
  const savedTheme = localStorage.getItem("df_theme") || "dark";

  const applyTheme = (theme) => {
    const isLight = theme === "light";
    document.body.classList.toggle("light-theme", isLight);
    themeToggleTargets.forEach((btn) => {
      btn.setAttribute(
        "title",
        isLight ? "Light Matrix Active" : "Dark Cyberpunk Active",
      );
      btn.textContent = isLight ? "☀️" : "⚡";
    });
  };

  applyTheme(savedTheme);

  themeToggleTargets.forEach((btn) => {
    btn.addEventListener("click", () => {
      const currentIsLight = document.body.classList.contains("light-theme");
      const nextTheme = currentIsLight ? "dark" : "light";
      localStorage.setItem("df_theme", nextTheme);
      applyTheme(nextTheme);
    });
  });

  // 2. CONDITIONAL SEGMENT MODE HELPERS
  function isCustomSegmentMode() {
    return metaInputs.hub.value.trim() === CUSTOM_HUB_VALUE;
  }

  function getActiveSegmentElement() {
    return isCustomSegmentMode() ? segmentCustom : segmentSelect;
  }

  function getActiveSegmentValue() {
    return getActiveSegmentElement().value.trim();
  }

  function syncSegmentMode() {
    const customMode = isCustomSegmentMode();

    if (customMode) {
      segmentSelect.style.display = "none";
      segmentSelect.disabled = true;

      segmentCustom.style.display = "block";
      segmentCustom.disabled = false;

      segmentLabel.setAttribute("for", "segmentCustom");
      segmentHint.textContent = "(Enter Custom Tier / Championship)";
      errSegment.textContent = "Please enter a Custom Expert Segment.";
    } else {
      segmentCustom.style.display = "none";
      segmentCustom.disabled = true;

      segmentSelect.style.display = "block";
      segmentSelect.disabled = false;

      segmentLabel.setAttribute("for", "segment");
      segmentHint.textContent = "(Select Difficulty Tier)";
      errSegment.textContent = "Please select an Expert Segment.";
    }

    const activeEl = getActiveSegmentElement();
    if (activeEl.classList.contains("invalid")) {
      errSegment.style.display = "block";
    } else {
      errSegment.style.display = "none";
    }
  }

  // 3. AUTO-LATEX CONVERSION HELPERS
  function convertPlainToLatex(plainStr) {
    if (!plainStr) return "";
    let tex = plainStr.trim();

    // Convert fractions like (a)/(b) -> \frac{a}{b}
    tex = tex.replace(/\(([^()]+)\)\s*\/\s*\(([^()]+)\)/g, "\\frac{$1}{$2}");

    // Convert square roots like sqrt(x) -> \sqrt{x}
    tex = tex.replace(/sqrt\(([^()]+)\)/gi, "\\sqrt{$1}");

    // Convert multi-character exponents like 2^12 or x^(n+1) -> 2^{12} or x^{n+1}
    tex = tex.replace(/\^\(([^()]+)\)/g, "^{$1}");
    tex = tex.replace(/\^([a-zA-Z0-9\-+]{2,})/g, "^{$1}");

    // Convert relational operators <=, >=, !=
    tex = tex.replace(/<=/g, "\\le ");
    tex = tex.replace(/>=/g, "\\ge ");
    tex = tex.replace(/!=/g, "\\ne ");

    // Clean double spaces
    tex = tex.replace(/\s+/g, " ").trim();

    // Wrap in $ ... $ if not already wrapped
    if (!tex.startsWith("$") && !tex.endsWith("$")) {
      tex = `$${tex}$`;
    }
    return tex;
  }

  function cleanStatementText(rawText) {
    if (!rawText) return "";
    return rawText
      .replace(/[\r\n]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  // 4. DYNAMIC QUESTION ROW CREATION (WITH TAG CHIPS & SOLVE HINT)
  function createQuestionRow(allowRemove = true) {
    const row = document.createElement("div");
    row.className = "css-input-row question-row";
    row.style.flexDirection = "column";
    row.style.alignItems = "stretch";
    row.style.padding = "16px";
    row.style.border = "1px solid var(--border-color)";
    row.style.borderRadius = "8px";
    row.style.background = "rgba(168, 85, 247, 0.03)";

    const headerBar = document.createElement("div");
    headerBar.style.display = "flex";
    headerBar.style.justifyContent = "space-between";
    headerBar.style.alignItems = "center";
    headerBar.style.marginBottom = "8px";

    const indexLabel = document.createElement("label");
    indexLabel.className = "question-index-label";
    indexLabel.style.fontFamily = "'Fira Code', monospace";
    indexLabel.style.color = "var(--primary-neon)";
    indexLabel.textContent = "Question #1";

    headerBar.appendChild(indexLabel);

    if (allowRemove) {
      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "btn-remove-css";
      removeBtn.title = "Remove Question";
      removeBtn.textContent = "✕";
      removeBtn.style.width = "32px";
      removeBtn.style.height = "32px";
      removeBtn.style.fontSize = "0.9rem";

      removeBtn.addEventListener("click", () => {
        row.remove();
        reindexQuestions();
        checkFormValidation();
      });

      headerBar.appendChild(removeBtn);
    }

    // 1. Question Statement
    const stmtInput = document.createElement("textarea");
    stmtInput.className = "q-statement-input";
    stmtInput.placeholder =
      "1. Question Statement (e.g., Find the number of divisors of 2^12 * 3^5)";
    stmtInput.style.minHeight = "65px";
    stmtInput.style.marginBottom = "8px";

    // 2. GitHub-Style Interactive Tag Chips Container
    const tags = [];
    const tagContainer = document.createElement("div");
    tagContainer.className = "tag-chip-container";

    const tagInput = document.createElement("input");
    tagInput.type = "text";
    tagInput.className = "tag-chip-input";
    tagInput.placeholder =
      "2. Problem Tags (Type a tag word and press Space to add pill...)";

    const renderTags = () => {
      tagContainer.querySelectorAll(".tag-chip").forEach((el) => el.remove());

      tags.forEach((tag, idx) => {
        const chip = document.createElement("span");
        chip.className = "tag-chip";

        const chipLabel = document.createElement("span");
        chipLabel.textContent = tag;

        const chipRemove = document.createElement("button");
        chipRemove.type = "button";
        chipRemove.className = "tag-chip-remove";
        chipRemove.title = `Remove ${tag}`;
        chipRemove.setAttribute("aria-label", `Remove tag ${tag}`);
        chipRemove.textContent = "×";

        chipRemove.addEventListener("click", (e) => {
          e.stopPropagation();
          tags.splice(idx, 1);
          tagContainer.dataset.touched = "true";
          renderTags();
          tagInput.focus();
          checkFormValidation();
        });

        chip.appendChild(chipLabel);
        chip.appendChild(chipRemove);
        tagContainer.insertBefore(chip, tagInput);
      });

      tagInput.placeholder =
        tags.length > 0
          ? "Add another tag (Space)..."
          : "2. Problem Tags (Type a tag word and press Space to add pill...)";
    };

    const addTagsFromRaw = (raw) => {
      const candidates = raw
        .split(/\s+/)
        .map((t) => t.trim())
        .filter((t) => t.length > 0);

      let added = false;
      candidates.forEach((candidate) => {
        const isDuplicate = tags.some(
          (existing) => existing.toLowerCase() === candidate.toLowerCase(),
        );
        if (!isDuplicate) {
          tags.push(candidate);
          added = true;
        }
      });

      if (added) {
        renderTags();
      }
      return added;
    };

    tagContainer.addEventListener("click", () => {
      tagInput.focus();
    });

    tagInput.addEventListener("keydown", (e) => {
      if (e.key === " " || e.code === "Space" || e.key === "Enter") {
        e.preventDefault();
        const trimmed = tagInput.value.trim();
        if (trimmed.length > 0) {
          addTagsFromRaw(trimmed);
          tagInput.value = "";
        } else {
          tagInput.value = "";
        }
        tagContainer.dataset.touched = "true";
        checkFormValidation();
      } else if (
        e.key === "Backspace" &&
        tagInput.value === "" &&
        tags.length > 0
      ) {
        tags.pop();
        tagContainer.dataset.touched = "true";
        renderTags();
        checkFormValidation();
      }
    });

    tagInput.addEventListener("input", () => {
      if (/\s$/.test(tagInput.value)) {
        const trimmed = tagInput.value.trim();
        if (trimmed.length > 0) {
          addTagsFromRaw(trimmed);
        }
        tagInput.value = "";
        tagContainer.dataset.touched = "true";
      }
      checkFormValidation();
    });

    tagInput.addEventListener("blur", () => {
      tagContainer.dataset.touched = "true";
      checkFormValidation();
    });

    tagContainer.appendChild(tagInput);

    // Expose tag getter on row element
    row.getTags = () => [...tags];

    // 3. Single-Value Answer
    const ansInput = document.createElement("input");
    ansInput.type = "text";
    ansInput.className = "q-answer-input";
    ansInput.placeholder = "3. Single-Value Answer (e.g., 78)";

    // 4. Mandatory Solve Hint (Minimum 60 Characters)
    const solveHintWrapper = document.createElement("div");
    solveHintWrapper.className = "q-solve-hint-wrapper";

    const solveHintHeader = document.createElement("div");
    solveHintHeader.className = "q-solve-hint-header";

    const solveHintLabel = document.createElement("span");
    solveHintLabel.className = "q-solve-hint-label";
    solveHintLabel.textContent = "4. Solve Hint (Mandatory — min 60 chars)";

    const hintCounter = document.createElement("span");
    hintCounter.className = "q-hint-counter";
    hintCounter.textContent = `0 / ${MIN_SOLVE_HINT_CHARS} min chars`;

    solveHintHeader.appendChild(solveHintLabel);
    solveHintHeader.appendChild(hintCounter);

    const solveHintInput = document.createElement("textarea");
    solveHintInput.className = "q-solve-hint-input";
    solveHintInput.placeholder =
      "4. Solve Hint (Explain the key insight or approach to solve this problem — minimum 60 characters)";

    solveHintWrapper.appendChild(solveHintHeader);
    solveHintWrapper.appendChild(solveHintInput);

    const errSpan = document.createElement("span");
    errSpan.className = "error-msg q-error";
    errSpan.textContent =
      "Statement, Problem Tags, Answer, and Solve Hint (min 60 chars) are required.";

    [stmtInput, ansInput].forEach((el) => {
      el.addEventListener("input", () => {
        el.dataset.touched = "true";
        checkFormValidation();
      });
      el.addEventListener("blur", () => {
        el.dataset.touched = "true";
        checkFormValidation();
      });
    });

    solveHintInput.addEventListener("input", () => {
      solveHintInput.dataset.touched = "true";
      checkFormValidation();
    });

    solveHintInput.addEventListener("blur", () => {
      solveHintInput.dataset.touched = "true";
      checkFormValidation();
    });

    row.appendChild(headerBar);
    row.appendChild(stmtInput);
    row.appendChild(tagContainer);
    row.appendChild(ansInput);
    row.appendChild(solveHintWrapper);
    row.appendChild(errSpan);

    return row;
  }

  function reindexQuestions() {
    const rows = questionInputWrapper.querySelectorAll(".question-row");
    const count = rows.length;

    rows.forEach((row, idx) => {
      const label = row.querySelector(".question-index-label");
      if (label) {
        label.textContent = `Question #${idx + 1}`;
      }
      const removeBtn = row.querySelector(".btn-remove-css");
      if (removeBtn) {
        removeBtn.style.display = count > 1 ? "flex" : "none";
      }
    });

    questionCounterHint.textContent = `(${count}/${MAX_QUESTIONS} Questions Added)`;

    if (count >= MAX_QUESTIONS) {
      btnAddQuestion.disabled = true;
      btnAddQuestion.style.display = "none";
    } else {
      btnAddQuestion.disabled = false;
      btnAddQuestion.style.display = "inline-flex";
    }
  }

  function initializeQuestions() {
    questionInputWrapper.innerHTML = "";
    const firstRow = createQuestionRow(true);
    questionInputWrapper.appendChild(firstRow);
    reindexQuestions();
  }

  btnAddQuestion.addEventListener("click", () => {
    const currentCount =
      questionInputWrapper.querySelectorAll(".question-row").length;
    if (currentCount >= MAX_QUESTIONS) return;

    const newRow = createQuestionRow(true);
    questionInputWrapper.appendChild(newRow);
    reindexQuestions();
    newRow.querySelector(".q-statement-input").focus();
    checkFormValidation();
  });

  // 5. GLOBAL FORM VALIDATION & DYNAMIC RED VALIDATION NOTICE BOX ENGINE
  function checkFormValidation() {
    const missingRequirements = [];

    const hubValid = metaInputs.hub.value.trim() !== "";
    const customMode = isCustomSegmentMode();
    const segmentValid = getActiveSegmentValue() !== "";
    const setIdValid = metaInputs.set_id.value.trim() !== "";

    if (!hubValid) missingRequirements.push("Select Main Hub");
    if (!segmentValid) {
      missingRequirements.push(
        customMode ? "Enter Custom Expert Segment" : "Select Expert Segment",
      );
    }
    if (!setIdValid) missingRequirements.push("Enter Set ID");

    const rows = Array.from(
      questionInputWrapper.querySelectorAll(".question-row"),
    );
    const totalRows = rows.length;

    if (totalRows < MAX_QUESTIONS) {
      const remaining = MAX_QUESTIONS - totalRows;
      missingRequirements.push(
        `Add ${remaining} more question${remaining === 1 ? "" : "s"} (${totalRows}/${MAX_QUESTIONS})`,
      );
    }

    const statementFreq = {};
    const rowDetails = rows.map((row, idx) => {
      const stmtEl = row.querySelector(".q-statement-input");
      const tagContainer = row.querySelector(".tag-chip-container");
      const tagInput = row.querySelector(".tag-chip-input");
      const ansEl = row.querySelector(".q-answer-input");
      const solveHintEl = row.querySelector(".q-solve-hint-input");
      const hintCounterEl = row.querySelector(".q-hint-counter");
      const errEl = row.querySelector(".q-error");

      const stmtVal = cleanStatementText(stmtEl.value);
      const tagsArr = typeof row.getTags === "function" ? row.getTags() : [];
      const tagPending = tagInput ? tagInput.value.trim() : "";
      const ansVal = ansEl.value.trim();
      const hintVal = solveHintEl.value.trim();

      if (stmtVal !== "") {
        const norm = stmtVal.toLowerCase();
        statementFreq[norm] = (statementFreq[norm] || 0) + 1;
      }

      return {
        qNum: idx + 1,
        stmtEl,
        tagContainer,
        tagPending,
        ansEl,
        solveHintEl,
        hintCounterEl,
        errEl,
        stmtVal,
        tagsArr,
        ansVal,
        hintVal,
      };
    });

    let duplicateFound = false;

    rowDetails.forEach((item) => {
      const {
        qNum,
        stmtEl,
        tagContainer,
        tagPending,
        ansEl,
        solveHintEl,
        hintCounterEl,
        errEl,
        stmtVal,
        tagsArr,
        ansVal,
        hintVal,
      } = item;

      const isDup = stmtVal !== "" && statementFreq[stmtVal.toLowerCase()] > 1;
      if (isDup) duplicateFound = true;

      const hasStmt = stmtVal !== "";
      const hasTags = tagsArr.length > 0;
      const hasAns = ansVal !== "";
      const hintLen = hintVal.length;
      const hasValidHint = hintLen >= MIN_SOLVE_HINT_CHARS;

      const anyTouched =
        hasStmt ||
        hasTags ||
        tagPending !== "" ||
        hasAns ||
        hintLen > 0 ||
        stmtEl.dataset.touched === "true" ||
        tagContainer.dataset.touched === "true" ||
        ansEl.dataset.touched === "true" ||
        solveHintEl.dataset.touched === "true";

      // Statement input border state
      if (!hasStmt) {
        stmtEl.classList.remove("valid", "invalid");
        if (anyTouched) stmtEl.classList.add("invalid");
      } else if (isDup) {
        stmtEl.classList.remove("valid");
        stmtEl.classList.add("invalid");
      } else {
        stmtEl.classList.remove("invalid");
        stmtEl.classList.add("valid");
      }

      // Tag chip container border state
      if (hasTags) {
        tagContainer.classList.remove("invalid");
        tagContainer.classList.add("valid");
      } else if (anyTouched || tagPending !== "") {
        tagContainer.classList.remove("valid");
        tagContainer.classList.add("invalid");
      } else {
        tagContainer.classList.remove("valid", "invalid");
      }

      // Answer input border state
      if (hasAns) {
        ansEl.classList.remove("invalid");
        ansEl.classList.add("valid");
      } else if (anyTouched) {
        ansEl.classList.remove("valid");
        ansEl.classList.add("invalid");
      } else {
        ansEl.classList.remove("valid", "invalid");
      }

      // Solve Hint live character counter & border state
      hintCounterEl.textContent = hasValidHint
        ? `${hintLen} / ${MIN_SOLVE_HINT_CHARS} min chars ✓`
        : `${hintLen} / ${MIN_SOLVE_HINT_CHARS} min chars`;

      if (hasValidHint) {
        solveHintEl.classList.remove("invalid");
        solveHintEl.classList.add("valid");
        hintCounterEl.classList.remove("under-min");
        hintCounterEl.classList.add("met-min");
      } else {
        solveHintEl.classList.remove("valid");
        solveHintEl.classList.add("invalid");
        hintCounterEl.classList.remove("met-min");
        if (hintLen > 0 || anyTouched) {
          hintCounterEl.classList.add("under-min");
        } else {
          hintCounterEl.classList.remove("under-min");
        }
      }

      // Inline card error hint
      const cardErrors = [];
      if (isDup) {
        cardErrors.push(
          "Duplicate question statement detected. Each question must be unique.",
        );
      }
      if (anyTouched && (!hasStmt || !hasTags || !hasAns)) {
        const missingFields = [];
        if (!hasStmt) missingFields.push("Statement");
        if (!hasTags)
          missingFields.push("Problem Tags (press Space to add at least 1 pill)");
        if (!hasAns) missingFields.push("Single-Value Answer");
        cardErrors.push(`Required: ${missingFields.join(", ")}.`);
      }
      if ((anyTouched || hintLen > 0) && !hasValidHint) {
        cardErrors.push(
          `Solve Hint must be at least ${MIN_SOLVE_HINT_CHARS} characters (${hintLen}/${MIN_SOLVE_HINT_CHARS}).`,
        );
      }

      if (cardErrors.length > 0) {
        errEl.textContent = cardErrors.join(" ");
        errEl.style.display = "block";
      } else {
        errEl.style.display = "none";
      }

      // Exact per-question missing items for the Red Validation Status Box
      const qMissingParts = [];
      if (!hasStmt) qMissingParts.push("Statement");
      if (!hasTags) qMissingParts.push("Tags");
      if (!hasAns) qMissingParts.push("Answer");

      if (qMissingParts.length > 0) {
        missingRequirements.push(
          `Question #${qNum} ${qMissingParts.join(", ")} missing`,
        );
      }
      if (!hasValidHint) {
        missingRequirements.push(
          hintLen === 0
            ? `Question #${qNum} Solve Hint (min ${MIN_SOLVE_HINT_CHARS} chars)`
            : `Question #${qNum} Solve Hint (${hintLen}/${MIN_SOLVE_HINT_CHARS} chars)`,
        );
      }
      if (isDup) {
        missingRequirements.push(`Question #${qNum} duplicate statement`);
      }
    });

    // Keep Generate button text static and clean at all times
    btnGenerate.textContent = "GENERATE GOLDEN JSON ⚡";

    if (missingRequirements.length > 0 || duplicateFound) {
      btnGenerate.disabled = true;
      btnGenerate.classList.remove("valid-ready");
      validationStatusBox.textContent = `⚠️ Incomplete: ${missingRequirements.join(" • ")}`;
      validationStatusBox.classList.add("visible");
      return false;
    }

    // 100% of requirements satisfied
    validationStatusBox.classList.remove("visible");
    validationStatusBox.textContent = "";
    btnGenerate.disabled = false;
    btnGenerate.classList.add("valid-ready");
    return true;
  }

  // Metadata Event Wiring (Hub, Conditional Segment, Set ID)
  const attachMetaValidation = (el, errSpan, isHub = false) => {
    const handleMetaChange = () => {
      if (isHub) {
        syncSegmentMode();
      }
      const valid = el.value.trim() !== "";
      if (valid) {
        el.classList.remove("invalid");
        el.classList.add("valid");
        if (errSpan) errSpan.style.display = "none";
      } else {
        el.classList.remove("valid");
        el.classList.add("invalid");
        if (errSpan) errSpan.style.display = "block";
      }
      checkFormValidation();
    };

    el.addEventListener("input", handleMetaChange);
    el.addEventListener("change", handleMetaChange);
    el.addEventListener("blur", handleMetaChange);
  };

  attachMetaValidation(metaInputs.hub, document.getElementById("err-hub"), true);
  attachMetaValidation(metaInputs.set_id, document.getElementById("err-set_id"));
  attachMetaValidation(segmentSelect, errSegment);
  attachMetaValidation(segmentCustom, errSegment);

  // 6. GENERATE GOLDEN JSON SUBMISSION & CONFIRMATION EVENT INTERCEPTOR
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    if (isGenerating || !checkFormValidation()) return;

    const confirmed = confirm(
      "Initiate Golden Question Bank JSON Compilation? Sure?",
    );
    if (!confirmed) {
      return;
    }

    isGenerating = true;
    btnGenerate.disabled = true;
    formSection.classList.add("blurred");

    currentCompilationSecond = 0;
    updateLoaderProgress(0);
    circleTimerText.textContent = "5s";
    loaderStatusText.textContent =
      compilationPools[0][
        Math.floor(Math.random() * compilationPools[0].length)
      ];
    loaderOverlay.classList.add("active");

    compilationInterval = setInterval(() => {
      currentCompilationSecond++;
      updateLoaderProgress(currentCompilationSecond);

      if (currentCompilationSecond >= 5) {
        clearInterval(compilationInterval);
        setTimeout(() => {
          executeSuccessfulCompilation();
        }, 400);
      }
    }, 1000);
  });

  // 7. ABORT PROTOCOL
  btnAbort.addEventListener("click", () => {
    if (!isGenerating) return;

    if (compilationInterval) {
      clearInterval(compilationInterval);
      compilationInterval = null;
    }

    loaderOverlay.classList.remove("active");
    formSection.classList.remove("blurred");
    isGenerating = false;
    checkFormValidation();
  });

  function executeSuccessfulCompilation() {
    loaderOverlay.classList.remove("active");

    const segmentVal = getActiveSegmentValue();
    const setIdVal = metaInputs.set_id.value.trim();
    const hubVal = metaInputs.hub.value.trim();

    const rows = Array.from(
      questionInputWrapper.querySelectorAll(".question-row"),
    );
    const problemsArray = rows.map((row, idx) => {
      const plainStmt = cleanStatementText(
        row.querySelector(".q-statement-input").value,
      );
      const latexStmt = convertPlainToLatex(plainStmt);
      const tagsArr = typeof row.getTags === "function" ? row.getTags() : [];
      const ansVal = row.querySelector(".q-answer-input").value.trim();
      const solveHintVal = row
        .querySelector(".q-solve-hint-input")
        .value.trim();

      return {
        q_index: idx + 1,
        statement_plain: plainStmt,
        statement_latex: latexStmt,
        tags: tagsArr,
        answer: ansVal,
        solve_hint: solveHintVal,
      };
    });

    const goldenPayload = {
      schema_version: "1.2",
      ecosystem: "Arithmo-Edge",
      mode: "Expert",
      segment: segmentVal,
      set_id: setIdVal,
      hub: hubVal,
      tags_visibility: "unrated_practice_only",
      hidden_during_live_contest: true,
      problem_count: 10,
      problems: problemsArray,
    };

    const sanitizePart = (str) =>
      str
        .trim()
        .replace(/\s+/g, "_")
        .replace(/[^a-zA-Z0-9_\-]/g, "")
        .replace(/_+/g, "_")
        .replace(/^_+|_+$/g, "") || "Custom";

    lastGeneratedFilename = `${sanitizePart(segmentVal)}_${sanitizePart(hubVal)}_${sanitizePart(setIdVal)}.json`;

    const compiledJson = JSON.stringify(goldenPayload, null, 2);
    codeOutput.textContent = compiledJson;

    formSection.style.display = "none";
    formSection.classList.remove("blurred");
    outputCard.style.display = "block";
    setTimeout(() => {
      outputCard.classList.add("visible");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 50);

    setTimeout(() => {
      isGenerating = false;
      checkFormValidation();
    }, 500);
  }

  // 8. REAL-TIME REFRESH INTEGRATION & ALERT MESSAGE
  btnRefreshAll.addEventListener("click", () => {
    const hasMetaValue =
      metaInputs.hub.value.trim() !== "" ||
      metaInputs.set_id.value.trim() !== "" ||
      segmentSelect.value.trim() !== "" ||
      segmentCustom.value.trim() !== "";

    const rows = Array.from(
      questionInputWrapper.querySelectorAll(".question-row"),
    );
    const hasQuestionValue = rows.some(
      (r) =>
        r.querySelector(".q-statement-input").value.trim() !== "" ||
        (typeof r.getTags === "function" && r.getTags().length > 0) ||
        r.querySelector(".tag-chip-input").value.trim() !== "" ||
        r.querySelector(".q-answer-input").value.trim() !== "" ||
        r.querySelector(".q-solve-hint-input").value.trim() !== "",
    );

    if (!hasMetaValue && !hasQuestionValue && rows.length === 1) return;

    const refreshConfirmed = confirm(
      "Are you sure you want to reset and clear all fields?",
    );
    if (!refreshConfirmed) return;

    metaInputs.hub.value = "";
    metaInputs.hub.classList.remove("valid", "invalid");
    metaInputs.set_id.value = "";
    metaInputs.set_id.classList.remove("valid", "invalid");

    segmentSelect.value = "";
    segmentSelect.classList.remove("valid", "invalid");
    segmentCustom.value = "";
    segmentCustom.classList.remove("valid", "invalid");
    syncSegmentMode();

    document
      .querySelectorAll(".error-msg")
      .forEach((msg) => (msg.style.display = "none"));

    initializeQuestions();
    checkFormValidation();
    window.scrollTo({ top: 0, behavior: "smooth" });

    const originalText = btnRefreshAll.innerHTML;
    btnRefreshAll.innerHTML = "REFRESHED! 🔄";
    btnRefreshAll.style.boxShadow = "0 0 20px #A855F7";

    setTimeout(() => {
      btnRefreshAll.innerHTML = originalText;
      btnRefreshAll.style.boxShadow = "";
    }, 1500);
  });

  // 9. COPY TO CLIPBOARD UTILITY
  btnCopy.addEventListener("click", () => {
    const rawText = codeOutput.textContent;
    if (!rawText) return;

    navigator.clipboard.writeText(rawText).then(() => {
      const originalText = btnCopy.innerHTML;
      btnCopy.innerHTML = "COPIED! ✨";
      btnCopy.style.borderColor = "var(--secondary-neon)";
      btnCopy.style.color = "var(--secondary-neon)";
      btnCopy.style.boxShadow = "var(--shadow-lime)";

      setTimeout(() => {
        btnCopy.innerHTML = originalText;
        btnCopy.style.borderColor = "";
        btnCopy.style.color = "";
        btnCopy.style.boxShadow = "";
      }, 1500);
    });
  });

  // 10. DOWNLOAD .JSON UTILITY WITH EXACT FILENAME FORMAT
  btnDownloadJson.addEventListener("click", () => {
    const rawJson = codeOutput.textContent;
    if (!rawJson) return;

    const blob = new Blob([rawJson], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const downloadLink = document.createElement("a");
    downloadLink.href = url;
    downloadLink.download = lastGeneratedFilename;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
    URL.revokeObjectURL(url);

    const originalText = btnDownloadJson.innerHTML;
    btnDownloadJson.innerHTML = "DOWNLOADED! ✅";
    setTimeout(() => {
      btnDownloadJson.innerHTML = originalText;
    }, 1500);
  });

  // 11. REGENERATE RESET CONTROL
  btnGenerateAgain.addEventListener("click", () => {
    outputCard.classList.remove("visible");
    setTimeout(() => {
      outputCard.style.display = "none";
      codeOutput.textContent = "";
      formSection.style.display = "block";
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 300);

    checkFormValidation();
  });

  // Initial UI Setup
  syncSegmentMode();
  initializeQuestions();
  checkFormValidation();
});
