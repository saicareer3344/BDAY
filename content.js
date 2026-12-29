/*
  ============================================================
  content.js — edit almost everything here.
  You should not need to touch app.js or styles.css for new
  words, quiz questions, memories, photo paths or the password.
  ============================================================
*/
window.BDAY_CONTENT = {
  /*
    CHANGE THIS BEFORE YOU SHARE THE SITE.
    The password is a birthday in DDMMYYYY format.
    Spaces, slashes and hyphens are ignored when checking,
    so 05/03/2000, 05-03-2000 and 05032000 all match.
    The setting below is only a demo so you can test the flow.
    Replace 05032000 with the real date, for example 31122003.
  */
  password: "05032000",

  /*
    Development helper: while true, Previous and Next buttons appear
    below every page so each page can be previewed on its own.
    Set this to false before publishing, and visitors get the locked
    sequence only. Adding ?dev=1 to the address switches the buttons
    on for that visit, and ?dev=0 switches them off.
  */
  devNavigation: true,

  puzzle: {
    image: "assets/photos/puzzle.jpg",
    columns: 4,
    rows: 4,
    peekMs: 2000
  },

  texts: {
    pageTitles: [
      "Something's waiting for you",
      "The first surprise",
      "A little quiz",
      "Envelopes of memories",
      "Still being wrapped",
      "Still being wrapped"
    ],
    stepLabels: ["Puzzle", "Quiz", "Envelopes", "Next", "Last"],
    devPreviousButton: "Previous",
    devNextButton: "Next",
    devCurrentTemplate: "Dev preview \u00b7 Page {current} of {total}",

    /* Page 0 — login */
    loginEyebrow: "A birthday surprise",
    loginHeading: "Something's waiting for you",
    loginIntro: "A little sequence of surprises, made to be opened one at a time. Start with your name, then the date you know well.",
    nameLabel: "Your name",
    namePlaceholder: "Your name",
    passwordLabel: "A date you know well",
    passwordPlaceholder: "A date you know well",
    showPassword: "Show",
    hidePassword: "Hide",
    passwordHint: "Format: DDMMYYYY",
    loginButton: "Open your surprise",
    emptyNameMessage: "Add your name first, so the surprises can say hello properly.",
    emptyPasswordMessage: "Add the date first — try DDMMYYYY.",
    wrongPasswordMessage: "Not quite. Try your special day.",
    loginCardStamp: "Special post",

    /* Page 1 — puzzle */
    puzzleEyebrow: "Surprise one",
    puzzleHeadingTemplate: "Hi, {name} — put the picture back together",
    puzzleInstruction: "Drag a piece onto another to swap them, or tap one piece and then another.",
    peekButton: "Peek",
    shuffleButton: "Shuffle again",
    puzzleSelectedMessage: "Piece picked. Tap another piece to swap.",
    puzzleSwappedMessage: "Swapped. Keep going.",
    puzzleDragHint: "Keep dragging, then let go to swap.",
    solvedHeadingTemplate: "You did it, {name}!",
    solvedText: "Every piece is in place. The next surprise is ready when you are.",
    nextSurpriseButton: "Next surprise",
    puzzleAltText: "The finished puzzle picture: a birthday cake, balloons, bunting, confetti and stationery on a lilac table.",
    puzzleMissingMessage: "The puzzle photo could not be loaded. Check its path in content.js.",

    /* Page 2 — quiz */
    quizEyebrow: "Surprise two",
    quizHeadingTemplate: "A little quiz, {name}",
    quizIntro: "Answer at your own pace. There is no score and no way to fail — wrong tries just bring a hint a bit closer.",
    questionOfTemplate: "Question {current} of {total}",
    typePlaceholder: "Type your answer here",
    checkAnswerButton: "Check answer",
    correctHeading: "That's right",
    continueButton: "Continue",
    finishQuizButton: "Open your envelopes",
    emptyTypedMessage: "Type an answer first, then tap Check answer.",
    wrongMessages: [
      "Not that one — give it another go.",
      "Close in spirit, not quite in fact. Try again.",
      "Still not it, but the hint can help now. Try once more."
    ],
    hintPrefix: "Hint: ",
    quizDoneHeading: "Quiz finished — nicely done",
    quizDoneText: "Your envelopes are waiting on the next page.",
    quizDoneButton: "Go to your envelopes",

    /* Page 3 — envelopes */
    envelopesEyebrow: "Surprise three",
    envelopesHeadingTemplate: "Envelopes, just for you, {name}",
    envelopesIntro: "Tap an envelope to open it. Open every envelope to reach the birthday note at the end.",
    openedCountTemplate: "{done} of {total} opened",
    openedLabel: "Opened",
    envelopeTapHint: "Tap to open",
    closeButton: "Close",
    enlargeHint: "Tap the photo to make it bigger",
    enlargeButton: "Make photo bigger",
    photoAltPrefix: "Photo for the memory titled ",
    photoMissingTitle: "Photo coming soon",
    photoMissingText: "Add the photo file, or update its path in content.js.",
    birthdayNoteHeading: "A birthday note, just for you",
    continueToNextButton: "Continue to the next surprise",

    /*
      PLACEHOLDER MESSAGE — replace the text below with your own
      birthday message in content.js. This note appears on page 3
      after every envelope has been opened.
    */
    birthdayMessage: "[PLACEHOLDER] Write your birthday message here in content.js. Thank you for being such a great friend — I hope this year brings you good cake, good company, and plenty of reasons to celebrate. Happy birthday!",

    /* Page 4 — still being wrapped */
    pageFourEyebrow: "Surprise four",
    pageFourHeading: "Still being wrapped",
    pageFourText: "This page is a placeholder for now. When you are ready, turn it into the next surprise: one new section in index.html and one new function in app.js.",
    pageFourButton: "Unwrap the next one",

    /* Page 5 — still being wrapped */
    pageFiveEyebrow: "Surprise five",
    pageFiveHeading: "Still being wrapped",
    pageFiveText: "This last page is also a placeholder. Add your final surprise here when you are ready — one new section in index.html and one new function in app.js.",
    pageFiveButton: "Back to the first surprise",
    backButton: "Back"
  },

  /*
    Page 2 questions. Replace every placeholder below with your own.
    Two kinds are supported:

    1) Multiple choice (type omitted or "choice"):
       options: 3 or 4 choices
       correct: must match one option exactly (case is ignored)
       hint: shown after two wrong tries
       note: shown after a correct answer

    2) Typed answer (type: "text"):
       answer: the answer to accept
       accept: optional extra spellings that also count
       hint / note: same as above
  */
  quiz: [
    {
      type: "choice",
      question: "[PLACEHOLDER Q1] Replace this with your first question in content.js.",
      options: ["[PLACEHOLDER] Option A", "[PLACEHOLDER] Option B", "[PLACEHOLDER] Option C"],
      correct: "[PLACEHOLDER] Option B",
      hint: "[PLACEHOLDER] Add a hint for this question here.",
      note: "[PLACEHOLDER] Add the short note about this memory here. It appears after a correct answer."
    },
    {
      type: "choice",
      question: "[PLACEHOLDER Q2] Replace this with your second question in content.js.",
      options: ["[PLACEHOLDER] Option A", "[PLACEHOLDER] Option B", "[PLACEHOLDER] Option C", "[PLACEHOLDER] Option D"],
      correct: "[PLACEHOLDER] Option C",
      hint: "[PLACEHOLDER] Add a hint for this question here.",
      note: "[PLACEHOLDER] Add the short note about this memory here."
    },
    {
      type: "text",
      question: "[PLACEHOLDER Q3] Replace this with a typed-answer question in content.js.",
      answer: "[PLACEHOLDER ANSWER]",
      accept: ["placeholder typed answer", "typed placeholder"],
      hint: "[PLACEHOLDER] Add a hint for this question here.",
      note: "[PLACEHOLDER] Add the short note about this memory here."
    },
    {
      type: "choice",
      question: "[PLACEHOLDER Q4] Replace this with your fourth question in content.js.",
      options: ["[PLACEHOLDER] Option A", "[PLACEHOLDER] Option B", "[PLACEHOLDER] Option C"],
      correct: "[PLACEHOLDER] Option A",
      hint: "[PLACEHOLDER] Add a hint for this question here.",
      note: "[PLACEHOLDER] Add the short note about this memory here."
    },
    {
      type: "text",
      question: "[PLACEHOLDER Q5] Replace this with your fifth question in content.js.",
      answer: "[PLACEHOLDER ANSWER]",
      accept: ["placeholder typed answer"],
      hint: "[PLACEHOLDER] Add a hint for this question here.",
      note: "[PLACEHOLDER] Add the short note about this memory here."
    }
  ],

  /*
    Page 3 memories. Replace every placeholder below with your own.
    To add a photo:
      1. Copy the photo into assets/photos/
      2. Set its file name in "photo" below, for example
         "assets/photos/beach-day.jpg"
    If a photo file is missing, a neat placeholder is shown instead.
  */
  memories: [
    {
      id: "memory-1",
      photo: "assets/photos/memory-1.jpg",
      title: "[PLACEHOLDER] Memory one",
      date: "[Add a date]",
      caption: "[PLACEHOLDER] Add a short caption for this memory in content.js."
    },
    {
      id: "memory-2",
      photo: "assets/photos/memory-2.jpg",
      title: "[PLACEHOLDER] Memory two",
      date: "[Add a date]",
      caption: "[PLACEHOLDER] Add a short caption for this memory in content.js."
    },
    {
      id: "memory-3",
      photo: "assets/photos/memory-3.jpg",
      title: "[PLACEHOLDER] Memory three",
      date: "[Add a date]",
      caption: "[PLACEHOLDER] Add a short caption for this memory in content.js."
    },
    {
      id: "memory-4",
      photo: "assets/photos/memory-4.jpg",
      title: "[PLACEHOLDER] Memory four",
      date: "[Add a date]",
      caption: "[PLACEHOLDER] Add a short caption for this memory in content.js."
    },
    {
      id: "memory-5",
      photo: "assets/photos/memory-5.jpg",
      title: "[PLACEHOLDER] Memory five",
      date: "[Add a date]",
      caption: "[PLACEHOLDER] Add a short caption for this memory in content.js."
    }
  ]
};
