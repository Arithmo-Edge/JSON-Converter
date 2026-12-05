import {
  MAX_QUESTIONS,
  MIN_HINT_CHARS,
  MIN_TAGS_PER_QUESTION,
} from "../config/constants.js";
import {
  cleanStatementText,
  convertPlainToLatex,
} from "../core/latexConverter.js";

function renderMathSegment(text, targetEl, displayMode = false) {
  const span = document.createElement("span");
  if (typeof window.katex !== "undefined") {
    window.katex.render(text, span, {
      throwOnError: false,
      displayMode,
    });
  } else {
    span.textContent = text;
  }
  targetEl.appendChild(span);
}

function renderLatexPreviewContent(rawStatement, contentEl) {
  contentEl.innerHTML = "";
  const cleaned = cleanStatementText(rawStatement);

  if (!cleaned) {
    const placeholder = document.createElement("span");
    placeholder.className = "latex-preview-placeholder";
    placeholder.textContent = "Live LaTeX Math Preview will appear here...";
    contentEl.appendChild(placeholder);
    return;
  }

  const latex = convertPlainToLatex(cleaned);

  if (typeof window.katex === "undefined") {
    contentEl.textContent = latex;
    window.addEventListener(
      "load",
      () => renderLatexPreviewContent(rawStatement, contentEl),
      { once: true },
    );
    return;
  }

  // If the user explicitly entered $...$ / $$...$$ delimiters, render those math blocks inline
  if (cleaned.includes("$")) {
    const parts = latex.split(/(\$\$[\s\S]+?\$\$|\$[^$]+\$)/g);
    parts.forEach((part) => {
      if (!part) return;
      if (part.startsWith("$$") && part.endsWith("$$") && part.length > 4) {
        renderMathSegment(part.slice(2, -2).trim(), contentEl, true);
      } else if (part.startsWith("$") && part.endsWith("$") && part.length > 2) {
        renderMathSegment(part.slice(1, -1).trim(), contentEl, false);
      } else {
        contentEl.appendChild(document.createTextNode(part));
      }
    });
    return;
  }

  // Strip the outer $...$ wrapper added by convertPlainToLatex()
  const inner =
    latex.startsWith("$") && latex.endsWith("$") && latex.length > 2
      ? latex.slice(1, -1).trim()
      : latex;

  // Tokenize mixed prose + math expressions so English words remain spaced while math renders via KaTeX
  const tokens = inner.split(/(\s+)/);
  const isProseWord = (token) =>
    /^[a-zA-Z]{2,}[.,;:!?]?$/.test(token) && !token.startsWith("\\");

  const hasProseAndSpaces =
    /\s/.test(inner) && tokens.some((tok) => isProseWord(tok));

  if (!hasProseAndSpaces) {
    renderMathSegment(inner, contentEl, false);
    return;
  }

  let mathBuffer = "";
  const flushMath = () => {
    const trimmed = mathBuffer.trim();
    if (trimmed) {
      if (/^[.,;:!?]+$/.test(trimmed)) {
        contentEl.appendChild(document.createTextNode(trimmed));
      } else {
        renderMathSegment(trimmed, contentEl, false);
      }
    }
    mathBuffer = "";
  };

  tokens.forEach((tok) => {
    if (!tok) return;
    if (/^\s+$/.test(tok)) {
      if (mathBuffer) {
        mathBuffer += tok;
      } else {
        contentEl.appendChild(document.createTextNode(tok));
      }
      return;
    }

    if (isProseWord(tok)) {
      const trailingSpace = mathBuffer.match(/\s+$/)?.[0] || "";
      mathBuffer = mathBuffer.replace(/\s+$/, "");
      flushMath();
      if (trailingSpace) {
        contentEl.appendChild(document.createTextNode(trailingSpace));
      }
      contentEl.appendChild(document.createTextNode(tok));
    } else {
      mathBuffer += tok;
    }
  });

  flushMath();
}

