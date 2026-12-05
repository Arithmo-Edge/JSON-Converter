import {
  CIRCLE_CIRCUMFERENCE,
  COMPILATION_POOLS,
} from "../config/constants.js";
import {
  cleanStatementText,
  convertPlainToLatex,
  sanitizeFilenamePart,
} from "../core/latexConverter.js";
import {
  checkFormValidation,
  getActiveSegmentValue,
} from "../core/validator.js";

function getRandomPoolItem(poolIndex) {
  const pool = COMPILATION_POOLS[poolIndex];
  const randomIndex = Math.floor(Math.random() * pool.length);
  return pool[randomIndex];
}

export function initCompiler(refs, state) {
  let isGenerating = false;
  let compilationInterval = null;
  let currentCompilationSecond = 0;

  const updateLoaderProgress = (sec) => {
    const percent = (sec / 5) * 100;
    refs.linearProgressBar.style.width = `${percent}%`;

    const strokeOffset =
      CIRCLE_CIRCUMFERENCE - (percent / 100) * CIRCLE_CIRCUMFERENCE;
    refs.circleFill.style.strokeDashoffset = strokeOffset;

    const remaining = 5 - sec;
    refs.circleTimerText.textContent = `${remaining}s`;

    if (sec >= 1 && sec <= 5) {
      refs.loaderStatusText.textContent = getRandomPoolItem(sec - 1);
    }
  };

  const executeSuccessfulCompilation = () => {
    refs.loaderOverlay.classList.remove("active");

    const segmentVal = getActiveSegmentValue(refs);
    const setIdVal = refs.setId.value.trim();
    const hubVal = refs.hub.value.trim();
    const roundVal = refs.roundInfo.value.trim();

    const rows = Array.from(
      refs.questionInputWrapper.querySelectorAll(".question-row"),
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
      round: roundVal,
      tags_visibility: "unrated_practice_only",
      hidden_during_live_contest: true,
      problem_count: 10,
      problems: problemsArray,
    };

    state.lastGeneratedFilename = `${sanitizeFilenamePart(segmentVal)}_${sanitizeFilenamePart(hubVal)}_${sanitizeFilenamePart(setIdVal)}.json`;

    const compiledJson = JSON.stringify(goldenPayload, null, 2);
    refs.codeOutput.textContent = compiledJson;

    refs.formSection.style.display = "none";
    refs.formSection.classList.remove("blurred");
    if (refs.stickyProgressPill) {
      refs.stickyProgressPill.classList.add("hidden");
    }
    refs.outputCard.style.display = "block";
    setTimeout(() => {
      refs.outputCard.classList.add("visible");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 50);

    setTimeout(() => {
      isGenerating = false;
      checkFormValidation(refs);
    }, 500);
  };

  refs.form.addEventListener("submit", (e) => {
    e.preventDefault();

    if (isGenerating || !checkFormValidation(refs)) return;

    const confirmed = confirm(
      "Initiate Golden Question Bank JSON Compilation? Sure?",
    );
    if (!confirmed) {
      return;
    }

    isGenerating = true;
    refs.btnGenerate.disabled = true;
    refs.formSection.classList.add("blurred");

    currentCompilationSecond = 0;
    updateLoaderProgress(0);
    refs.circleTimerText.textContent = "5s";
    refs.loaderStatusText.textContent =
      COMPILATION_POOLS[0][
        Math.floor(Math.random() * COMPILATION_POOLS[0].length)
      ];
    refs.loaderOverlay.classList.add("active");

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

  refs.btnAbort.addEventListener("click", () => {
    if (!isGenerating) return;

    if (compilationInterval) {
      clearInterval(compilationInterval);
      compilationInterval = null;
    }

    refs.loaderOverlay.classList.remove("active");
    refs.formSection.classList.remove("blurred");
    isGenerating = false;
    checkFormValidation(refs);
  });
}
