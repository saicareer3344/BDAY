/*
  app.js — page logic. Each surprise is one section in index.html
  and one function below: initLogin, initPuzzle, initQuiz,
  initPageFour and initPageFive.
  Words, questions, photo paths and the password are in content.js.
*/
(function () {
  "use strict";

  var CONTENT = window.BDAY_CONTENT || {};
  var T = CONTENT.texts || {};
  var PUZZLE = CONTENT.puzzle || {};
  var QUIZ = Array.isArray(CONTENT.quiz) ? CONTENT.quiz : [];
  var MEMORIES = Array.isArray(CONTENT.memories) ? CONTENT.memories : [];

  var STORAGE_KEY = "bday-progress-v1";
  var prefersReducedMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Small helpers ---------- */
  function $(id) { return document.getElementById(id); }

  function text(key, fallback) {
    var value = T[key];
    return (typeof value === "string" && value !== "") ? value : fallback;
  }

  function fillTemplate(template, vars) {
    return String(template || "").replace(/\{(\w+)\}/g, function (match, key) {
      return Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : match;
    });
  }

  function nameVars(extra) {
    var vars = { name: state.name || "Lavanya" };
    if (extra) {
      Object.keys(extra).forEach(function (key) { vars[key] = extra[key]; });
    }
    return vars;
  }

  function normalizeAnswer(value) {
    return String(value == null ? "" : value)
      .toLowerCase()
      .trim()
      .replace(/\s+/g, " ")
      .replace(/[?.,!]+$/, "");
  }

  function normalizePassword(value) {
    return String(value == null ? "" : value).replace(/[\s\-/]+/g, "");
  }

  function clampInt(value, min, max, fallback) {
    var n = parseInt(value, 10);
    if (isNaN(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function setIfPresent(id, value) {
    var el = $(id);
    if (el && typeof value === "string" && value !== "") el.textContent = value;
  }

  /* ---------- Saved progress (localStorage, with a safe fallback) ---------- */
  function puzzleCols() { return clampInt(PUZZLE.columns, 1, 8, 4); }
  function puzzleRows() { return clampInt(PUZZLE.rows, 1, 8, 4); }
  function puzzleCount() { return puzzleCols() * puzzleRows(); }

  function defaultState() {
    return {
      name: "",
      loggedIn: false,
      unlocked: 0,
      currentPage: 0,
      puzzleOrder: null,
      puzzleSolved: false,
      quizIndex: 0,
      quizAttempts: 0,
      quizDone: false,
      openedEnvelopes: []
    };
  }

  function isValidOrder(order) {
    var n = puzzleCount();
    if (!Array.isArray(order) || order.length !== n) return false;
    var seen = {};
    for (var i = 0; i < n; i++) {
      var v = order[i];
      if (typeof v !== "number" || v < 0 || v >= n || seen[v]) return false;
      seen[v] = true;
    }
    return true;
  }

  function sanitizeState(raw) {
    var s = defaultState();
    if (!raw || typeof raw !== "object") return s;

    s.name = typeof raw.name === "string" ? raw.name.slice(0, 80) : "";
    s.loggedIn = raw.loggedIn === true && s.name.trim() !== "";
    s.unlocked = clampInt(raw.unlocked, 0, 5, 0);
    if (s.loggedIn) s.unlocked = Math.max(s.unlocked, 1);
    if (raw.quizDone === true) s.unlocked = Math.max(s.unlocked, 3);
    if (raw.puzzleSolved === true) s.unlocked = Math.max(s.unlocked, 2);

    s.currentPage = clampInt(raw.currentPage, 0, s.unlocked, 0);
    if (s.loggedIn && s.currentPage === 0) s.currentPage = 1;

    s.puzzleOrder = isValidOrder(raw.puzzleOrder) ? raw.puzzleOrder.slice() : null;
    s.puzzleSolved = raw.puzzleSolved === true && s.puzzleOrder !== null;

    s.quizIndex = clampInt(raw.quizIndex, 0, Math.max(0, QUIZ.length), 0);
    s.quizAttempts = clampInt(raw.quizAttempts, 0, 99, 0);
    s.quizDone = raw.quizDone === true && QUIZ.length > 0;
    if (s.quizDone) s.quizIndex = QUIZ.length;

    if (Array.isArray(raw.openedEnvelopes)) {
      var known = {};
      MEMORIES.forEach(function (m) { known[m.id] = true; });
      s.openedEnvelopes = raw.openedEnvelopes.filter(function (id) {
        return typeof id === "string" && known[id];
      }).filter(function (id, idx, arr) { return arr.indexOf(id) === idx; });
      if (MEMORIES.length > 0 && s.openedEnvelopes.length >= MEMORIES.length) {
        s.unlocked = Math.max(s.unlocked, 4);
      }
    }
    // Saved visits to the removed envelope page now resume at the diary.
    if (s.unlocked === 3) s.unlocked = 4;
    if (s.currentPage === 3) s.currentPage = 4;
    return s;
  }

  var memoryState = null;
  var storageWorks = true;

  function loadState() {
    if (memoryState) return sanitizeState(memoryState);
    try {
      var rawText = window.localStorage.getItem(STORAGE_KEY);
      if (!rawText) return defaultState();
      return sanitizeState(JSON.parse(rawText));
    } catch (err) {
      storageWorks = false;
      return defaultState();
    }
  }

  function saveState() {
    memoryState = JSON.parse(JSON.stringify(state));
    if (!storageWorks) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      storageWorks = false;
    }
  }

  function clearSavedState() {
    memoryState = null;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      storageWorks = false;
    }
  }

  /* ?reset=1 clears saved progress, handy while testing. */
  var resetRequested = false;
  try {
    var searchParams = new URLSearchParams(window.location.search);
    resetRequested = searchParams.get("reset") === "1";
  } catch (err) {
    resetRequested = false;
  }
  if (resetRequested) {
    clearSavedState();
    try {
      var cleanUrl = window.location.pathname + window.location.hash;
      window.history.replaceState(null, "", cleanUrl);
    } catch (err) { /* history update is a nice-to-have only */ }
  }

  var state = resetRequested ? defaultState() : loadState();

  function unlockPage(page) {
    var target = clampInt(page, 0, 5, 0);
    if (target > state.unlocked) state.unlocked = target;
    saveState();
    updateStepNavs();
  }

  /* ---------- Page showing: locked pages stay locked ---------- */
  var PAGE_ORDER = [0, 1, 2, 4, 5];
  var PAGES = [0, 1, 2, 3, 4, 5].map(function (n) { return $("page-" + n); });
  var shownPage = 0;
  var diaryIsOpen = false;

  function canAdvanceFromCurrent() {
    if (shownPage === 0) return state.loggedIn;
    if (shownPage === 1) return state.puzzleSolved;
    if (shownPage === 2) return state.quizDone;
    if (shownPage === 4) return diaryIsOpen;
    return false;
  }

  function showPage(page, opts) {
    var target = clampInt(page, 0, 5, 0);
    if (target === 3) target = 4;
    if (target > state.unlocked) return false;
    if (target > shownPage && !(opts && opts.restore) &&
        (PAGE_ORDER.indexOf(target) !== PAGE_ORDER.indexOf(shownPage) + 1 ||
        !canAdvanceFromCurrent())) return false;

    shownPage = target;
    state.currentPage = target;
    saveState();

    PAGES.forEach(function (section, index) {
      if (!section) return;
      section.hidden = index !== target;
      section.classList.remove("entering");
      if (index === target) {
        void section.offsetWidth;
        section.classList.add("entering");
      }
    });

    document.body.setAttribute("data-page", String(target));
    if (Array.isArray(T.pageTitles) && T.pageTitles[target]) {
      document.title = T.pageTitles[target];
    }

    updateStepNavs();

    if (!opts || opts.keepScroll !== true) {
      window.scrollTo(0, 0);
    }

    if (!opts || opts.focus !== false) {
      var activeSection = PAGES[target];
      var heading = activeSection ? activeSection.querySelector('[tabindex="-1"]') : null;
      if (heading) {
        try { heading.focus({ preventScroll: true }); } catch (err) { heading.focus(); }
      }
    }
    return true;
  }

  function buildStepNavs() {
    var labels = Array.isArray(T.stepLabels) ? T.stepLabels : [];
    document.querySelectorAll("[data-step-nav]").forEach(function (nav) {
      nav.innerHTML = "";
      for (var step = 1; step < PAGE_ORDER.length; step++) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "step-btn";
        btn.setAttribute("data-step", String(PAGE_ORDER[step]));
        btn.setAttribute("data-step-label", labels[step - 1] || ("Surprise " + step));

        var number = document.createElement("span");
        number.className = "step-number";
        number.setAttribute("aria-hidden", "true");
        number.textContent = String(step);
        btn.appendChild(number);

        btn.addEventListener("click", function () {
          showPage(parseInt(this.getAttribute("data-step"), 10));
        });
        nav.appendChild(btn);
      }
    });
    updateStepNavs();
  }

  function updateStepNavs() {
    document.querySelectorAll(".step-btn").forEach(function (btn) {
      var step = parseInt(btn.getAttribute("data-step"), 10);
      var label = btn.getAttribute("data-step-label");
      var isLocked = step > state.unlocked ||
        (step > shownPage && (PAGE_ORDER.indexOf(step) !== PAGE_ORDER.indexOf(shownPage) + 1 ||
          !canAdvanceFromCurrent()));
      btn.disabled = isLocked;
      if (step === shownPage) {
        btn.setAttribute("aria-current", "page");
        btn.setAttribute("aria-label", label + " (current page)");
      } else {
        btn.removeAttribute("aria-current");
        btn.setAttribute("aria-label", isLocked ? label + " (locked)" : label);
      }
    });
  }

  /* ---------- Static wording from content.js ---------- */
  function applyStaticTexts() {
    setIfPresent("login-stamp-text", T.loginCardStamp);
    setIfPresent("login-eyebrow", T.loginEyebrow);
    setIfPresent("login-heading", T.loginHeading);
    setIfPresent("login-intro", T.loginIntro);
    setIfPresent("name-label", T.nameLabel);
    setIfPresent("password-label", T.passwordLabel);
    setIfPresent("password-hint", T.passwordHint);
    setIfPresent("login-button", T.loginButton);

    var nameInput = $("name-input");
    if (nameInput && T.namePlaceholder) nameInput.placeholder = T.namePlaceholder;
    var passwordInput = $("password-input");
    if (passwordInput && T.passwordPlaceholder) passwordInput.placeholder = T.passwordPlaceholder;

    setIfPresent("puzzle-eyebrow", T.puzzleEyebrow);
    setIfPresent("puzzle-instruction", T.puzzleInstruction);
    setIfPresent("shuffle-button", T.shuffleButton);
    setIfPresent("solved-text", T.solvedText);
    setIfPresent("puzzle-next-button", T.nextSurpriseButton);

    setIfPresent("quiz-eyebrow", T.quizEyebrow);
    setIfPresent("quiz-check-button", T.checkAnswerButton);
    setIfPresent("quiz-correct-heading", T.correctHeading);
    setIfPresent("quiz-done-heading", T.quizDoneHeading);
    setIfPresent("quiz-done-text", T.quizDoneText);
    setIfPresent("quiz-done-button", T.quizDoneButton);

    setIfPresent("envelopes-eyebrow", T.envelopesEyebrow);
    setIfPresent("birthday-note-heading", T.birthdayNoteHeading);
    setIfPresent("birthday-message", T.birthdayMessage);
    setIfPresent("envelopes-next-button", T.continueToNextButton);
    setIfPresent("overlay-close-button", T.closeButton);
    setIfPresent("lightbox-close-button", T.closeButton);
    setIfPresent("enlarge-hint", T.enlargeHint);
    setIfPresent("overlay-photo-placeholder-title", T.photoMissingTitle);
    setIfPresent("overlay-photo-placeholder-text", T.photoMissingText);
    setIfPresent("lightbox-placeholder-title", T.photoMissingTitle);
    setIfPresent("lightbox-placeholder-text", T.photoMissingText);

    var enlargeBtn = $("overlay-photo-button");
    if (enlargeBtn && T.enlargeButton) enlargeBtn.setAttribute("aria-label", T.enlargeButton);

    setIfPresent("page-four-eyebrow", T.pageFourEyebrow);
    setIfPresent("page-four-heading", T.pageFourHeading);
    setIfPresent("page-four-text", T.pageFourText);
    setIfPresent("page-four-envelope-instruction", T.pageFourEnvelopeInstruction);
    setIfPresent("page-four-instruction", T.pageFourInstruction);
    if (typeof T.pageFourLetterText === "string") {
      var firstLineEnd = T.pageFourLetterText.indexOf("\n");
      var letterHeading = $("page-four-letter-heading");
      var letterBody = $("page-four-letter-text");
      if (letterHeading) letterHeading.textContent = firstLineEnd === -1
        ? T.pageFourLetterText
        : T.pageFourLetterText.slice(0, firstLineEnd);
      if (letterBody) letterBody.textContent = firstLineEnd === -1
        ? ""
        : T.pageFourLetterText.slice(firstLineEnd + 1);
    }
    setIfPresent("page-four-roll-up", T.pageFourRollUpButton);
    setIfPresent("page-four-button", T.pageFourButton);
    setIfPresent("page-five-eyebrow", T.pageFiveEyebrow);
    setIfPresent("page-five-heading", T.pageFiveHeading);
    setIfPresent("page-five-text", T.pageFiveText);
    setIfPresent("page-five-button", T.pageFiveButton);
    setIfPresent("page-five-play-again", T.pageFivePlayAgainButton);
  }

  function updateGreetings() {
    var puzzleHeading = $("puzzle-heading");
    if (puzzleHeading && T.puzzleHeadingTemplate) {
      puzzleHeading.textContent = fillTemplate(T.puzzleHeadingTemplate, nameVars());
    }
    var quizHeading = $("quiz-heading");
    if (quizHeading && T.quizHeadingTemplate) {
      quizHeading.textContent = fillTemplate(T.quizHeadingTemplate, nameVars());
    }
    var quizIntro = $("quiz-intro");
    if (quizIntro && T.quizIntro) {
      quizIntro.textContent = fillTemplate(T.quizIntro, nameVars());
    }
    var envelopesHeading = $("envelopes-heading");
    if (envelopesHeading && T.envelopesHeadingTemplate) {
      envelopesHeading.textContent = fillTemplate(T.envelopesHeadingTemplate, nameVars());
    }
    var envelopesIntro = $("envelopes-intro");
    if (envelopesIntro && T.envelopesIntro) {
      envelopesIntro.textContent = fillTemplate(T.envelopesIntro, nameVars());
    }
    var solvedHeading = $("solved-heading");
    if (solvedHeading && T.solvedHeadingTemplate) {
      solvedHeading.textContent = fillTemplate(T.solvedHeadingTemplate, nameVars());
    }
  }

  /* ================= Page 0: initLogin ================= */
  function initLogin() {
    var form = $("login-form");
    var card = $("login-card");
    var nameInput = $("name-input");
    var passwordInput = $("password-input");
    var toggle = $("password-toggle");
    var errorEl = $("login-error");
    if (!form || !nameInput || !passwordInput) return;

    if (state.name) nameInput.value = state.name;

    function refreshToggle() {
      var showing = passwordInput.type === "text";
      toggle.setAttribute("aria-pressed", showing ? "true" : "false");
      toggle.textContent = showing ? text("hidePassword", "Hide") : text("showPassword", "Show");
      toggle.setAttribute("aria-label", toggle.textContent);
    }
    refreshToggle();

    toggle.addEventListener("click", function () {
      passwordInput.type = passwordInput.type === "text" ? "password" : "text";
      refreshToggle();
      passwordInput.focus();
      try {
        var end = passwordInput.value.length;
        passwordInput.setSelectionRange(end, end);
      } catch (err) { /* selection helpers are a nice-to-have */ }
    });

    function showLoginError(message) {
      errorEl.textContent = message;
      errorEl.hidden = false;
      passwordInput.setAttribute("aria-invalid", "true");
      if (card) {
        card.classList.remove("shake");
        void card.offsetWidth;
        card.classList.add("shake");
      }
    }

    function hideLoginError() {
      errorEl.hidden = true;
      errorEl.textContent = "";
      passwordInput.removeAttribute("aria-invalid");
    }

    nameInput.addEventListener("input", hideLoginError);
    passwordInput.addEventListener("input", hideLoginError);

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var enteredName = nameInput.value.trim().replace(/\s+/g, " ");
      if (enteredName === "") {
        showLoginError(text("emptyNameMessage", "Add your name first."));
        nameInput.focus();
        return;
      }
      var allowedNames = ["lavanya", "lavanya m", "lavanya mohan", "m lavanya"];
      if (allowedNames.indexOf(enteredName.toLowerCase()) === -1) {
        showLoginError(text("wrongNameMessage", "That name isn't on the list. Try again."));
        nameInput.focus();
        return;
      }
      if (normalizePassword(passwordInput.value) === "") {
        showLoginError(text("emptyPasswordMessage", "Add the date first — try DDMMYYYY."));
        passwordInput.focus();
        return;
      }
      var expected = normalizePassword(CONTENT.password || "");
      if (normalizePassword(passwordInput.value) !== expected) {
        showLoginError(text("wrongPasswordMessage", "Not quite. Try your special day."));
        passwordInput.focus();
        passwordInput.select();
        return;
      }

      hideLoginError();
      state.name = enteredName;
      state.loggedIn = true;
      passwordInput.value = "";
      updateGreetings();
      unlockPage(1);
      if (!state.puzzleOrder && !state.puzzleSolved) shufflePuzzle(false);
      showPage(1);
    });
  }

  /* ================= Page 1: initPuzzle ================= */
  function initPuzzle() {
    var board = $("puzzle-board");
    var puzzleWrap = $("puzzle-wrap");
    var controlsWrap = $("puzzle-controls");
    var solvedWrap = $("puzzle-solved-image");
    var statusEl = $("puzzle-status");
    var solvedBox = $("puzzle-solved");
    var shuffleBtn = $("shuffle-button");
    var nextBtn = $("puzzle-next-button");
    var confettiBox = $("confetti-box");
    var solvedImg = $("solved-img");
    if (!board) return;

    var cols = puzzleCols();
    var rows = puzzleRows();
    var count = cols * rows;
    var imagePath = PUZZLE.image || "assets/photos/puzzle.jpg";
    var natural = { loaded: false, width: 1000, height: 1000 };
    var selectedPos = null;
    var suppressClick = false;
    var drag = null;

    board.style.setProperty("--puzzle-cols", String(cols));
    board.style.setProperty("--puzzle-rows", String(rows));

    if (solvedImg) {
      solvedImg.src = imagePath;
      solvedImg.alt = text("puzzleAltText", "The finished puzzle picture.");
    }
    function setStatus(message) {
      if (statusEl) statusEl.textContent = message || "";
    }

    function isSolvedOrder(order) {
      for (var i = 0; i < order.length; i++) {
        if (order[i] !== i) return false;
      }
      return true;
    }

    function shuffledOrder() {
      var order = [];
      var i;
      for (i = 0; i < count; i++) order.push(i);
      var attempt = 0;
      var correct;
      do {
        for (i = count - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var tmp = order[i];
          order[i] = order[j];
          order[j] = tmp;
        }
        correct = 0;
        for (i = 0; i < count; i++) if (order[i] === i) correct++;
        attempt++;
      } while (count > 3 && (isSolvedOrder(order) || correct > count / 2) && attempt < 60);
      if (isSolvedOrder(order) && count > 1) {
        var first = order[0];
        order[0] = order[1];
        order[1] = first;
      }
      return order;
    }

    function tileImageStyle(tile, imgEl) {
      var tx = tile % cols;
      var ty = Math.floor(tile / cols);
      var widthPct;
      var heightPct;
      var moveX;
      var moveY;
      if (natural.loaded) {
        var side = Math.min(natural.width, natural.height);
        var cropX = (natural.width - side) / 2;
        var cropY = (natural.height - side) / 2;
        widthPct = cols * (natural.width / side) * 100;
        heightPct = rows * (natural.height / side) * 100;
        moveX = -(((cropX + tx * (side / cols)) / natural.width) * 100);
        moveY = -(((cropY + ty * (side / rows)) / natural.height) * 100);
      } else {
        widthPct = cols * 100;
        heightPct = rows * 100;
        moveX = -(tx * 100) / cols;
        moveY = -(ty * 100) / rows;
      }
      imgEl.style.width = widthPct + "%";
      imgEl.style.height = heightPct + "%";
      imgEl.style.transform = "translate(" + moveX + "%, " + moveY + "%)";
    }

    function renderPuzzle() {
      board.innerHTML = "";
      var solved = state.puzzleSolved === true;
      if (solvedWrap) solvedWrap.hidden = !solved;
      if (solvedBox) solvedBox.hidden = !solved;
      board.hidden = solved;
      if (controlsWrap) controlsWrap.hidden = solved;
      if (statusEl) statusEl.hidden = solved;
      if (puzzleWrap) puzzleWrap.classList.toggle("is-solved", solved);

      if (solved) {
        setStatus("");
        selectedPos = null;
        return;
      }

      if (!isValidOrder(state.puzzleOrder)) {
        state.puzzleOrder = shuffledOrder();
        saveState();
      }

      state.puzzleOrder.forEach(function (tile, position) {
        var piece = document.createElement("button");
        piece.type = "button";
        piece.className = "puzzle-piece";
        piece.setAttribute("data-position", String(position));
        piece.setAttribute("data-tile", String(tile));
        var rowNo = Math.floor(position / cols) + 1;
        var colNo = (position % cols) + 1;
        piece.setAttribute(
          "aria-label",
          "Puzzle piece " + (tile + 1) + " of " + count +
            ", row " + rowNo + ", column " + colNo + ". Activate to select or swap."
        );

        var img = document.createElement("img");
        img.src = imagePath;
        img.alt = "";
        img.setAttribute("aria-hidden", "true");
        img.draggable = false;
        tileImageStyle(tile, img);
        piece.appendChild(img);

        if (position === selectedPos) piece.classList.add("is-selected");
        board.appendChild(piece);
      });
    }

    function pieceAt(position) {
      return board.children[position] || null;
    }

    function markSelected() {
      Array.prototype.forEach.call(board.children, function (piece, index) {
        piece.classList.toggle("is-selected", index === selectedPos);
      });
    }

    function swapPositions(a, b) {
      if (a === b) return;
      var order = state.puzzleOrder.slice();
      var tmp = order[a];
      order[a] = order[b];
      order[b] = tmp;
      state.puzzleOrder = order;
      selectedPos = null;
      saveState();
      renderPuzzle();
      if (isSolvedOrder(state.puzzleOrder)) {
        handleSolved();
        return;
      }
      setStatus(text("puzzleSwappedMessage", "Swapped. Keep going."));
      var targetPiece = pieceAt(b);
      if (targetPiece) targetPiece.focus({ preventScroll: true });
    }

    function activatePiece(position) {
      if (state.puzzleSolved) return;
      if (selectedPos === null) {
        selectedPos = position;
        markSelected();
        setStatus(text("puzzleSelectedMessage", "Piece picked. Tap another piece to swap."));
        return;
      }
      if (selectedPos === position) {
        selectedPos = null;
        markSelected();
        setStatus("");
        return;
      }
      swapPositions(selectedPos, position);
    }

    /* ----- Pointer Events drag: mouse, touch and pen share one path ----- */
    function pieceFromEventTarget(target) {
      if (!target || !target.closest) return null;
      return target.closest(".puzzle-piece");
    }

    function pieceUnderPointer(clientX, clientY) {
      var el = document.elementFromPoint(clientX, clientY);
      return pieceFromEventTarget(el);
    }

    function clearDropMarks() {
      Array.prototype.forEach.call(board.children, function (piece) {
        piece.classList.remove("is-drop-target");
      });
    }

    function moveGhost(clientX, clientY) {
      if (!drag || !drag.ghost || !drag.rect) return;
      var x = clientX - drag.rect.width / 2;
      var y = clientY - drag.rect.height / 2;
      drag.ghost.style.transform =
        "translate3d(" + x + "px, " + y + "px, 0) rotate(-2deg) scale(1.04)";
    }

    function startDrag(event) {
      drag.active = true;
      var piece = drag.pieceEl;
      piece.classList.add("is-drag-source");

      var ghost = document.createElement("div");
      ghost.className = "drag-ghost";
      ghost.setAttribute("aria-hidden", "true");
      ghost.style.width = drag.rect.width + "px";
      ghost.style.height = drag.rect.height + "px";
      var sourceImg = piece.querySelector("img");
      if (sourceImg) ghost.appendChild(sourceImg.cloneNode(false));
      document.body.appendChild(ghost);
      drag.ghost = ghost;
      moveGhost(event.clientX, event.clientY);
      setStatus(text("puzzleDragHint", "Keep dragging, then let go to swap."));
    }

    function cleanupDrag(removeGhost) {
      if (!drag) return;
      if (drag.pieceEl) drag.pieceEl.classList.remove("is-drag-source");
      clearDropMarks();
      if (removeGhost && drag.ghost && drag.ghost.parentNode) {
        drag.ghost.parentNode.removeChild(drag.ghost);
      }
      if (drag.ghost) drag.ghost = null;
    }

    function onPointerMove(event) {
      if (!drag || event.pointerId !== drag.pointerId) return;
      var dx = event.clientX - drag.startX;
      var dy = event.clientY - drag.startY;
      if (!drag.active) {
        if (Math.sqrt(dx * dx + dy * dy) < 9) return;
        startDrag(event);
      }
      event.preventDefault();
      moveGhost(event.clientX, event.clientY);

      clearDropMarks();
      var under = pieceUnderPointer(event.clientX, event.clientY);
      if (under && under !== drag.pieceEl) under.classList.add("is-drop-target");
    }

    function onPointerUp(event) {
      if (!drag || event.pointerId !== drag.pointerId) return;
      var wasActive = drag.active;
      var sourcePos = drag.startPos;
      var targetPiece = wasActive ? pieceUnderPointer(event.clientX, event.clientY) : null;
      var targetPos = targetPiece ? parseInt(targetPiece.getAttribute("data-position"), 10) : null;

      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("pointercancel", onPointerCancel);
      cleanupDrag(true);

      if (wasActive) {
        suppressClick = true;
        window.setTimeout(function () { suppressClick = false; }, 450);
        drag = null;
        if (targetPiece && targetPos !== null && targetPos !== sourcePos) {
          selectedPos = null;
          swapPositions(sourcePos, targetPos);
        } else if (targetPiece && targetPos === sourcePos) {
          selectedPos = sourcePos;
          markSelected();
          setStatus(text("puzzleSelectedMessage", "Piece picked. Tap another piece to swap."));
        } else {
          setStatus("");
        }
        return;
      }
      drag = null;
    }

    function onPointerCancel(event) {
      if (!drag || event.pointerId !== drag.pointerId) return;
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("pointercancel", onPointerCancel);
      cleanupDrag(true);
      drag = null;
      setStatus("");
    }

    board.addEventListener("pointerdown", function (event) {
      if (state.puzzleSolved) return;
      if (event.pointerType === "mouse" && typeof event.button === "number" && event.button !== 0) return;
      var piece = pieceFromEventTarget(event.target);
      if (!piece) return;
      drag = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        startPos: parseInt(piece.getAttribute("data-position"), 10),
        pieceEl: piece,
        rect: piece.getBoundingClientRect(),
        ghost: null,
        active: false
      };
      document.addEventListener("pointermove", onPointerMove, { passive: false });
      document.addEventListener("pointerup", onPointerUp);
      document.addEventListener("pointercancel", onPointerCancel);
    });

    board.addEventListener("click", function (event) {
      if (suppressClick) {
        suppressClick = false;
        return;
      }
      var piece = pieceFromEventTarget(event.target);
      if (!piece) return;
      activatePiece(parseInt(piece.getAttribute("data-position"), 10));
    });

    board.addEventListener("dragstart", function (event) {
      event.preventDefault();
    });

    /* ----- Shuffle and solved ----- */
    function shufflePuzzle(announce) {
      selectedPos = null;
      state.puzzleSolved = false;
      state.puzzleOrder = shuffledOrder();
      saveState();
      renderPuzzle();
      updateStepNavs();
      if (announce !== false) setStatus("");
    }

    if (shuffleBtn) {
      shuffleBtn.addEventListener("click", function () {
        shufflePuzzle(true);
      });
    }

    function spawnConfetti() {
      if (!confettiBox || prefersReducedMotion) return;
      confettiBox.innerHTML = "";
      var colours = ["#7B5EC6", "#C9B6F2", "#E58BAE", "#FFD166", "#8ED1C6", "#FFFFFF"];
      var height = confettiBox.clientHeight || 320;
      for (var i = 0; i < 42; i++) {
        var piece = document.createElement("span");
        piece.className = "confetti-piece";
        piece.style.left = (Math.random() * 96) + "%";
        piece.style.backgroundColor = colours[i % colours.length];
        confettiBox.appendChild(piece);
        var drift = (Math.random() * 90 - 45);
        var spin = (Math.random() * 540 - 270);
        if (piece.animate) {
          var anim = piece.animate(
            [
              { transform: "translate3d(0, 0, 0) rotate(0deg)", opacity: 1 },
              {
                transform:
                  "translate3d(" + drift + "px, " + (height + 50) + "px, 0) rotate(" + spin + "deg)",
                opacity: 0.85
              }
            ],
            {
              duration: 1400 + Math.random() * 1200,
              delay: Math.random() * 350,
              easing: "cubic-bezier(.2,.7,.3,1)"
            }
          );
          anim.onfinish = (function (el) {
            return function () {
              if (el && el.parentNode) el.parentNode.removeChild(el);
            };
          })(piece);
        }
      }
      window.setTimeout(function () { confettiBox.innerHTML = ""; }, 3400);
    }

    function handleSolved() {
      var identity = [];
      for (var i = 0; i < count; i++) identity.push(i);
      state.puzzleOrder = identity;
      state.puzzleSolved = true;
      selectedPos = null;
      saveState();
      unlockPage(2);
      updateGreetings();
      renderPuzzle();
      if (solvedWrap) solvedWrap.classList.add("entering");
      setStatus(fillTemplate(text("solvedHeadingTemplate", "You did it, {name}!"), nameVars()));
      spawnConfetti();
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () { showPage(2); });
    }

    /* Load once to learn the true size, so the centre crop stays square. */
    var probe = new Image();
    probe.onload = function () {
      natural.loaded = true;
      natural.width = probe.naturalWidth || 1000;
      natural.height = probe.naturalHeight || 1000;
      renderPuzzle();
      if (selectedPos !== null) markSelected();
    };
    probe.onerror = function () {
      natural.loaded = false;
      natural.width = 1000;
      natural.height = 1000;
      renderPuzzle();
      setStatus(text("puzzleMissingMessage", "The puzzle photo could not be loaded. Check its path in content.js."));
    };
    probe.src = imagePath;

    /* Expose a tiny hook for the login flow. */
    window.__bdayShufflePuzzle = shufflePuzzle;

    if (!state.puzzleOrder && !state.puzzleSolved) {
      state.puzzleOrder = shuffledOrder();
      saveState();
    }
    renderPuzzle();
    if (state.puzzleSolved) {
      updateGreetings();
    }
  }

  function shufflePuzzle(announce) {
    if (typeof window.__bdayShufflePuzzle === "function") {
      window.__bdayShufflePuzzle(announce);
    }
  }

  /* ================= Page 2: initQuiz ================= */
  function initQuiz() {
    var card = $("quiz-card");
    var doneCard = $("quiz-done-card");
    var questionEl = $("quiz-question");
    var optionsEl = $("quiz-options");
    var textForm = $("quiz-text-form");
    var textInput = $("quiz-text-input");
    var feedbackEl = $("quiz-feedback");
    var hintEl = $("quiz-hint");
    var emptyEl = $("quiz-empty-message");
    var noteEl = $("quiz-note");
    var noteTextEl = $("quiz-note-text");
    var continueBtn = $("quiz-continue-button");
    var previousBtn = $("quiz-previous-button");
    var reviewBtn = $("quiz-review-button");
    var reviewCard = $("quiz-review-card");
    var reviewProgress = $("quiz-review-progress");
    var reviewQuestion = $("quiz-review-question");
    var reviewOptions = $("quiz-review-options");
    var reviewAnswer = $("quiz-review-answer");
    var reviewNote = $("quiz-review-note");
    var reviewPrevious = $("quiz-review-previous-button");
    var reviewNext = $("quiz-review-next-button");
    var questionNav = $("quiz-question-nav");
    var progressText = $("quiz-progress-text");
    var progressBar = $("quiz-progress-bar");
    var progressWrap = $("quiz-progress-bar-wrap");
    var doneBtn = $("quiz-done-button");
    if (!card || !questionEl) return;

    questionEl.setAttribute("tabindex", "-1");
    var reviewIndex = 0;
    var questionButtons = [];
    var resultsBtn = null;
    previousBtn.textContent = reviewPrevious.textContent = text("quizPreviousButton", "Previous question");
    reviewBtn.textContent = text("quizReviewButton", "Review answers");

    function updateQuestionNav() {
      questionButtons.forEach(function (button, index) {
        var completed = index < state.quizIndex;
        var currentQuestion = !state.quizDone && index === state.quizIndex;
        var active = !reviewCard.hidden ? index === reviewIndex :
          currentQuestion;
        button.disabled = !completed && !currentQuestion;
        button.setAttribute("aria-label", "Question " + (index + 1) +
          (currentQuestion ? " (current question)" : completed ? " (answered)" : " (locked)"));
        if (active) button.setAttribute("aria-current", "step");
        else button.removeAttribute("aria-current");
      });
      if (resultsBtn) {
        resultsBtn.hidden = !state.quizDone;
        if (state.quizDone && reviewCard.hidden) resultsBtn.setAttribute("aria-current", "step");
        else resultsBtn.removeAttribute("aria-current");
      }
    }

    if (questionNav) {
      var navLabel = document.createElement("span");
      navLabel.textContent = "Questions";
      questionNav.appendChild(navLabel);
      QUIZ.forEach(function (question, index) {
        var button = document.createElement("button");
        button.type = "button";
        button.className = "quiz-question-btn";
        button.textContent = String(index + 1);
        button.addEventListener("click", function () {
          if (index < state.quizIndex) showReview(index);
          else if (index === state.quizIndex && !state.quizDone) {
            if (!reviewCard.hidden) returnFromReview();
            else questionEl.focus({ preventScroll: true });
          }
        });
        questionNav.appendChild(button);
        questionButtons.push(button);
      });
      resultsBtn = document.createElement("button");
      resultsBtn.type = "button";
      resultsBtn.className = "quiz-question-btn quiz-results-btn";
      resultsBtn.textContent = "Results";
      resultsBtn.hidden = true;
      resultsBtn.addEventListener("click", function () {
        if (state.quizDone && !reviewCard.hidden) returnFromReview();
      });
      questionNav.appendChild(resultsBtn);
    }

    function questionProgress(index) {
      return fillTemplate(
        text("questionOfTemplate", "Question {current} of {total}"),
        { current: index + 1, total: QUIZ.length }
      );
    }

    function showReview(index) {
      if (index < 0 || index >= state.quizIndex) return;
      var question = QUIZ[index];
      reviewIndex = index;
      reviewProgress.textContent = questionProgress(index);
      reviewQuestion.textContent = question.question;
      reviewOptions.textContent = "";
      var options = question.type !== "text" && Array.isArray(question.options) ? question.options : [];
      options.forEach(function (option) {
        var item = document.createElement("li");
        item.textContent = option;
        reviewOptions.appendChild(item);
      });
      reviewOptions.hidden = options.length === 0;
      reviewAnswer.textContent = fillTemplate(text("quizReviewAnswerTemplate", "Correct answer: {answer}"), {
        answer: question.type === "text" ? question.answer : question.correct
      });
      reviewNote.textContent = question.note || "";
      reviewNote.hidden = !question.note;
      reviewPrevious.hidden = index === 0;
      reviewNext.textContent = text("quizNextButton", "Next question");
      if (index + 1 === state.quizIndex) {
        reviewNext.textContent = state.quizDone
          ? text("quizBackToResultsButton", "Back to results")
          : text("quizBackToCurrentButton", "Back to current question");
      }
      card.hidden = true;
      doneCard.hidden = true;
      reviewCard.hidden = false;
      updateQuestionNav();
      reviewQuestion.focus();
    }

    function returnFromReview() {
      reviewCard.hidden = true;
      card.hidden = state.quizDone;
      doneCard.hidden = !state.quizDone;
      updateQuestionNav();
      var returnButton = state.quizDone ? reviewBtn : previousBtn;
      returnButton.focus();
    }

    previousBtn.addEventListener("click", function () { showReview(state.quizIndex - 1); });
    reviewBtn.addEventListener("click", function () { showReview(state.quizIndex - 1); });
    reviewPrevious.addEventListener("click", function () { showReview(reviewIndex - 1); });
    reviewNext.addEventListener("click", function () {
      if (reviewIndex + 1 < state.quizIndex) {
        showReview(reviewIndex + 1);
        return;
      }
      returnFromReview();
    });

    function acceptedAnswers(question) {
      var values = [];
      if (question.type === "text") {
        if (question.answer != null) values.push(question.answer);
        if (Array.isArray(question.accept)) values = values.concat(question.accept);
      } else if (question.correct != null) {
        values.push(question.correct);
      }
      return values.map(normalizeAnswer).filter(function (v) { return v !== ""; });
    }

    function currentQuestion() {
      return QUIZ[state.quizIndex] || null;
    }

    function hideFeedbackBits() {
      if (feedbackEl) feedbackEl.hidden = true;
      if (emptyEl) emptyEl.hidden = true;
      if (noteEl) noteEl.hidden = true;
      if (continueBtn) continueBtn.hidden = true;
      if (hintEl) hintEl.hidden = true;
    }

    function showHintIfDue(question) {
      if (!hintEl) return;
      var attemptsNeeded = question && question.hintAfterAttempts === 1 ? 1 : 2;
      if (question && state.quizAttempts >= attemptsNeeded && question.hint) {
        hintEl.textContent = text("hintPrefix", "Hint: ") + question.hint;
        hintEl.hidden = false;
      } else {
        hintEl.hidden = true;
      }
    }

    function renderQuiz(focusFirst) {
      updateGreetings();
      hideFeedbackBits();
      updateQuestionNav();

      if (QUIZ.length === 0 || state.quizDone) {
        card.hidden = true;
        if (doneCard) doneCard.hidden = false;
        reviewBtn.hidden = !state.quizDone;
        return;
      }
      card.hidden = false;
      if (doneCard) doneCard.hidden = true;

      var question = currentQuestion();
      if (!question) {
        state.quizDone = true;
        saveState();
        unlockPage(4);
        renderQuiz(focusFirst);
        return;
      }

      var total = QUIZ.length;
      var current = state.quizIndex + 1;
      var progress = questionProgress(state.quizIndex);
      previousBtn.hidden = state.quizIndex === 0;
      if (progressText) {
        progressText.textContent = progress;
      }
      if (progressBar) progressBar.style.width = ((current / total) * 100) + "%";
      if (progressWrap) {
        progressWrap.setAttribute("aria-valuemax", String(total));
        progressWrap.setAttribute("aria-valuenow", String(current));
        progressWrap.setAttribute("aria-valuetext", progress);
      }

      questionEl.textContent = question.question || "[Add a question in content.js]";
      optionsEl.innerHTML = "";
      if (textInput) {
        textInput.value = "";
        textInput.removeAttribute("aria-invalid");
        textInput.disabled = false;
      }
      var checkBtn = $("quiz-check-button");
      if (checkBtn) checkBtn.disabled = false;

      if (question.type === "text") {
        optionsEl.hidden = true;
        if (textForm) textForm.hidden = false;
        if (textInput && T.typePlaceholder) textInput.placeholder = T.typePlaceholder;
      } else {
        optionsEl.hidden = false;
        if (textForm) textForm.hidden = true;
        var options = Array.isArray(question.options) ? question.options : [];
        options.forEach(function (option) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "quiz-option";
          btn.textContent = String(option);
          btn.setAttribute("data-value", String(option));
          btn.addEventListener("click", function () {
            chooseAnswer(String(option), btn);
          });
          optionsEl.appendChild(btn);
        });
      }

      if (continueBtn) {
        continueBtn.textContent = state.quizIndex === total - 1
          ? text("finishQuizButton", "Open your letter")
          : text("continueButton", "Continue");
      }

      showHintIfDue(question);

      if (focusFirst) {
        if (question.type === "text" && textInput) textInput.focus();
        else questionEl.focus({ preventScroll: true });
      }
    }

    function chooseAnswer(rawValue, optionBtn) {
      if (state.quizDone || (noteEl && !noteEl.hidden)) return;
      var question = currentQuestion();
      if (!question) return;
      var accepted = acceptedAnswers(question);
      var given = normalizeAnswer(rawValue);
      var isCorrect = accepted.indexOf(given) !== -1;

      if (isCorrect) {
        if (feedbackEl) feedbackEl.hidden = true;
        if (emptyEl) emptyEl.hidden = true;
        if (optionBtn) {
          optionBtn.classList.add("is-correct");
          optionBtn.disabled = true;
        }
        Array.prototype.forEach.call(optionsEl.querySelectorAll(".quiz-option"), function (btn) {
          btn.disabled = true;
          if (btn !== optionBtn && normalizeAnswer(btn.getAttribute("data-value")) === given) {
            btn.classList.add("is-correct");
          }
        });
        if (question.type === "text") {
          if (textInput) {
            textInput.disabled = true;
            textInput.removeAttribute("aria-invalid");
          }
          var checkBtn = $("quiz-check-button");
          if (checkBtn) checkBtn.disabled = true;
        }
        if (noteTextEl) noteTextEl.textContent = question.note || "";
        if (noteEl) noteEl.hidden = false;
        if (continueBtn) {
          continueBtn.hidden = false;
          continueBtn.focus({ preventScroll: true });
        }
        return;
      }

      state.quizAttempts += 1;
      saveState();

      var messages = Array.isArray(T.wrongMessages) && T.wrongMessages.length > 0
        ? T.wrongMessages
        : ["Not that one — give it another go."];
      var message = messages[Math.min(state.quizAttempts - 1, messages.length - 1)];
      if (feedbackEl) {
        feedbackEl.textContent = message;
        feedbackEl.hidden = false;
      }

      if (optionBtn) {
        optionBtn.classList.add("is-wrong");
        optionBtn.disabled = true;
      }
      if (question.type === "text") {
        if (textInput) {
          textInput.setAttribute("aria-invalid", "true");
          textInput.select();
        }
        card.classList.remove("shake");
        void card.offsetWidth;
        card.classList.add("shake");
        window.setTimeout(function () { card.classList.remove("shake"); }, 380);
      }

      showHintIfDue(question);
    }

    if (textForm) {
      textForm.addEventListener("submit", function (event) {
        event.preventDefault();
        var value = textInput ? textInput.value : "";
        if (value.trim() === "") {
          if (emptyEl) {
            emptyEl.textContent = text("emptyTypedMessage", "Type an answer first, then tap Check answer.");
            emptyEl.hidden = false;
          }
          if (textInput) textInput.focus();
          return;
        }
        if (emptyEl) emptyEl.hidden = true;
        chooseAnswer(value, null);
      });
    }

    if (continueBtn) {
      continueBtn.addEventListener("click", function () {
        if (state.quizIndex >= QUIZ.length - 1) {
          state.quizDone = true;
          state.quizIndex = QUIZ.length;
          state.quizAttempts = 0;
          saveState();
          unlockPage(4);
          renderQuiz(false);
          showPage(4);
          return;
        }
        state.quizIndex += 1;
        state.quizAttempts = 0;
        saveState();
        renderQuiz(true);
      });
    }

    if (doneBtn) {
      doneBtn.addEventListener("click", function () { showPage(4); });
    }

    renderQuiz(false);
  }

  /* ================= Page 3: initEnvelopes ================= */
  function initEnvelopes() {
    var desk = $("envelope-desk");
    var countEl = $("opened-count");
    var noteEl = $("birthday-note");
    var overlay = $("envelope-overlay");
    var panel = overlay ? overlay.querySelector(".overlay-panel") : null;
    var bigEnvelope = $("big-envelope");
    var overlayPhoto = $("overlay-photo");
    var overlayPlaceholder = $("overlay-photo-placeholder");
    var overlayTitle = $("overlay-title");
    var overlayDate = $("overlay-date");
    var overlayCaption = $("overlay-caption");
    var overlayPhotoBtn = $("overlay-photo-button");
    var overlayCloseBtn = $("overlay-close-button");
    var lightbox = $("photo-lightbox");
    var lightboxPhoto = $("lightbox-photo");
    var lightboxPlaceholder = $("lightbox-placeholder");
    var lightboxCloseBtn = $("lightbox-close-button");
    if (!desk || !overlay) return;

    var currentMemory = null;
    var sourceButton = null;
    var preloaded = false;
    var overlayTimer = null;

    function openedCount() {
      return state.openedEnvelopes.length;
    }

    function updateCountAndNote() {
      updateGreetings();
      if (countEl) {
        countEl.textContent = fillTemplate(
          text("openedCountTemplate", "{done} of {total} opened"),
          { done: openedCount(), total: MEMORIES.length }
        );
      }
      var allOpen = MEMORIES.length > 0 && openedCount() >= MEMORIES.length;
      if (noteEl) noteEl.hidden = !allOpen;
      if (allOpen) unlockPage(4);
    }

    function iconSpan(className, iconId) {
      var span = document.createElement("span");
      span.className = className;
      span.setAttribute("aria-hidden", "true");
      span.innerHTML =
        '<svg class="accent-icon" aria-hidden="true"><use href="#' + iconId + '"></use></svg>';
      return span;
    }

    function renderEnvelopes() {
      desk.innerHTML = "";
      var tilts = [-4, 3, -2, 5, -3, 2, -5, 4];
      var lifts = [6, -3, 3, -5, 5, -2, 4, -4];

      MEMORIES.forEach(function (memory, index) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "envelope-item";
        btn.style.setProperty("--tilt", tilts[index % tilts.length] + "deg");
        btn.style.setProperty("--lift-y", lifts[index % lifts.length] + "px");
        btn.setAttribute("data-memory-id", memory.id);
        btn.setAttribute("aria-haspopup", "dialog");

        var isOpened = state.openedEnvelopes.indexOf(memory.id) !== -1;
        if (isOpened) btn.classList.add("is-opened");

        var titleText = memory.title || "Memory";
        var dateText = memory.date || "";
        btn.setAttribute(
          "aria-label",
          titleText + (dateText ? ", " + dateText : "") +
            (isOpened ? " (opened)" : "") + ". " + text("envelopeTapHint", "Tap to open") + "."
        );

        btn.appendChild(iconSpan("envelope-stamp", "icon-heart"));
        btn.appendChild(iconSpan("envelope-seal", "icon-rose"));

        var title = document.createElement("span");
        title.className = "envelope-item-title";
        title.textContent = titleText;
        btn.appendChild(title);

        var date = document.createElement("span");
        date.className = "envelope-item-date";
        date.textContent = dateText;
        btn.appendChild(date);

        var badge = document.createElement("span");
        badge.className = "envelope-opened-badge";
        badge.textContent = text("openedLabel", "Opened");
        badge.hidden = !isOpened;
        btn.appendChild(badge);

        btn.addEventListener("click", function () {
          openEnvelope(memory, btn);
        });
        desk.appendChild(btn);
      });

      updateCountAndNote();
    }

    function preloadMemories() {
      if (preloaded) return;
      preloaded = true;
      MEMORIES.forEach(function (memory) {
        if (!memory.photo) return;
        var img = new Image();
        img.src = memory.photo;
      });
    }

    function wirePhoto(imgEl, placeholderEl, memory) {
      if (!imgEl || !placeholderEl) return;
      imgEl.hidden = true;
      placeholderEl.hidden = true;
      if (!memory || !memory.photo) {
        placeholderEl.hidden = false;
        return;
      }
      var handleLoad = function () {
        imgEl.hidden = false;
        placeholderEl.hidden = true;
      };
      var handleError = function () {
        imgEl.hidden = true;
        placeholderEl.hidden = false;
      };
      imgEl.addEventListener("load", handleLoad, { once: true });
      imgEl.addEventListener("error", handleError, { once: true });
      imgEl.alt = text("photoAltPrefix", "Photo for the memory titled ") + (memory.title || "");
      imgEl.src = memory.photo;
      if (imgEl.complete && imgEl.naturalWidth > 0) handleLoad();
    }

    function markOpened(memory, btn) {
      if (state.openedEnvelopes.indexOf(memory.id) === -1) {
        state.openedEnvelopes.push(memory.id);
        saveState();
      }
      if (btn) {
        btn.classList.add("is-opened");
        var badge = btn.querySelector(".envelope-opened-badge");
        if (badge) badge.hidden = false;
      }
      updateCountAndNote();
    }

    function openEnvelope(memory, btn) {
      currentMemory = memory;
      sourceButton = btn;
      preloadMemories();

      if (overlayTitle) overlayTitle.textContent = memory.title || "";
      if (overlayDate) overlayDate.textContent = memory.date || "";
      if (overlayCaption) overlayCaption.textContent = memory.caption || "";
      wirePhoto(overlayPhoto, overlayPlaceholder, memory);

      if (panel) panel.classList.remove("is-open");
      if (bigEnvelope) bigEnvelope.classList.remove("is-open");

      overlay.hidden = false;
      document.body.style.overflow = "hidden";

      markOpened(memory, btn);

      window.requestAnimationFrame(function () {
        window.setTimeout(function () {
          if (panel) panel.classList.add("is-open");
          if (bigEnvelope) bigEnvelope.classList.add("is-open");
        }, prefersReducedMotion ? 0 : 40);
      });

      if (overlayCloseBtn) {
        window.setTimeout(function () { overlayCloseBtn.focus({ preventScroll: true }); }, 30);
      }
    }

    function closeEnvelope() {
      if (overlay.hidden) return;
      if (lightbox && !lightbox.hidden) {
        closeLightbox();
        return;
      }
      if (panel) panel.classList.remove("is-open");
      if (bigEnvelope) bigEnvelope.classList.remove("is-open");
      if (overlayTimer) window.clearTimeout(overlayTimer);
      overlayTimer = window.setTimeout(function () {
        overlay.hidden = true;
        document.body.style.overflow = "";
        currentMemory = null;
        if (sourceButton) sourceButton.focus({ preventScroll: true });
      }, prefersReducedMotion ? 0 : 320);
    }

    function openLightbox() {
      if (!currentMemory || !lightbox) return;
      wirePhoto(lightboxPhoto, lightboxPlaceholder, currentMemory);
      lightbox.hidden = false;
      if (lightboxCloseBtn) lightboxCloseBtn.focus({ preventScroll: true });
    }

    function closeLightbox() {
      if (!lightbox || lightbox.hidden) return;
      lightbox.hidden = true;
      if (overlayPhotoBtn) overlayPhotoBtn.focus({ preventScroll: true });
    }

    if (overlayPhotoBtn) {
      overlayPhotoBtn.addEventListener("click", openLightbox);
    }
    if (overlayCloseBtn) {
      overlayCloseBtn.addEventListener("click", closeEnvelope);
    }
    if (lightboxCloseBtn) {
      lightboxCloseBtn.addEventListener("click", closeLightbox);
    }

    overlay.querySelectorAll("[data-close-overlay]").forEach(function (backdrop) {
      backdrop.addEventListener("click", closeEnvelope);
    });
    if (lightbox) {
      lightbox.querySelectorAll("[data-close-lightbox]").forEach(function (backdrop) {
        backdrop.addEventListener("click", closeLightbox);
      });
    }

    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      if (lightbox && !lightbox.hidden) {
        closeLightbox();
        return;
      }
      if (!overlay.hidden) closeEnvelope();
    });

    var nextBtn = $("envelopes-next-button");
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        unlockPage(4);
        showPage(4);
      });
    }

    renderEnvelopes();

    /* Warm the photo cache as soon as page 3 first appears. */
    var observer = new MutationObserver(function () {
      if (shownPage === 3) preloadMemories();
    });
    observer.observe(document.body, { attributes: true, attributeFilter: ["data-page"] });
  }

  /* ===== Page 4: initPageFour — ribbon-wrapped letter ===== */
  function initPageFour() {
    var btn = $("page-four-button");
    var stage = $("page-four-stage");
    var envelope = $("page-four-envelope");
    var envelopeInstruction = $("page-four-envelope-instruction");
    var scroll = $("page-four-scroll");
    var canvas = $("page-four-roll-canvas");
    var mask = $("page-four-letter-mask");
    var letter = $("page-four-letter");
    var heading = $("page-four-letter-heading");
    var instruction = $("page-four-instruction");
    var rollUp = $("page-four-roll-up");
    if (!btn || !stage || !envelope || !scroll || !mask || !letter || !rollUp) return;
    var phase = "sealed";
    var timers = [];
    var frame = null;
    var progress = 0;
    var letterHeight = 0;
    var rollContext = null;

    try {
      if (canvas) rollContext = canvas.getContext("2d");
    } catch (err) { /* CSS paper roll is the fallback when canvas is unavailable. */ }
    if (rollContext) stage.classList.add("has-canvas");

    function schedule(callback, delay) {
      timers.push(window.setTimeout(callback, delay));
    }

    /* Draw a rotating cylindrical sheet with layered spiral end-caps.
       Canvas is only used for the moving roll; the readable letter stays HTML. */
    function drawRoll(amount) {
      if (!rollContext || scroll.hidden) return;
      var width = scroll.clientWidth;
      var height = scroll.clientHeight;
      if (!width || !height) return;
      var ratio = Math.min(window.devicePixelRatio || 1, 2);
      var pixelWidth = Math.round(width * ratio);
      var pixelHeight = Math.round(height * ratio);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      var ctx = rollContext;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);

      var diameter = height - 24;
      var cy = height / 2;
      var top = cy - diameter / 2;
      var cap = Math.max(3, Math.min(20, diameter * .23));
      var left = cap + 6;
      var right = width - cap - 6;
      var rotation = amount * Math.PI * 7;

      ctx.save();
      ctx.shadowColor = "rgba(74, 45, 31, .4)";
      ctx.shadowBlur = Math.min(22, diameter * .2);
      ctx.shadowOffsetY = Math.min(14, diameter * .12);
      ctx.fillStyle = "#c9a77c";
      ctx.fillRect(left, top, right - left, diameter);
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.rect(left, top, right - left, diameter);
      ctx.clip();
      var shading = ctx.createLinearGradient(0, top, 0, top + diameter);
      shading.addColorStop(0, "#9d7956");
      shading.addColorStop(.12, "#f4e5c4");
      shading.addColorStop(.3, "#dfc39a");
      shading.addColorStop(.52, "#f8ebcf");
      shading.addColorStop(.78, "#c8a67f");
      shading.addColorStop(1, "#826246");
      ctx.fillStyle = shading;
      ctx.fillRect(left, top, right - left, diameter);

      /* Grain and the moving paper seam make the surface visibly rotate. */
      for (var i = 0; i < 27; i++) {
        var grainY = top + ((i * 37 + amount * 140) % Math.max(diameter, 1));
        ctx.fillStyle = i % 3 === 0 ? "rgba(102, 69, 42, .11)" : "rgba(255, 250, 230, .12)";
        ctx.fillRect(left + 4, grainY, right - left - 8, Math.max(.4, diameter / 210));
      }
      var seamY = cy + Math.sin(rotation) * diameter * .37;
      ctx.beginPath();
      for (var x = left; x <= right; x += 10) {
        var y = seamY + Math.sin((x - left) / 36) * Math.min(3, diameter * .04);
        if (x === left) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "rgba(102, 68, 39, .28)";
      ctx.lineWidth = Math.max(.7, diameter / 90);
      ctx.stroke();
      if (amount > .08 && Math.cos(rotation) > .22 && diameter > 32) {
        var ink = $("page-four-letter-text").textContent;
        var excerpt = ink.slice(Math.floor(amount * Math.max(0, ink.length - 32)), 32 + Math.floor(amount * Math.max(0, ink.length - 32)));
        ctx.fillStyle = "rgba(76, 52, 42, .38)";
        ctx.font = "italic " + Math.min(13, diameter * .12) + "px cursive";
        ctx.fillText(excerpt, left + 26, cy + Math.sin(rotation) * diameter * .23, right - left - 48);
      }
      ctx.restore();

      /* Coiled layers at both ends shrink as the paper unrolls. */
      [left, right].forEach(function (endX) {
        ctx.save();
        ctx.shadowColor = "rgba(64, 39, 25, .28)";
        ctx.shadowBlur = 6;
        ctx.fillStyle = "#d2b48b";
        ctx.beginPath();
        ctx.ellipse(endX, cy, cap, diameter / 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        var endShade = ctx.createRadialGradient(endX - cap * .18, cy - diameter * .12, 1, endX, cy, diameter * .55);
        endShade.addColorStop(0, "#956d4b");
        endShade.addColorStop(.26, "#d6b58b");
        endShade.addColorStop(.68, "#f4e3c3");
        endShade.addColorStop(1, "#a57e58");
        ctx.fillStyle = endShade;
        ctx.beginPath();
        ctx.ellipse(endX, cy, cap, diameter / 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(110, 78, 48, .55)";
        ctx.lineWidth = 1;
        for (var layer = 1; layer <= 3; layer++) {
          ctx.beginPath();
          ctx.ellipse(endX, cy, cap * (1 - layer * .2), diameter * (1 - layer * .2) / 2, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.beginPath();
        for (var turn = 0; turn <= 100; turn++) {
          var angle = turn * Math.PI * 6 / 100 + rotation;
          var coil = turn / 100 * .55;
          var sx = endX + Math.cos(angle) * cap * coil;
          var sy = cy + Math.sin(angle) * diameter * coil / 2;
          if (!turn) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      });
    }

    /* The flat HTML sheet is exposed behind the travelling cylinder.
       Neither the paper nor its text is ever stretched or scaled. */
    function renderPaper(amount) {
      progress = amount;
      var gap = 85 * (1 - amount);
      var edge = gap + letterHeight * amount;
      var diameter = 14 + 112 * Math.pow(1 - amount, .72);
      var tubeHeight = diameter + 24;
      mask.style.top = gap + "px";
      mask.style.height = letterHeight * amount + "px";
      scroll.style.height = tubeHeight + "px";
      scroll.style.top = edge - tubeHeight / 2 + "px";
      stage.style.height = Math.max(190, edge + tubeHeight / 2 + 15) + "px";
      drawRoll(amount);
    }

    function animatePaper(from, to, done) {
      var start = null;
      function tick(now) {
        if (start === null) start = now;
        var elapsed = Math.min(1, (now - start) / 2100);
        var eased = elapsed * elapsed * (3 - 2 * elapsed);
        renderPaper(from + (to - from) * eased);
        if (elapsed < 1) frame = window.requestAnimationFrame(tick);
        else {
          frame = null;
          done();
        }
      }
      frame = window.requestAnimationFrame(tick);
    }

    function resetLetter() {
      timers.forEach(function (timer) { window.clearTimeout(timer); });
      timers = [];
      if (frame !== null) window.cancelAnimationFrame(frame);
      frame = null;
      phase = "sealed";
      diaryIsOpen = false;
      progress = 0;
      stage.classList.remove("is-extracting", "is-untying", "is-unrolling", "is-settling", "is-open", "is-rolling", "is-tying");
      stage.style.height = "";
      envelope.hidden = false;
      envelope.disabled = false;
      envelope.setAttribute("aria-expanded", "false");
      if (envelopeInstruction) envelopeInstruction.hidden = false;
      mask.hidden = true;
      mask.style.top = "";
      mask.style.height = "";
      letter.hidden = true;
      scroll.hidden = true;
      scroll.style.top = "";
      scroll.style.height = "";
      scroll.disabled = false;
      scroll.setAttribute("aria-expanded", "false");
      rollUp.disabled = false;
      btn.hidden = true;
      if (instruction) instruction.hidden = true;
      drawRoll(0);
    }

    envelope.addEventListener("click", function () {
      if (phase !== "sealed") return;
      phase = "extracting";
      envelope.disabled = true;
      envelope.setAttribute("aria-expanded", "true");
      if (envelopeInstruction) envelopeInstruction.hidden = true;
      function revealScroll() {
        envelope.hidden = true;
        stage.classList.remove("is-extracting");
        scroll.hidden = false;
        if (instruction) instruction.hidden = false;
        phase = "closed";
        drawRoll(0);
        scroll.focus({ preventScroll: true });
      }
      if (prefersReducedMotion) revealScroll();
      else {
        stage.classList.add("is-extracting");
        schedule(revealScroll, 1100);
      }
    });

    scroll.setAttribute("aria-label", text("pageFourOpenButton", "Unwrap the letter"));
    scroll.addEventListener("click", function () {
      if (phase !== "closed") return;
      phase = "untying";
      scroll.disabled = true;
      scroll.setAttribute("aria-expanded", "true");
      if (instruction) instruction.hidden = true;
      function beginUnrolling() {
        mask.hidden = false;
        letter.hidden = false;
        letterHeight = letter.offsetHeight;
        renderPaper(0);
        stage.classList.remove("is-untying");
        stage.classList.add("is-unrolling");
        phase = "unrolling";
        animatePaper(0, 1, settleEdge);
      }
      function settleEdge() {
        stage.classList.remove("is-unrolling");
        stage.classList.add("is-settling");
        schedule(finishOpening, 350);
      }
      function finishOpening() {
        timers = [];
        stage.classList.remove("is-untying", "is-settling");
        stage.classList.add("is-open");
        scroll.hidden = true;
        rollUp.disabled = false;
        btn.hidden = false;
        phase = "open";
        diaryIsOpen = true;
        unlockPage(5);
        if (heading) heading.focus({ preventScroll: true });
      }

      if (prefersReducedMotion) {
        mask.hidden = false;
        letter.hidden = false;
        letterHeight = letter.offsetHeight;
        renderPaper(1);
        finishOpening();
      } else {
        stage.classList.add("is-untying");
        schedule(beginUnrolling, 550);
      }
    });

    rollUp.addEventListener("click", function () {
      if (phase !== "open") return;
      phase = "rolling";
      diaryIsOpen = false;
      updateStepNavs();
      rollUp.disabled = true;
      btn.hidden = true;
      scroll.hidden = false;
      stage.classList.remove("is-open");

      function reTieRibbon() {
        mask.hidden = true;
        letter.hidden = true;
        stage.classList.remove("is-rolling");
        if (prefersReducedMotion) finishClosing();
        else {
          stage.classList.add("is-tying");
          phase = "tying";
          schedule(finishClosing, 550);
        }
      }
      function finishClosing() {
        timers = [];
        stage.classList.remove("is-tying");
        scroll.disabled = false;
        scroll.setAttribute("aria-expanded", "false");
        if (instruction) instruction.hidden = false;
        phase = "closed";
        scroll.focus({ preventScroll: true });
      }

      if (prefersReducedMotion) {
        renderPaper(0);
        reTieRibbon();
      } else {
        stage.classList.add("is-rolling");
        animatePaper(1, 0, reTieRibbon);
      }
    });

    window.addEventListener("resize", function () {
      if (phase === "sealed" || phase === "extracting" || phase === "closed" || phase === "untying" || phase === "tying") drawRoll(progress);
      else {
        letterHeight = letter.offsetHeight;
        renderPaper(progress);
      }
    });

    new MutationObserver(function () {
      if (shownPage !== 4) resetLetter();
      else drawRoll(progress);
    }).observe(document.body, { attributes: true, attributeFilter: ["data-page"] });

    btn.addEventListener("click", function () {
      unlockPage(5);
      showPage(5);
    });
    resetLetter();
  }

  /* ===== Page 5: initPageFive — unwrap the video gift ===== */
  function initPageFive() {
    var btn = $("page-five-button");
    var gift = $("page-five-gift");
    var video = $("page-five-video");
    var playBtn = $("page-five-play");
    var replayBtn = $("page-five-replay");
    var playAgainBtn = $("page-five-play-again");
    var errorEl = $("page-five-video-error");
    if (!btn || !gift || !video || !playBtn || !replayBtn || !playAgainBtn) return;

    function resetGift() {
      video.pause();
      if (video.readyState > 0) video.currentTime = 0;
      video.controls = false;
      gift.classList.remove("is-open");
      replayBtn.hidden = true;
      playAgainBtn.hidden = true;
      playBtn.disabled = false;
      errorEl.hidden = true;
    }

    function playVideo(replay) {
      errorEl.hidden = true;
      replayBtn.hidden = true;
      playAgainBtn.hidden = true;
      video.muted = false;
      video.volume = 1;
      if (replay) video.currentTime = 0;
      video.controls = true;
      // Play in the click handler, before the reveal animation, to retain user activation.
      var attempt;
      try {
        attempt = video.play();
      } catch (err) {
        resetGift();
        errorEl.hidden = false;
        return;
      }
      gift.classList.add("is-open");
      if (attempt && typeof attempt.catch === "function") {
        attempt.catch(function () {
          if (shownPage !== 5) return;
          resetGift();
          errorEl.hidden = false;
        });
      }
    }

    playBtn.addEventListener("click", function () { playVideo(false); });
    replayBtn.addEventListener("click", function () { playVideo(true); });
    video.addEventListener("ended", function () {
      replayBtn.hidden = false;
      playAgainBtn.hidden = false;
    });
    playAgainBtn.addEventListener("click", function () {
      if (!video.ended) return;
      state = defaultState();
      clearSavedState();
      // A previous visit's pagehide handler must not re-save completed progress.
      window.removeEventListener("pagehide", saveState);
      window.location.reload();
    });
    function updateVideoRatio() {
      if (video.videoWidth && video.videoHeight) {
        gift.style.aspectRatio = video.videoWidth + " / " + video.videoHeight;
      }
    }
    video.addEventListener("loadedmetadata", updateVideoRatio);
    updateVideoRatio();
    video.addEventListener("error", function () {
      if (shownPage === 5) {
        resetGift();
        errorEl.hidden = false;
      }
    });
    // Navigating away and returning always starts with the gift closed and video paused.
    var pageObserver = new MutationObserver(function () {
      if (shownPage !== 5) resetGift();
    });
    pageObserver.observe(document.body, { attributes: true, attributeFilter: ["data-page"] });
    resetGift();

    btn.addEventListener("click", function () {
      resetGift();
      showPage(1);
    });
  }

  /* ---------- Start ---------- */
  function init() {
    applyStaticTexts();
    buildStepNavs();
    initLogin();
    initPuzzle();
    initQuiz();
    initPageFour();
    initPageFive();
    updateGreetings();

    if (state.loggedIn) {
      if (state.unlocked < 1) state.unlocked = 1;
      if (state.currentPage === 0) state.currentPage = 1;
      showPage(state.currentPage, { focus: false, restore: true });
    } else {
      showPage(0, { focus: false });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.addEventListener("pagehide", saveState);
})();