export function createQuestionRow({
  allowRemove = true,
  onValidate,
  onDataChange,
}) {
  const notifyChange = () => {
    if (typeof onValidate === "function") {
      onValidate();
    }
    if (typeof onDataChange === "function") {
      onDataChange();
    }
  };

  const row = document.createElement("div");
  row.className = "css-input-row question-row";
  row.style.flexDirection = "column";
  row.style.alignItems = "stretch";
  row.style.padding = "16px";
  row.style.border = "1px solid var(--border-color)";
  row.style.borderRadius = "8px";
  row.style.background = "rgba(168, 85, 247, 0.03)";

  // Header Bar (Index + Collapsed Summary + Collapse Toggle + Remove Button)
  const headerBar = document.createElement("div");
  headerBar.className = "question-card-header";

  const headerMain = document.createElement("div");
  headerMain.className = "question-header-main";

  const indexLabel = document.createElement("label");
  indexLabel.className = "question-index-label";
  indexLabel.style.fontFamily = "'Fira Code', monospace";
  indexLabel.style.color = "var(--primary-neon)";
  indexLabel.textContent = "Question #1";

  const collapsedSummary = document.createElement("span");
  collapsedSummary.className = "question-collapsed-summary";
  collapsedSummary.textContent =
    '— "No statement yet" [0 Tags] • ⚠️ Incomplete';

  headerMain.appendChild(indexLabel);
  headerMain.appendChild(collapsedSummary);

  const headerActions = document.createElement("div");
  headerActions.className = "question-header-actions";

  const collapseBtn = document.createElement("button");
  collapseBtn.type = "button";
  collapseBtn.className = "btn-collapse-question";
  collapseBtn.title = "Collapse Question";
  collapseBtn.setAttribute("aria-label", "Toggle collapse question");
  collapseBtn.setAttribute("aria-expanded", "true");
  collapseBtn.textContent = "▲";

  const setCollapsed = (collapsed) => {
    row.classList.toggle("collapsed", collapsed);
    collapseBtn.textContent = collapsed ? "▼" : "▲";
    collapseBtn.title = collapsed ? "Expand Question" : "Collapse Question";
    collapseBtn.setAttribute("aria-expanded", collapsed ? "false" : "true");
  };

  collapseBtn.addEventListener("click", () => {
    setCollapsed(!row.classList.contains("collapsed"));
  });

  headerActions.appendChild(collapseBtn);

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
      const wrapper = row.parentElement;
      const counterHint = document.getElementById("questionCounterHint");
      const addBtn = document.getElementById("btnAddQuestion");
      row.remove();
      if (wrapper && counterHint && addBtn) {
        reindexQuestions({
          questionInputWrapper: wrapper,
          questionCounterHint: counterHint,
          btnAddQuestion: addBtn,
        });
      }
      notifyChange();
    });

    headerActions.appendChild(removeBtn);
  }

  headerBar.appendChild(headerMain);
  headerBar.appendChild(headerActions);

  // Collapsible Body Container
  const cardBody = document.createElement("div");
  cardBody.className = "question-card-body";

  // 1. Question Statement
  const stmtMicroLabel = document.createElement("span");
  stmtMicroLabel.className = "q-field-micro-label q-field-micro-label--first";
  stmtMicroLabel.textContent = "01: QUESTION STATEMENT";

  const stmtInput = document.createElement("textarea");
  stmtInput.className = "q-statement-input";
  stmtInput.placeholder =
    "1. Question Statement (e.g., Find the number of divisors of 2^12 * 3^5)";
  stmtInput.style.minHeight = "65px";
  stmtInput.style.marginBottom = "8px";

  // 1b. Live KaTeX Math Preview Box
  const latexPreviewBox = document.createElement("div");
  latexPreviewBox.className = "latex-live-preview";

  const latexPreviewTag = document.createElement("span");
  latexPreviewTag.className = "latex-preview-tag";
  latexPreviewTag.textContent = "Live LaTeX Preview";

  const latexPreviewContent = document.createElement("div");
  latexPreviewContent.className = "latex-preview-content";

  latexPreviewBox.appendChild(latexPreviewTag);
  latexPreviewBox.appendChild(latexPreviewContent);

  const updatePreview = () => {
    renderLatexPreviewContent(stmtInput.value, latexPreviewContent);
  };
  updatePreview();

  // 2. GitHub-Style Interactive Tag Chips Container
  const tagsMicroLabel = document.createElement("span");
  tagsMicroLabel.className = "q-field-micro-label";
  tagsMicroLabel.textContent = `02: PROBLEM TAGS (MIN ${MIN_TAGS_PER_QUESTION} TAGS — PRESS SPACE)`;

  const tags = [];
  const tagContainer = document.createElement("div");
  tagContainer.className = "tag-chip-container";

  const tagInput = document.createElement("input");
  tagInput.type = "text";
  tagInput.className = "tag-chip-input";
  tagInput.placeholder = `2. Problem Tags (Type a tag word and press Space — min ${MIN_TAGS_PER_QUESTION} pills required...)`;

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
        notifyChange();
      });

      chip.appendChild(chipLabel);
      chip.appendChild(chipRemove);
      tagContainer.insertBefore(chip, tagInput);
    });

    if (tags.length === 0) {
      tagInput.placeholder = `2. Problem Tags (Type a tag word and press Space — min ${MIN_TAGS_PER_QUESTION} pills required...)`;
    } else if (tags.length < MIN_TAGS_PER_QUESTION) {
      const remaining = MIN_TAGS_PER_QUESTION - tags.length;
      tagInput.placeholder = `Add ${remaining} more tag${remaining === 1 ? "" : "s"} (Space)...`;
    } else {
      tagInput.placeholder = "Add another tag (Space)...";
    }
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
      notifyChange();
    } else if (
      e.key === "Backspace" &&
      tagInput.value === "" &&
      tags.length > 0
    ) {
      tags.pop();
      tagContainer.dataset.touched = "true";
      renderTags();
      notifyChange();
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
    notifyChange();
  });

  tagInput.addEventListener("blur", () => {
    tagContainer.dataset.touched = "true";
    notifyChange();
  });

  tagContainer.appendChild(tagInput);

  // 3. Single-Value Answer
  const ansMicroLabel = document.createElement("span");
  ansMicroLabel.className = "q-field-micro-label";
  ansMicroLabel.textContent = "03: SINGLE-VALUE ANSWER";

  const ansInput = document.createElement("input");
  ansInput.type = "text";
  ansInput.className = "q-answer-input";
  ansInput.placeholder = "3. Single-Value Answer (e.g., 78)";

  // 4. Mandatory Solve Hint (Minimum 30 Characters)
  const solveHintWrapper = document.createElement("div");
  solveHintWrapper.className = "q-solve-hint-wrapper";

  const solveHintHeader = document.createElement("div");
  solveHintHeader.className = "q-solve-hint-header";

  const solveHintLabel = document.createElement("span");
  solveHintLabel.className = "q-field-micro-label";
  solveHintLabel.textContent = `04: SOLVE HINT (MIN ${MIN_HINT_CHARS} CHARS)`;

  const hintCounter = document.createElement("span");
  hintCounter.className = "q-hint-counter";
  hintCounter.textContent = `0 / ${MIN_HINT_CHARS} min chars`;

  solveHintHeader.appendChild(solveHintLabel);
  solveHintHeader.appendChild(hintCounter);

  const solveHintInput = document.createElement("textarea");
  solveHintInput.className = "q-solve-hint-input";
  solveHintInput.placeholder = `4. Solve Hint (Explain the key insight or approach to solve this problem — minimum ${MIN_HINT_CHARS} characters)`;

  solveHintWrapper.appendChild(solveHintHeader);
  solveHintWrapper.appendChild(solveHintInput);

  const errSpan = document.createElement("span");
  errSpan.className = "error-msg q-error";
  errSpan.textContent = `Statement, Problem Tags (min ${MIN_TAGS_PER_QUESTION}), Answer, and Solve Hint (min ${MIN_HINT_CHARS} chars) are required.`;

  stmtInput.addEventListener("input", () => {
    stmtInput.dataset.touched = "true";
    updatePreview();
    notifyChange();
  });
  stmtInput.addEventListener("blur", () => {
    stmtInput.dataset.touched = "true";
    notifyChange();
  });

  [ansInput, solveHintInput].forEach((el) => {
    el.addEventListener("input", () => {
      el.dataset.touched = "true";
      notifyChange();
    });
    el.addEventListener("blur", () => {
      el.dataset.touched = "true";
      notifyChange();
    });
  });

  // Expose row helper methods
  row.getTags = () => [...tags];
  row.setTags = (newTags = []) => {
    tags.length = 0;
    if (Array.isArray(newTags)) {
      newTags.forEach((t) => {
        const clean = String(t).trim();
        if (
          clean &&
          !tags.some((existing) => existing.toLowerCase() === clean.toLowerCase())
        ) {
          tags.push(clean);
        }
      });
    }
    renderTags();
  };
  row.setCollapsed = setCollapsed;
  row.isCollapsed = () => row.classList.contains("collapsed");
  row.updatePreview = updatePreview;
  row.updateCollapsedSummary = ({ isReady, stmtVal, tagsCount }) => {
    const snippet = stmtVal
      ? stmtVal.length > 34
        ? `${stmtVal.slice(0, 34)}...`
        : stmtVal
      : "No statement yet";
    const tagLabel = tagsCount === 1 ? "Tag" : "Tags";
    const statusText = isReady ? "✅ Ready" : "⚠️ Incomplete";
    collapsedSummary.textContent = `— "${snippet}" [${tagsCount} ${tagLabel}] • ${statusText}`;
  };

  cardBody.appendChild(stmtMicroLabel);
  cardBody.appendChild(stmtInput);
  cardBody.appendChild(latexPreviewBox);
  cardBody.appendChild(tagsMicroLabel);
  cardBody.appendChild(tagContainer);
  cardBody.appendChild(ansMicroLabel);
  cardBody.appendChild(ansInput);
  cardBody.appendChild(solveHintWrapper);
  cardBody.appendChild(errSpan);

  row.appendChild(headerBar);
  row.appendChild(cardBody);

  return row;
}

