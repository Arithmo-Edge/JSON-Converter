import { DEFAULT_FILENAME } from "./config/constants.js";
import {
  checkFormValidation,
  syncRoundMode,
  syncSegmentMode,
  wireMetadataValidation,
} from "./core/validator.js";
import { initCompiler } from "./engine/compiler.js";
import { initExportActions } from "./engine/exportActions.js";
import { renderAppLayout } from "./ui/layoutRenderer.js";
import {
  initializeQuestions,
  wireAddQuestionButton,
} from "./ui/questionCard.js";
import { initThemeAndNav } from "./ui/themeAndNav.js";

function bootstrapApp() {
  const appMount = document.getElementById("app");
  if (!appMount) return;

  const refs = renderAppLayout(appMount);
  const state = {
    lastGeneratedFilename: DEFAULT_FILENAME,
  };

  initThemeAndNav({
    mainHeader: refs.mainHeader,
    hamburgerBtn: refs.hamburgerBtn,
    mobileDrawer: refs.mobileDrawer,
    themeToggleTargets: refs.themeToggleTargets,
  });

  syncRoundMode(refs);
  syncSegmentMode(refs);
  wireMetadataValidation(refs);

  const onValidate = () => checkFormValidation(refs);

  initializeQuestions({
    questionInputWrapper: refs.questionInputWrapper,
    questionCounterHint: refs.questionCounterHint,
    btnAddQuestion: refs.btnAddQuestion,
    onValidate,
  });

  wireAddQuestionButton({
    btnAddQuestion: refs.btnAddQuestion,
    questionInputWrapper: refs.questionInputWrapper,
    questionCounterHint: refs.questionCounterHint,
    onValidate,
  });

  initCompiler(refs, state);
  initExportActions(refs, state);
  checkFormValidation(refs);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrapApp);
} else {
  bootstrapApp();
}
