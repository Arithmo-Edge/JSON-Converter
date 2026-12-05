import {
  DRAFT_DEBOUNCE_MS,
  DRAFT_STORAGE_KEY,
  MAX_QUESTIONS,
} from "../config/constants.js";

export function collectDraftData(refs) {
  const rows = Array.from(
    refs.questionInputWrapper.querySelectorAll(".question-row"),
  );

  const questions = rows.map((row) => ({
    statement: row.querySelector(".q-statement-input")?.value || "",
    tags: typeof row.getTags === "function" ? row.getTags() : [],
    answer: row.querySelector(".q-answer-input")?.value || "",
    solve_hint: row.querySelector(".q-solve-hint-input")?.value || "",
  }));

  return {
    hub: refs.hub.value || "",
    round: refs.roundInfo.value || "",
    segmentSelect: refs.segmentSelect.value || "",
    segmentCustom: refs.segmentCustom.value || "",
    setId: refs.setId.value || "",
    questions,
    savedAt: Date.now(),
  };
}

export function isDraftNonEmpty(draft) {
  if (!draft || typeof draft !== "object") return false;

  const hasMeta =
    (draft.hub && draft.hub.trim() !== "") ||
    (draft.round && draft.round.trim() !== "") ||
    (draft.segmentSelect && draft.segmentSelect.trim() !== "") ||
    (draft.segmentCustom && draft.segmentCustom.trim() !== "") ||
    (draft.setId && draft.setId.trim() !== "");

  if (hasMeta) return true;

  if (!Array.isArray(draft.questions)) return false;
  if (draft.questions.length > 1) return true;

  return draft.questions.some(
    (q) =>
      (q.statement && q.statement.trim() !== "") ||
      (Array.isArray(q.tags) && q.tags.length > 0) ||
      (q.answer && q.answer.trim() !== "") ||
      (q.solve_hint && q.solve_hint.trim() !== ""),
  );
}

export function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    if (!Array.isArray(parsed.questions)) {
      parsed.questions = [];
    }
    parsed.questions = parsed.questions.slice(0, MAX_QUESTIONS);
    return isDraftNonEmpty(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function updateDraftBadges(draftBadges, hasDraft, pulse = false) {
  if (!draftBadges) return;
  draftBadges.forEach((badge) => {
    badge.classList.toggle("has-draft", Boolean(hasDraft));
    badge.textContent = hasDraft ? "DRAFT SAVED 💾" : "NO DRAFT 💾";

    if (pulse) {
      badge.classList.remove("saved-pulse");
      // Force reflow so rapid saves re-trigger the pulse
      void badge.offsetWidth;
      badge.classList.add("saved-pulse");
      clearTimeout(badge._pulseTimer);
      badge._pulseTimer = setTimeout(() => {
        badge.classList.remove("saved-pulse");
      }, 1200);
    }
  });
}

export function clearDraft(refs) {
  try {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // Ignore storage quota / privacy errors
  }
  if (refs?.draftBadges) {
    updateDraftBadges(refs.draftBadges, false, false);
  }
}

export function createDraftSaver(refs) {
  let debounceTimer = null;

  const saveNow = () => {
    const draft = collectDraftData(refs);
    if (!isDraftNonEmpty(draft)) {
      clearDraft(refs);
      return;
    }

    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
      updateDraftBadges(refs.draftBadges, true, true);
    } catch {
      // Ignore storage errors
    }
  };

  const scheduleSave = () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(saveNow, DRAFT_DEBOUNCE_MS);
  };

  const cancelPendingSave = () => {
    clearTimeout(debounceTimer);
  };

  return {
    saveNow,
    scheduleSave,
    cancelPendingSave,
  };
}
