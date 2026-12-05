import {
  CUSTOM_HUB_VALUE,
  MAX_QUESTIONS,
  MIN_HINT_CHARS,
  MIN_TAGS_PER_QUESTION,
} from "../config/constants.js";
import { cleanStatementText } from "./latexConverter.js";

export function isCustomSegmentMode(hubEl) {
  return hubEl.value.trim() === CUSTOM_HUB_VALUE;
}

export function getActiveSegmentElement(refs) {
  return isCustomSegmentMode(refs.hub) ? refs.segmentCustom : refs.segmentSelect;
}

export function getActiveSegmentValue(refs) {
  return getActiveSegmentElement(refs).value.trim();
}

function setCylinderFill(el, percent, stage = "") {
  if (!el) return;
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  el.style.setProperty("--fill-percent", `${clamped}%`);
  if (stage) {
    el.dataset.fillStage = stage;
  } else {
    delete el.dataset.fillStage;
  }
}

export function validateRoundInfo(refs) {
  const customMode = isCustomSegmentMode(refs.hub);
  const val = refs.roundInfo.value.trim();

  if (val === "") {
    return {
      valid: false,
      inlineError: customMode
        ? "Contest & Round Name is required."
        : "Round Number is required (digits only).",
      statusError: customMode
        ? "Enter Contest & Round Name"
        : "Enter Round Number",
    };
  }

  if (customMode) {
    if (!/[a-zA-Z]/.test(val)) {
      return {
        valid: false,
        inlineError:
          "Contest & Round Name cannot be numbers only (must contain alphabetical text).",
        statusError:
          "Custom Contest requires Round Name with text, not numbers only",
      };
    }
    return { valid: true, inlineError: "", statusError: "" };
  }

  if (!/^\d+$/.test(val)) {
    return {
      valid: false,
      inlineError: "Round Number must contain digits only (e.g., 1, 05, 12).",
      statusError: "Round Number must be numeric",
    };
  }

  return { valid: true, inlineError: "", statusError: "" };
}

export function syncRoundMode(refs) {
  const customMode = isCustomSegmentMode(refs.hub);

  if (customMode) {
    refs.roundLabelText.textContent = "Contest & Round Name ";
    refs.roundHint.textContent =
      "(Full Contest & Round Title — Text Required)";
    refs.roundInfo.placeholder =
      "Contest & Round Name (e.g., Winter Invitational Round 1 — numbers only not allowed)";
  } else {
    refs.roundLabelText.textContent = "Round Number ";
    refs.roundHint.textContent = "(Digits Only e.g. 1, 05, 12)";
    refs.roundInfo.placeholder = "Round Number (e.g., 1, 05, 12)";
  }

  const hasValue = refs.roundInfo.value.trim() !== "";
  const wasTouched =
    refs.roundInfo.dataset.touched === "true" ||
    refs.roundInfo.classList.contains("invalid") ||
    refs.roundInfo.classList.contains("valid");

  if (hasValue || wasTouched) {
    const result = validateRoundInfo(refs);
    if (result.valid) {
      refs.roundInfo.classList.remove("invalid");
      refs.roundInfo.classList.add("valid");
      refs.errRoundInfo.style.display = "none";
    } else {
      refs.roundInfo.classList.remove("valid");
      refs.roundInfo.classList.add("invalid");
      refs.errRoundInfo.textContent = result.inlineError;
      refs.errRoundInfo.style.display = "block";
    }
  } else {
    refs.roundInfo.classList.remove("valid", "invalid");
    refs.errRoundInfo.style.display = "none";
  }
}

export function syncSegmentMode(refs) {
  const customMode = isCustomSegmentMode(refs.hub);

  if (customMode) {
    refs.segmentSelect.style.display = "none";
    refs.segmentSelect.disabled = true;

    refs.segmentCustom.style.display = "block";
    refs.segmentCustom.disabled = false;

    refs.segmentLabel.setAttribute("for", "segmentCustom");
    refs.segmentHint.textContent = "(Enter Custom Tier / Championship)";
    refs.errSegment.textContent = "Please enter a Custom Expert Segment.";
  } else {
    refs.segmentCustom.style.display = "none";
    refs.segmentCustom.disabled = true;

    refs.segmentSelect.style.display = "block";
    refs.segmentSelect.disabled = false;

    refs.segmentLabel.setAttribute("for", "segment");
    refs.segmentHint.textContent = "(Select Difficulty Tier)";
    refs.errSegment.textContent = "Please select an Expert Segment.";
  }

  const activeEl = getActiveSegmentElement(refs);
  if (activeEl.classList.contains("invalid")) {
    refs.errSegment.style.display = "block";
  } else {
    refs.errSegment.style.display = "none";
  }
}

