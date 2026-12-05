import { MAX_QUESTIONS, MIN_HINT_CHARS } from "../config/constants.js";

export function createQuestionRow({ allowRemove = true, onValidate }) {
  const notifyValidation = () => {
    if (typeof onValidate === "function") {
      onValidate();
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
      notifyValidation();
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
        notifyValidation();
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
      notifyValidation();
    } else if (
      e.key === "Backspace" &&
      tagInput.value === "" &&
      tags.length > 0
    ) {
      tags.pop();
      tagContainer.dataset.touched = "true";
      renderTags();
      notifyValidation();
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
    notifyValidation();
  });

  tagInput.addEventListener("blur", () => {
    tagContainer.dataset.touched = "true";
    notifyValidation();
  });

  tagContainer.appendChild(tagInput);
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
  solveHintLabel.textContent = `4. Solve Hint (Mandatory — min ${MIN_HINT_CHARS} chars)`;

  const hintCounter = document.createElement("span");
  hintCounter.className = "q-hint-counter";
  hintCounter.textContent = `0 / ${MIN_HINT_CHARS} min chars`;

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

  [stmtInput, ansInput, solveHintInput].forEach((el) => {
    el.addEventListener("input", () => {
      el.dataset.touched = "true";
      notifyValidation();
    });
    el.addEventListener("blur", () => {
      el.dataset.touched = "true";
      notifyValidation();
    });
  });

  row.appendChild(headerBar);
  row.appendChild(stmtInput);
  row.appendChild(tagContainer);
  row.appendChild(ansInput);
  row.appendChild(solveHintWrapper);
  row.appendChild(errSpan);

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
}) {
  questionInputWrapper.innerHTML = "";
  const firstRow = createQuestionRow({ allowRemove: true, onValidate });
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
}) {
  btnAddQuestion.addEventListener("click", () => {
    const currentCount =
      questionInputWrapper.querySelectorAll(".question-row").length;
    if (currentCount >= MAX_QUESTIONS) return;

    const newRow = createQuestionRow({ allowRemove: true, onValidate });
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
  });
}
