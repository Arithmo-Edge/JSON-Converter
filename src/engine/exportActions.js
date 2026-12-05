import {
  checkFormValidation,
  syncRoundMode,
  syncSegmentMode,
} from "../core/validator.js";
import { clearDraft } from "../state/draftManager.js";
import { initializeQuestions } from "../ui/questionCard.js";

export function initExportActions(refs, state, draftSaver) {
  // Batch Collapse All Valid & Expand All Controls
  refs.btnCollapseValid.addEventListener("click", () => {
    const rows = refs.questionInputWrapper.querySelectorAll(".question-row");
    rows.forEach((row) => {
      if (row.dataset.valid === "true" && typeof row.setCollapsed === "function") {
        row.setCollapsed(true);
      }
    });
  });

  refs.btnExpandAll.addEventListener("click", () => {
    const rows = refs.questionInputWrapper.querySelectorAll(".question-row");
    rows.forEach((row) => {
      if (typeof row.setCollapsed === "function") {
        row.setCollapsed(false);
      }
    });
  });

  // Real-time Refresh All Reset Control
  refs.btnRefreshAll.addEventListener("click", () => {
    const hasMetaValue =
      refs.hub.value.trim() !== "" ||
      refs.roundInfo.value.trim() !== "" ||
      refs.setId.value.trim() !== "" ||
      refs.segmentSelect.value.trim() !== "" ||
      refs.segmentCustom.value.trim() !== "";

    const rows = Array.from(
      refs.questionInputWrapper.querySelectorAll(".question-row"),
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

    if (draftSaver) {
      draftSaver.cancelPendingSave();
    }
    clearDraft(refs);

    refs.hub.value = "";
    refs.hub.classList.remove("valid", "invalid");
    refs.roundInfo.value = "";
    refs.roundInfo.classList.remove("valid", "invalid");
    delete refs.roundInfo.dataset.touched;
    refs.setId.value = "";
    refs.setId.classList.remove("valid", "invalid");

    refs.segmentSelect.value = "";
    refs.segmentSelect.classList.remove("valid", "invalid");
    refs.segmentCustom.value = "";
    refs.segmentCustom.classList.remove("valid", "invalid");
    syncRoundMode(refs);
    syncSegmentMode(refs);

    document
      .querySelectorAll(".error-msg")
      .forEach((msg) => (msg.style.display = "none"));

    initializeQuestions({
      questionInputWrapper: refs.questionInputWrapper,
      questionCounterHint: refs.questionCounterHint,
      btnAddQuestion: refs.btnAddQuestion,
      onValidate: () => checkFormValidation(refs),
      onDataChange: () => draftSaver?.scheduleSave(),
    });
    checkFormValidation(refs);
    window.scrollTo({ top: 0, behavior: "smooth" });

    const originalText = refs.btnRefreshAll.innerHTML;
    refs.btnRefreshAll.innerHTML = "REFRESHED! 🔄";
    refs.btnRefreshAll.style.boxShadow = "0 0 20px #A855F7";

    setTimeout(() => {
      refs.btnRefreshAll.innerHTML = originalText;
      refs.btnRefreshAll.style.boxShadow = "";
    }, 1500);
  });

  // Copy to Clipboard Utility
  refs.btnCopy.addEventListener("click", () => {
    const rawText = refs.codeOutput.textContent;
    if (!rawText) return;

    navigator.clipboard.writeText(rawText).then(() => {
      const originalText = refs.btnCopy.innerHTML;
      refs.btnCopy.innerHTML = "COPIED! ✨";
      refs.btnCopy.style.borderColor = "var(--secondary-neon)";
      refs.btnCopy.style.color = "var(--secondary-neon)";
      refs.btnCopy.style.boxShadow = "var(--shadow-lime)";

      setTimeout(() => {
        refs.btnCopy.innerHTML = originalText;
        refs.btnCopy.style.borderColor = "";
        refs.btnCopy.style.color = "";
        refs.btnCopy.style.boxShadow = "";
      }, 1500);
    });
  });

  // Download .json Utility
  refs.btnDownloadJson.addEventListener("click", () => {
    const rawJson = refs.codeOutput.textContent;
    if (!rawJson) return;

    const blob = new Blob([rawJson], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const downloadLink = document.createElement("a");
    downloadLink.href = url;
    downloadLink.download = state.lastGeneratedFilename;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
    URL.revokeObjectURL(url);

    const originalText = refs.btnDownloadJson.innerHTML;
    refs.btnDownloadJson.innerHTML = "DOWNLOADED! ✅";
    setTimeout(() => {
      refs.btnDownloadJson.innerHTML = originalText;
    }, 1500);
  });

  // Sticky Progress Pill Scroll Control
  if (refs.stickyProgressPill) {
    refs.stickyProgressPill.addEventListener("click", () => {
      const target = refs.validationStatusBox.classList.contains("visible")
        ? refs.validationStatusBox
        : refs.btnGenerate;
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  // Regenerate Reset Control (Clears Saved Draft)
  refs.btnGenerateAgain.addEventListener("click", () => {
    if (draftSaver) {
      draftSaver.cancelPendingSave();
    }
    clearDraft(refs);

    refs.outputCard.classList.remove("visible");
    setTimeout(() => {
      refs.outputCard.style.display = "none";
      refs.codeOutput.textContent = "";
      refs.formSection.style.display = "block";
      if (refs.stickyProgressPill) {
        refs.stickyProgressPill.classList.remove("hidden");
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 300);

    checkFormValidation(refs);
  });
}
