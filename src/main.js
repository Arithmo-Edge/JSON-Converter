import { DEFAULT_FILENAME } from "./config/constants.js";
import {
  checkFormValidation,
  getActiveSegmentElement,
  syncRoundMode,
  syncSegmentMode,
  validateRoundInfo,
  wireMetadataValidation,
} from "./core/validator.js";
import { initCompiler } from "./engine/compiler.js";
import { initExportActions } from "./engine/exportActions.js";
import {
  createDraftSaver,
  loadDraft,
  updateDraftBadges,
} from "./state/draftManager.js";
import { renderAppLayout } from "./ui/layoutRenderer.js";
import {
  createQuestionRow,
  initializeQuestions,
  reindexQuestions,
  wireAddQuestionButton,
} from "./ui/questionCard.js";
import { initThemeAndNav } from "./ui/themeAndNav.js";

function restoreSavedDraft(refs, draft, { onValidate, onDataChange }) {
  refs.hub.value = draft.hub || "";
  if (refs.hub.value.trim() !== "") {
    refs.hub.classList.add("valid");
  }

  refs.roundInfo.value = draft.round || "";
  refs.segmentSelect.value = draft.segmentSelect || "";
  refs.segmentCustom.value = draft.segmentCustom || "";
  refs.setId.value = draft.setId || "";

  syncRoundMode(refs);
  syncSegmentMode(refs);

  if (refs.roundInfo.value.trim() !== "") {
    refs.roundInfo.dataset.touched = "true";
    const roundRes = validateRoundInfo(refs);
    refs.roundInfo.classList.toggle("valid", roundRes.valid);
    refs.roundInfo.classList.toggle("invalid", !roundRes.valid);
    refs.errRoundInfo.textContent = roundRes.inlineError;
    refs.errRoundInfo.style.display = roundRes.valid ? "none" : "block";
  }

  const activeSeg = getActiveSegmentElement(refs);
  if (activeSeg.value.trim() !== "") {
    activeSeg.classList.add("valid");
  }

  if (refs.setId.value.trim() !== "") {
    refs.setId.classList.add("valid");
  }

  const questionsToRestore =
    Array.isArray(draft.questions) && draft.questions.length > 0
      ? draft.questions
      : [{}];

  refs.questionInputWrapper.innerHTML = "";
  questionsToRestore.forEach((qData) => {
    const row = createQuestionRow({
      allowRemove: true,
      onValidate,
      onDataChange,
    });

    const stmtEl = row.querySelector(".q-statement-input");
    const ansEl = row.querySelector(".q-answer-input");
    const hintEl = row.querySelector(".q-solve-hint-input");

    if (qData.statement) {
      stmtEl.value = qData.statement;
      stmtEl.dataset.touched = "true";
    }
    if (Array.isArray(qData.tags) && typeof row.setTags === "function") {
      row.setTags(qData.tags);
    }
    if (qData.answer) {
      ansEl.value = qData.answer;
      ansEl.dataset.touched = "true";
    }
    if (qData.solve_hint) {
      hintEl.value = qData.solve_hint;
      hintEl.dataset.touched = "true";
    }
    if (typeof row.updatePreview === "function") {
      row.updatePreview();
    }

    refs.questionInputWrapper.appendChild(row);
  });

  reindexQuestions({
    questionInputWrapper: refs.questionInputWrapper,
    questionCounterHint: refs.questionCounterHint,
    btnAddQuestion: refs.btnAddQuestion,
  });

  updateDraftBadges(refs.draftBadges, true, false);
}

function bootstrapApp() {
  const appMount = document.getElementById("app");
  if (!appMount) return;

  const refs = renderAppLayout(appMount);
  const state = {
    lastGeneratedFilename: DEFAULT_FILENAME,
  };
  const draftSaver = createDraftSaver(refs);

  initThemeAndNav({
    mainHeader: refs.mainHeader,
    hamburgerBtn: refs.hamburgerBtn,
    mobileDrawer: refs.mobileDrawer,
    themeToggleTargets: refs.themeToggleTargets,
  });

  const onValidate = () => checkFormValidation(refs);
  const onDataChange = () => draftSaver.scheduleSave();

  const savedDraft = loadDraft();
  if (savedDraft) {
    restoreSavedDraft(refs, savedDraft, { onValidate, onDataChange });
  } else {
    syncRoundMode(refs);
    syncSegmentMode(refs);
    initializeQuestions({
      questionInputWrapper: refs.questionInputWrapper,
      questionCounterHint: refs.questionCounterHint,
      btnAddQuestion: refs.btnAddQuestion,
      onValidate,
      onDataChange,
    });
    updateDraftBadges(refs.draftBadges, false, false);
  }

  wireMetadataValidation(refs, onDataChange);

  wireAddQuestionButton({
    btnAddQuestion: refs.btnAddQuestion,
    questionInputWrapper: refs.questionInputWrapper,
    questionCounterHint: refs.questionCounterHint,
    onValidate,
    onDataChange,
  });

  initCompiler(refs, state);
  initExportActions(refs, state, draftSaver);
  checkFormValidation(refs);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrapApp);
} else {
  bootstrapApp();
}
