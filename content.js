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
  password: "01012004",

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
      "A letter for you",
      "One last gift for you"
    ],
    stepLabels: ["Puzzle", "Quiz", "Envelopes", "Next", "Last"],
    devPreviousButton: "Previous",
    devNextButton: "Next",
    devCurrentTemplate: "Dev preview \u00b7 Page {current} of {total}",

    /* Page 0 — login */
    loginEyebrow: "A birthday surprise",
    loginHeading: "Something's waiting for you",
    loginIntro: "A little sequence of surprises, made to be opened one at a time. Start with your name, then the date you know well.",
    nameLabel: "Username",
    namePlaceholder: "Username",
    passwordLabel: "A date you know well",
    passwordPlaceholder: "A date you know well",
    showPassword: "Show",
    hidePassword: "Hide",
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
    quizPreviousButton: "Previous question",
    quizNextButton: "Next question",
    quizReviewButton: "Review answers",
    quizBackToCurrentButton: "Back to current question",
    quizBackToResultsButton: "Back to results",
    quizReviewAnswerTemplate: "Correct answer: {answer}",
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

    /* Page 4 — ribbon-wrapped letter */
    pageFourEyebrow: "Surprise four",
    pageFourHeading: "A letter for you",
    pageFourText: "A little note, tied up just for you.",
    pageFourOpenButton: "Unwrap the letter",
    pageFourInstruction: "Click the ribbon to unravel the letter",
    pageFourLetterText: `Happy Birthday, Lavanya !

Birthday ku kuttiya edhana note eluthalaame nu yosichen aana paah, elutha aramichaa neriyaa eluthalam polaa namala pathi.

When I look back at all the tie we spent together, I realize how many kutti kutti things have become memories. Random conversations , movies we watched and talked about , namma bike rides (I really love that), namma kuttti utti kadai ku ponadhu like elaneer karumbu etc, CAT exm time la onna padichadhu , college laa yaarum pakadha bothu kai pudichitu ukandhadhu, sometimes unnecessary arguments , kutti kutti sandaigal , veetu kadhaigal nu neriyaaaa pesirkom neriyaa spend panirkom......and in this journey you have become a big part of a story I enjoy looking back on.

Innum namma hand hold pannapo un kai epdi feel aachu andha warmth andha anbu epdi irunchu nu still I can feel in my hand. Maths class apo , cat exam apo , exam mudichitu , corridor la , steps laa paaaah cute and wonderful memories 🤣🤣

Unta pesanum nu en vandi eh vechitu dha aramichen ,naa EV otnadhe illa nee kudu oru naal try panren nu , adha pathi pesi konja naal la call panni eduthutu vanta............aniki en friends ta laam poi solitu vandhen unna paaka..........enaku EV otanum nradhu laam aduthu dha...UNNA meet panren nradhu dha anga enaku romba perusa terijidhu 

Coming to our bike rides, naa ipovum andha route la dha office poitu thriumba vandhutu iruken.....daily anga cross panrapo namma memories mattu dha nyabagam varum . Either you or me will be waiting at Arumbakkam station and we will go together from there , similarly retur varapo Chinmaya nagar road eh pudcihi varuvom....vara vazhi laa elaneer or juice nu engayaadhu nintu irupom ...........unaku idhu nyabagam ikaa namma maths maam namala paathutu ponaangalae. sema siripu enaku aniki..........apdiye going forward mmda , en veetu pakkam , un veetu pakkam , roundatana nu apdi ipdi vandhutu irundhom

and how can I forget ANNA TOWER🤣🤣🤣🤣🤣embarrass pani uta aniki..........aana yeah I will remember that for my lifetime

there are still a plenty of things i wanna experience with you. i am looking forward to see what memories comes up next 

I hope this year brings you happiness , peace , exciting oppurtunites , growth , happy moments and a plenty of reason to laugh. 

I also hope you keep being yourself. Keep sharing your opinions, asking questions, laughing at silly things, and getting excited about the little things that matter to you. Those are the details that make you who you are. 

once Again Happiest Birthday my Dear. Lavanya💎

~Anish`,
    pageFourRollUpButton: "Roll up the letter",
    pageFourButton: "Continue to the final surprise",

    /* Page 5 — video gift */
    pageFiveEyebrow: "Surprise five",
    pageFiveHeading: "One last gift for you",
    pageFiveText: "Press Play to unwrap your final surprise.",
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
      question: "What was the first nickname we gave each other? ❤️",
      options: ["A. Partner", "B. White Bear", "C. Eruma 🐃"],
      correct: "A. Partner",
      hint: "Think back to the very beginning.",
      note: "Partner was the first! ❤️"
    },
    {
      type: "text",
      question: "Which restaurant did we first eat at together?",
      answer: "Suprabatham",
      accept: ["Hotel Suprabatham"],
      note: "Our first meal together was at Suprabatham!"
    },
    {
      type: "choice",
      question: "What was the first movie we watched together on our phones?",
      options: ["A. Hi Nanna", "B. Amaran", "C. Lover"],
      correct: "A. Hi Nanna",
      note: "Hi Nanna ❤️ We actually started watching Ante Sundaraniki first, but then switched to Hi Nanna. 🥹"
    },
    {
      type: "text",
      question: "Which movie did we watch at the exact same time?",
      answer: "Orphan",
      hint: "We watched it on Amazon Prime at night."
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