export function reindexQuestions({
  questionInputWrapper,
  questionCounterHint,
  btnAddQuestion,
}) {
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

export function initializeQuestions({
  questionInputWrapper,
  questionCounterHint,
  btnAddQuestion,
  onValidate,
  onDataChange,
}) {
  questionInputWrapper.innerHTML = "";
  const firstRow = createQuestionRow({
    allowRemove: true,
    onValidate,
    onDataChange,
  });
  questionInputWrapper.appendChild(firstRow);
  reindexQuestions({
    questionInputWrapper,
    questionCounterHint,
    btnAddQuestion,
  });
}

export function wireAddQuestionButton({
  btnAddQuestion,
  questionInputWrapper,
  questionCounterHint,
  onValidate,
  onDataChange,
}) {
  btnAddQuestion.addEventListener("click", () => {
    const currentCount =
      questionInputWrapper.querySelectorAll(".question-row").length;
    if (currentCount >= MAX_QUESTIONS) return;

    const newRow = createQuestionRow({
      allowRemove: true,
      onValidate,
      onDataChange,
    });
    questionInputWrapper.appendChild(newRow);
    reindexQuestions({
      questionInputWrapper,
      questionCounterHint,
      btnAddQuestion,
    });
    newRow.querySelector(".q-statement-input").focus();
    if (typeof onValidate === "function") {
      onValidate();
    }
    if (typeof onDataChange === "function") {
      onDataChange();
    }
  });
}
