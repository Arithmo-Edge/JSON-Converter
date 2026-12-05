import {
  EXPERT_SEGMENTS,
  MAIN_HUBS,
  MAX_QUESTIONS,
} from "../config/constants.js";

function el(tag, options = {}, children = []) {
  const node = document.createElement(tag);

  if (options.id) node.id = options.id;
  if (options.className) node.className = options.className;
  if (options.textContent !== undefined) node.textContent = options.textContent;
  if (options.attributes) {
    Object.entries(options.attributes).forEach(([key, value]) => {
      node.setAttribute(key, value);
    });
  }
  if (options.styles) {
    Object.assign(node.style, options.styles);
  }
  if (options.properties) {
    Object.assign(node, options.properties);
  }

  children.forEach((child) => {
    if (typeof child === "string") {
      node.appendChild(document.createTextNode(child));
    } else if (child instanceof Node) {
      node.appendChild(child);
    }
  });

  return node;
}

function svgEl(tag, attributes = {}) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  Object.entries(attributes).forEach(([key, value]) => {
    node.setAttribute(key, value);
  });
  return node;
}

export function renderAppLayout(mountElement) {
  mountElement.innerHTML = "";
  mountElement.style.display = "contents";

  // 1. HEADER & MOBILE NAVIGATION DRAWER
  const desktopQuotaBadge = el("div", {
    className: "quota-badge quota-display-target",
    textContent: "ALL OK ✓",
  });
  const desktopDraftBadge = el("div", {
    id: "draftStatusBadge",
    className: "draft-badge draft-display-target",
    textContent: "NO DRAFT 💾",
  });
  const desktopThemeBtn = el("button", {
    className: "mode-toggle-btn theme-toggle-target",
    textContent: "☀️",
    attributes: { type: "button", title: "Light Matrix Active" },
  });
  const desktopNavControls = el(
    "div",
    { id: "desktopNavControls", className: "header-status" },
    [desktopQuotaBadge, desktopDraftBadge, desktopThemeBtn],
  );

  const hamburgerBtn = el("button", {
    id: "hamburgerBtn",
    className: "hamburger-btn",
    textContent: "☰",
    attributes: {
      type: "button",
      "aria-label": "Toggle navigation menu",
      "aria-expanded": "false",
    },
  });

  const headerControlsWrapper = el(
    "div",
    { className: "header-controls-wrapper" },
    [desktopNavControls, hamburgerBtn],
  );

  const mobileThemeBtn = el("button", {
    className: "mode-toggle-btn theme-toggle-target",
    textContent: "☀️",
    attributes: { type: "button", title: "Light Matrix Active" },
  });
  const mobileDraftBadge = el("div", {
    className: "draft-badge draft-display-target",
    textContent: "NO DRAFT 💾",
  });

  const mobileDrawer = el(
    "div",
    { id: "mobileDrawer", className: "mobile-nav-drawer" },
    [
      el("div", { className: "mobile-drawer-row" }, [
        el("span", {
          className: "mobile-drawer-label",
          textContent: "VAULT STATUS",
        }),
        el("div", {
          className: "quota-badge quota-display-target",
          textContent: "UNLIMITED READY ✓",
        }),
      ]),
      el("div", { className: "mobile-drawer-row" }, [
        el("span", {
          className: "mobile-drawer-label",
          textContent: "DRAFT STATUS",
        }),
        mobileDraftBadge,
      ]),
      el("div", { className: "mobile-drawer-row" }, [
        el("span", {
          className: "mobile-drawer-label",
          textContent: "INTERFACE THEME",
        }),
        mobileThemeBtn,
      ]),
    ],
  );

  const mainHeader = el("header", { id: "mainHeader" }, [
    el("a", {
      className: "logo",
      textContent: "⚡ ARITHMO-EDGE",
      attributes: { href: "#" },
    }),
    headerControlsWrapper,
    mobileDrawer,
  ]);

  // 2. SECTION 1: INPUT FORM
  const lockedModeDisplay = el("input", {
    id: "lockedModeDisplay",
    className: "locked-mode-field",
    attributes: {
      type: "text",
      value: "Mode: Expert",
      readonly: "",
      tabindex: "-1",
      "aria-readonly": "true",
    },
  });

  const hubSelect = el(
    "select",
    { id: "hub", attributes: { required: "" } },
    [
      el("option", {
        textContent: "-- Select Main Hub --",
        attributes: { value: "" },
      }),
      ...MAIN_HUBS.map((hubName) =>
        el("option", {
          textContent: hubName,
          attributes: { value: hubName },
        }),
      ),
    ],
  );
  const errHub = el("span", {
    id: "err-hub",
    className: "error-msg",
    textContent: "Please select a Main Hub.",
  });

  const roundLabelText = el("span", { textContent: "Round Number " });
  const roundHint = el("span", {
    id: "roundHint",
    className: "hint",
    textContent: "(Digits Only e.g. 1, 05, 12)",
  });
  const roundLabel = el(
    "label",
    { id: "roundLabel", attributes: { for: "round_info" } },
    [el("span", {}, [roundLabelText]), roundHint],
  );
  const roundInfoInput = el("input", {
    id: "round_info",
    attributes: {
      type: "text",
      required: "",
      placeholder: "Round Number (e.g., 1, 05, 12)",
    },
  });
  const errRoundInfo = el("span", {
    id: "err-round_info",
    className: "error-msg",
    textContent: "Round Number is required (digits only).",
  });

  const segmentHint = el("span", {
    id: "segmentHint",
    className: "hint",
    textContent: "(Select Difficulty Tier)",
  });
  const segmentLabel = el(
    "label",
    { id: "segmentLabel", attributes: { for: "segment" } },
    ["Expert Segment ", segmentHint],
  );
  const segmentSelect = el(
    "select",
    { id: "segment", attributes: { required: "" } },
    [
      el("option", {
        textContent: "-- Select Expert Segment --",
        attributes: { value: "" },
      }),
      ...EXPERT_SEGMENTS.map((seg) =>
        el("option", {
          textContent: seg.label,
          attributes: { value: seg.value },
        }),
      ),
    ],
  );
  const segmentCustom = el("input", {
    id: "segmentCustom",
    className: "custom-segment-input",
    attributes: {
      type: "text",
      placeholder:
        "Enter Custom Segment / Championship Tier (e.g., Winter Invitational 2026)",
    },
    styles: { display: "none" },
    properties: { disabled: true },
  });
  const errSegment = el("span", {
    id: "err-segment",
    className: "error-msg",
    textContent: "Please select an Expert Segment.",
  });

  const setIdInput = el("input", {
    id: "set_id",
    attributes: {
      type: "text",
      required: "",
      placeholder: "e.g., 001 or S1-001",
    },
  });
  const errSetId = el("span", {
    id: "err-set_id",
    className: "error-msg",
    textContent: "Set ID is required.",
  });

  const part1Fieldset = el("fieldset", {}, [
    el("legend", { textContent: "Part 1: Golden Question Bank Metadata" }),
    el("div", { className: "input-group" }, [
      el("label", { attributes: { for: "lockedModeDisplay" } }, [
        "Operational Mode ",
        el("span", { className: "hint", textContent: "(Locked System Tier)" }),
      ]),
      lockedModeDisplay,
    ]),
    el("div", { className: "input-group" }, [
      el("label", { attributes: { for: "hub" } }, [
        "Main Hub ",
        el("span", { className: "hint", textContent: "(Select Olympiad Arena)" }),
      ]),
      hubSelect,
      errHub,
    ]),
    el("div", { id: "roundGroup", className: "input-group" }, [
      roundLabel,
      roundInfoInput,
      errRoundInfo,
    ]),
    el("div", { id: "segmentGroup", className: "input-group" }, [
      segmentLabel,
      segmentSelect,
      segmentCustom,
      errSegment,
    ]),
    el("div", { className: "input-group" }, [
      el("label", { attributes: { for: "set_id" } }, [
        "Set ID ",
        el("span", {
          className: "hint",
          textContent: "(Numeric or Alphanumeric e.g. 001, S1-001)",
        }),
      ]),
      setIdInput,
      errSetId,
    ]),
  ]);

  const questionCounterHint = el("span", {
    id: "questionCounterHint",
    className: "hint",
    textContent: `(1/${MAX_QUESTIONS} Questions Added)`,
  });
  const btnCollapseValid = el("button", {
    id: "btnCollapseValid",
    className: "btn-mini-control",
    textContent: "Collapse All Valid ▲",
    attributes: {
      type: "button",
      title: "Collapse all completed question cards",
    },
  });
  const btnExpandAll = el("button", {
    id: "btnExpandAll",
    className: "btn-mini-control",
    textContent: "Expand All ▼",
    attributes: {
      type: "button",
      title: "Expand all question cards",
    },
  });
  const questionInputWrapper = el("div", {
    id: "questionInputWrapper",
    className: "css-input-wrapper",
  });
  const btnAddQuestion = el("button", {
    id: "btnAddQuestion",
    className: "btn-add-css",
    textContent: "+ Add Question",
    attributes: { type: "button" },
  });

  const part2Fieldset = el("fieldset", {}, [
    el("legend", {
      textContent: `Part 2: Golden Problem Matrix (${MAX_QUESTIONS} Questions Required)`,
    }),
    el("div", { className: "input-group" }, [
      el("div", { className: "problem-sequence-header" }, [
        el("label", { className: "problem-sequence-title" }, [
          "Problem Sequence ",
          questionCounterHint,
        ]),
        el("div", { className: "sequence-batch-controls" }, [
          btnCollapseValid,
          btnExpandAll,
        ]),
      ]),
      questionInputWrapper,
      btnAddQuestion,
    ]),
  ]);

  const validationStatusBox = el("div", {
    id: "validationStatusBox",
    className: "validation-status-box visible",
    attributes: { role: "status", "aria-live": "polite" },
  });

  const btnGenerate = el("button", {
    id: "btnGenerate",
    className: "btn btn-primary",
    textContent: "GENERATE GOLDEN JSON ⚡",
    attributes: { type: "submit" },
    properties: { disabled: true },
  });
  const btnRefreshAll = el("button", {
    id: "btnRefreshAll",
    className: "btn btn-refresh",
    textContent: "REFRESH ALL 🔄",
    attributes: { type: "button" },
  });

  const metaForm = el(
    "form",
    { id: "metaForm", attributes: { novalidate: "", autocomplete: "off" } },
    [
      part1Fieldset,
      el("br"),
      el("br"),
      part2Fieldset,
      el("br"),
      el("br"),
      validationStatusBox,
      el("div", { className: "action-button-grid" }, [
        btnGenerate,
        btnRefreshAll,
      ]),
    ],
  );

  const formSection = el(
    "section",
    { id: "formSection", className: "form-section" },
    [metaForm],
  );

  // 3. SECTION 2: OUTPUT CARD
  const codeOutput = el("pre", { id: "codeOutput" });
  const btnCopy = el("button", {
    id: "btnCopy",
    className: "btn btn-copy",
    textContent: "COPY TO CLIPBOARD 📋",
    attributes: { type: "button" },
  });
  const btnDownloadJson = el("button", {
    id: "btnDownloadJson",
    className: "btn btn-primary valid-ready",
    textContent: "DOWNLOAD .JSON ⬇️",
    attributes: { type: "button" },
  });
  const btnGenerateAgain = el("button", {
    id: "btnGenerateAgain",
    className: "btn btn-again",
    textContent: "REGENERATE 🔄",
    attributes: { type: "button" },
  });

  const outputCard = el(
    "section",
    { id: "outputCard", className: "output-section" },
    [
      el("p", {
        className: "output-intro",
        textContent:
          "Your Arithmo-Edge Golden Question Bank JSON payload has been compiled successfully with automated LaTeX conversion and per-question tags. Copy or download the file directly.",
      }),
      el("div", { className: "code-block-wrapper" }, [codeOutput]),
      el("div", { className: "output-utility-grid" }, [
        btnCopy,
        btnDownloadJson,
        btnGenerateAgain,
      ]),
    ],
  );

  const mainContainer = el("main", { className: "main-container" }, [
    formSection,
    outputCard,
  ]);

  // 4. DUAL PROGRESS LOADER OVERLAY
  const circleBg = svgEl("circle", {
    class: "circle-bg",
    cx: "50",
    cy: "50",
    r: "42",
  });
  const circleFill = svgEl("circle", {
    class: "circle-fill",
    id: "circleFill",
    cx: "50",
    cy: "50",
    r: "42",
  });
  const circleSvg = svgEl("svg", {
    class: "circle-svg",
    viewBox: "0 0 100 100",
  });
  circleSvg.appendChild(circleBg);
  circleSvg.appendChild(circleFill);

  const circleTimerText = el("div", {
    id: "circleTimerText",
    className: "circle-timer-text",
    textContent: "5s",
  });
  const linearProgressBar = el("div", {
    id: "linearProgressBar",
    className: "linear-progress-bar",
  });
  const loaderStatusText = el("div", {
    id: "loaderStatusText",
    className: "loader-status-text",
    textContent: "Initializing matrix core...",
  });
  const btnAbort = el("button", {
    id: "btnAbort",
    className: "btn-abort",
    textContent: "ABORT COMPILATION 🛑",
    attributes: { type: "button" },
  });

  const loaderOverlay = el(
    "div",
    { id: "loaderOverlay", className: "loader-overlay" },
    [
      el("div", { className: "loader-card" }, [
        el("div", { className: "circle-progress-wrapper" }, [
          circleSvg,
          circleTimerText,
        ]),
        el("div", { className: "linear-progress-wrapper" }, [linearProgressBar]),
        loaderStatusText,
        btnAbort,
      ]),
    ],
  );

  // 5. FOOTER (Cyber-Tech Studio Footer)
  const footer = el("footer", {}, [
    el("div", { className: "footer-inner" }, [
      el("div", { className: "footer-brand" }, [
        el("span", {
          className: "footer-brand-title",
          textContent: "⚡ ARITHMO-EDGE // GOLDEN VAULT STUDIO",
        }),
        el("span", {
          className: "footer-brand-sub",
          textContent: "Powered by Olympiad Edge",
        }),
      ]),
      el("div", {
        className: "footer-center-badge",
        textContent: "SCHEMA v1.2 • CLIENT-SIDE DETERMINISTIC ENGINE",
      }),
      el("div", {
        className: "footer-meta",
        textContent:
          "Authorized by Rayaan Tasnim • © 2026 Arithmo-Edge. All Rights Reserved.",
      }),
    ]),
  ]);

  const stickyProgressPill = el("button", {
    id: "stickyProgressPill",
    className: "sticky-progress-pill",
    textContent: `⚡ MATRIX PROGRESS: 0 / ${MAX_QUESTIONS} READY`,
    attributes: {
      type: "button",
      title: "Scroll to Validation & Generate Controls",
      "aria-live": "polite",
    },
  });

  mountElement.appendChild(mainHeader);
  mountElement.appendChild(mainContainer);
  mountElement.appendChild(loaderOverlay);
  mountElement.appendChild(footer);
  mountElement.appendChild(stickyProgressPill);

  return {
    mainHeader,
    hamburgerBtn,
    mobileDrawer,
    draftBadges: [desktopDraftBadge, mobileDraftBadge],
    themeToggleTargets: [desktopThemeBtn, mobileThemeBtn],
    formSection,
    form: metaForm,
    hub: hubSelect,
    errHub,
    roundInfo: roundInfoInput,
    roundLabel,
    roundLabelText,
    roundHint,
    errRoundInfo,
    segmentSelect,
    segmentCustom,
    segmentLabel,
    segmentHint,
    errSegment,
    setId: setIdInput,
    errSetId,
    questionInputWrapper,
    questionCounterHint,
    btnCollapseValid,
    btnExpandAll,
    btnAddQuestion,
    validationStatusBox,
    btnGenerate,
    btnRefreshAll,
    outputCard,
    codeOutput,
    btnCopy,
    btnDownloadJson,
    btnGenerateAgain,
    loaderOverlay,
    circleFill,
    circleTimerText,
    linearProgressBar,
    loaderStatusText,
    btnAbort,
    stickyProgressPill,
  };
}