export function checkFormValidation(refs) {
  const missingRequirements = [];

  const hubValid = refs.hub.value.trim() !== "";
  const customMode = isCustomSegmentMode(refs.hub);
  const roundCheck = validateRoundInfo(refs);
  const segmentValid = getActiveSegmentValue(refs) !== "";
  const setIdValid = refs.setId.value.trim() !== "";

  if (!hubValid) missingRequirements.push("Select Main Hub");
  if (!roundCheck.valid) missingRequirements.push(roundCheck.statusError);
  if (!segmentValid) {
    missingRequirements.push(
      customMode ? "Enter Custom Expert Segment" : "Select Expert Segment",
    );
  }
  if (!setIdValid) missingRequirements.push("Enter Set ID");

  // Update Liquid Cylinder Fill for Metadata Inputs
  setCylinderFill(refs.hub, hubValid ? 100 : 0);
  setCylinderFill(
    refs.roundInfo,
    roundCheck.valid ? 100 : refs.roundInfo.value.trim() !== "" ? 55 : 0,
  );
  setCylinderFill(
    refs.segmentSelect,
    refs.segmentSelect.value.trim() !== "" ? 100 : 0,
  );
  setCylinderFill(
    refs.segmentCustom,
    refs.segmentCustom.value.trim() !== "" ? 100 : 0,
  );
  setCylinderFill(refs.setId, setIdValid ? 100 : 0);

  const rows = Array.from(
    refs.questionInputWrapper.querySelectorAll(".question-row"),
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
      row,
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
  let readyCount = 0;

  rowDetails.forEach((item) => {
    const {
      qNum,
      row,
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
    const tagCount = tagsArr.length;
    const hasValidTags = tagCount >= MIN_TAGS_PER_QUESTION;
    const hasAns = ansVal !== "";
    const hintLen = hintVal.length;
    const hasValidHint = hintLen >= MIN_HINT_CHARS;

    const anyTouched =
      hasStmt ||
      tagCount > 0 ||
      tagPending !== "" ||
      hasAns ||
      hintLen > 0 ||
      stmtEl.dataset.touched === "true" ||
      tagContainer.dataset.touched === "true" ||
      ansEl.dataset.touched === "true" ||
      solveHintEl.dataset.touched === "true";

    // Statement input border state & liquid fill
    if (!hasStmt) {
      stmtEl.classList.remove("valid", "invalid");
      if (anyTouched) stmtEl.classList.add("invalid");
      setCylinderFill(stmtEl, 0);
    } else if (isDup) {
      stmtEl.classList.remove("valid");
      stmtEl.classList.add("invalid");
      setCylinderFill(stmtEl, 55);
    } else {
      stmtEl.classList.remove("invalid");
      stmtEl.classList.add("valid");
      setCylinderFill(stmtEl, 100);
    }

    // Tag chip container border state & proportional liquid fill (0%=0, 33%=1, 66%=2, 100%=3+)
    const tagFillPercent = hasValidTags
      ? 100
      : Math.floor((tagCount / MIN_TAGS_PER_QUESTION) * 100);

    if (hasValidTags) {
      tagContainer.classList.remove("invalid");
      tagContainer.classList.add("valid");
      setCylinderFill(tagContainer, 100, "full");
    } else if (anyTouched || tagCount > 0 || tagPending !== "") {
      tagContainer.classList.remove("valid");
      tagContainer.classList.add("invalid");
      setCylinderFill(tagContainer, tagFillPercent);
    } else {
      tagContainer.classList.remove("valid", "invalid");
      setCylinderFill(tagContainer, 0);
    }

    // Answer input border state & liquid fill
    if (hasAns) {
      ansEl.classList.remove("invalid");
      ansEl.classList.add("valid");
      setCylinderFill(ansEl, 100);
    } else if (anyTouched) {
      ansEl.classList.remove("valid");
      ansEl.classList.add("invalid");
      setCylinderFill(ansEl, 0);
    } else {
      ansEl.classList.remove("valid", "invalid");
      setCylinderFill(ansEl, 0);
    }

    // Solve Hint live character counter, proportional liquid fill & border state
    hintCounterEl.textContent = hasValidHint
      ? `${hintLen} / ${MIN_HINT_CHARS} min chars ✓`
      : `${hintLen} / ${MIN_HINT_CHARS} min chars`;

    const hintFillPercent =
      hintLen === 0 ? 0 : Math.min(100, (hintLen / MIN_HINT_CHARS) * 100);

    if (hasValidHint) {
      solveHintEl.classList.remove("invalid");
      solveHintEl.classList.add("valid");
      hintCounterEl.classList.remove("under-min");
      hintCounterEl.classList.add("met-min");
      setCylinderFill(solveHintEl, 100, "full");
    } else {
      solveHintEl.classList.remove("valid");
      solveHintEl.classList.add("invalid");
      hintCounterEl.classList.remove("met-min");
      if (hintLen > 0 || anyTouched) {
        hintCounterEl.classList.add("under-min");
      } else {
        hintCounterEl.classList.remove("under-min");
      }
      setCylinderFill(
        solveHintEl,
        hintFillPercent,
        hintFillPercent > 0 && hintFillPercent < 50 ? "low" : "",
      );
    }

    // Inline card error hint
    const cardErrors = [];
    if (isDup) {
      cardErrors.push(
        "Duplicate question statement detected. Each question must be unique.",
      );
    }
    if (anyTouched && (!hasStmt || !hasAns)) {
      const missingFields = [];
      if (!hasStmt) missingFields.push("Statement");
      if (!hasAns) missingFields.push("Single-Value Answer");
      cardErrors.push(`Required: ${missingFields.join(", ")}.`);
    }
    if ((anyTouched || tagCount > 0 || tagPending !== "") && !hasValidTags) {
      cardErrors.push(
        `At least ${MIN_TAGS_PER_QUESTION} tags required (${tagCount}/${MIN_TAGS_PER_QUESTION}).`,
      );
    }
    if ((anyTouched || hintLen > 0) && !hasValidHint) {
      cardErrors.push(
        `Solve Hint must be at least ${MIN_HINT_CHARS} characters (${hintLen}/${MIN_HINT_CHARS}).`,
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
    if (!hasAns) qMissingParts.push("Answer");

    if (qMissingParts.length > 0) {
      missingRequirements.push(
        `Question #${qNum} ${qMissingParts.join(", ")} missing`,
      );
    }
    if (!hasValidTags) {
      missingRequirements.push(
        `Question #${qNum} At least ${MIN_TAGS_PER_QUESTION} tags required (${tagCount}/${MIN_TAGS_PER_QUESTION})`,
      );
    }
    if (!hasValidHint) {
      missingRequirements.push(
        hintLen === 0
          ? `Question #${qNum} Solve Hint (min ${MIN_HINT_CHARS} chars)`
          : `Question #${qNum} Solve Hint (${hintLen}/${MIN_HINT_CHARS} chars)`,
      );
    }
    if (isDup) {
      missingRequirements.push(`Question #${qNum} duplicate statement`);
    }

    const isRowReady =
      hasStmt && !isDup && hasValidTags && hasAns && hasValidHint;
    if (isRowReady) readyCount++;
    row.dataset.valid = isRowReady ? "true" : "false";
    if (typeof row.updateCollapsedSummary === "function") {
      row.updateCollapsedSummary({
        isReady: isRowReady,
        stmtVal,
        tagsCount: tagsArr.length,
      });
    }
  });

  // Keep Generate button text static and clean at all times
  refs.btnGenerate.textContent = "GENERATE GOLDEN JSON ⚡";

  const isAllValid = missingRequirements.length === 0 && !duplicateFound;

  if (refs.stickyProgressPill) {
    if (isAllValid) {
      refs.stickyProgressPill.textContent =
        "✅ 10 / 10 READY — SCROLL TO GENERATE";
      refs.stickyProgressPill.classList.add("ready-all");
    } else {
      refs.stickyProgressPill.textContent = `⚡ MATRIX PROGRESS: ${readyCount} / ${MAX_QUESTIONS} READY`;
      refs.stickyProgressPill.classList.remove("ready-all");
    }
  }

  if (!isAllValid) {
    refs.btnGenerate.disabled = true;
    refs.btnGenerate.classList.remove("valid-ready");
    refs.validationStatusBox.textContent = `⚠️ Incomplete: ${missingRequirements.join(" • ")}`;
    refs.validationStatusBox.classList.add("visible");
    return false;
  }

  // 100% of requirements satisfied
  refs.validationStatusBox.classList.remove("visible");
  refs.validationStatusBox.textContent = "";
  refs.btnGenerate.disabled = false;
  refs.btnGenerate.classList.add("valid-ready");
  return true;
}

export function wireMetadataValidation(refs, onDataChange) {
  const notifyDataChange = () => {
    if (typeof onDataChange === "function") {
      onDataChange();
    }
  };

  const attachMetaValidation = (el, errSpan, isHub = false) => {
    const handleMetaChange = (event) => {
      if (isHub) {
        syncRoundMode(refs);
        syncSegmentMode(refs);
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
      checkFormValidation(refs);
      if (event?.type !== "blur") {
        notifyDataChange();
      }
    };

    el.addEventListener("input", handleMetaChange);
    el.addEventListener("change", handleMetaChange);
    el.addEventListener("blur", handleMetaChange);
  };

  const handleRoundChange = (event) => {
    refs.roundInfo.dataset.touched = "true";
    const result = validateRoundInfo(refs);
    if (result.valid) {
      refs.roundInfo.classList.remove("invalid");
      refs.roundInfo.classList.add("valid");
      refs.errRoundInfo.style.display = "none";
    } else {
      refs.roundInfo.classList.remove("valid");
      refs.roundInfo.classList.add("invalid");
      refs.errRoundInfo.textContent = result.inlineError;
      refs.errRoundInfo.style.display = "block";
    }
    checkFormValidation(refs);
    if (event?.type !== "blur") {
      notifyDataChange();
    }
  };

  refs.roundInfo.addEventListener("input", handleRoundChange);
  refs.roundInfo.addEventListener("change", handleRoundChange);
  refs.roundInfo.addEventListener("blur", handleRoundChange);

  attachMetaValidation(refs.hub, refs.errHub, true);
  attachMetaValidation(refs.setId, refs.errSetId);
  attachMetaValidation(refs.segmentSelect, refs.errSegment);
  attachMetaValidation(refs.segmentCustom, refs.errSegment);
}
