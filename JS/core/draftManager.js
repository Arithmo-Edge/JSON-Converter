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

const SAVING_INDICATOR_MS = 1000;

export function updateDraftBadges(draftBadges, stateOrHasDraft, pulse = false) {
  if (!draftBadges) return;
  draftBadges.forEach((badge) => {
    if (stateOrHasDraft === "saving") {
      clearTimeout(badge._pulseTimer);
      badge.classList.remove("has-draft", "saved-pulse");
      badge.classList.add("saving");
      if (badge.textContent !== "SAVING... ⏳") {
        badge.textContent = "SAVING... ⏳";
      }
      return;
    }

    const hasDraft = Boolean(stateOrHasDraft);
    badge.classList.remove("saving");
    badge.classList.toggle("has-draft", hasDraft);
    badge.textContent = hasDraft ? "DRAFT SAVED 💾" : "NO DRAFT 💾";

    if (pulse && hasDraft) {
      badge.classList.remove("saved-pulse");
      // Force reflow so rapid saves re-trigger the pulse
      void badge.offsetWidth;
      badge.classList.add("saved-pulse");
      clearTimeout(badge._pulseTimer);
      badge._pulseTimer = setTimeout(() => {
        badge.classList.remove("saved-pulse");
      }, 1200);
    } else {
      clearTimeout(badge._pulseTimer);
      badge.classList.remove("saved-pulse");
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
  let savingDisplayTimer = null;

  const persistDraft = () => {
    const draft = collectDraftData(refs);
    if (!isDraftNonEmpty(draft)) {
      try {
        localStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {
        // Ignore storage quota / privacy errors
      }
      return false;
    }

    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
      return true;
    } catch {
      return false;
    }
  };

  const cancelPendingSave = () => {
    clearTimeout(debounceTimer);
    debounceTimer = null;
    clearTimeout(savingDisplayTimer);
    savingDisplayTimer = null;
  };

  const saveNow = () => {
    cancelPendingSave();
    const saved = persistDraft();
    if (saved) {
      updateDraftBadges(refs.draftBadges, true, true);
    } else {
      updateDraftBadges(refs.draftBadges, false, false);
    }
  };

  const scheduleSave = () => {
    clearTimeout(debounceTimer);
    clearTimeout(savingDisplayTimer);

    const draft = collectDraftData(refs);
    if (!isDraftNonEmpty(draft)) {
      clearDraft(refs);
      return;
    }

    updateDraftBadges(refs.draftBadges, "saving", false);

    debounceTimer = setTimeout(() => {
      debounceTimer = null;
      persistDraft();
    }, DRAFT_DEBOUNCE_MS);

    savingDisplayTimer = setTimeout(() => {
      savingDisplayTimer = null;
      const saved = persistDraft();
      if (saved) {
        updateDraftBadges(refs.draftBadges, true, true);
      } else {
        updateDraftBadges(refs.draftBadges, false, false);
      }
    }, SAVING_INDICATOR_MS);
  };

  return {
    saveNow,
    scheduleSave,
    cancelPendingSave,
  };
}
