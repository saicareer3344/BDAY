# A birthday surprise sequence

A small static website made as a birthday gift for a close friend. It opens
one surprise at a time:

0. **Login** — a name, plus a birthday-date password gate.
1. **Puzzle** — a 4 × 4 jigsaw (drag, tap-two-to-swap, keyboard, and Peek).
2. **Quiz** — five memory questions, multiple choice and typed answers.
3. **Envelopes** — tap scattered envelopes to open photo memories, then a
   birthday note.
4. **Still being wrapped** — a placeholder page, ready for a later surprise.
5. **Still being wrapped** — a second placeholder page, ready for later.

Plain HTML, CSS and JavaScript only. No framework, no build step, no
backend, no analytics or tracking.

## Before you share it — please read this

1. **Change the password in `content.js`.** It ships with the demo setting
   `05032000` (the example date format from the brief) so you can test the
   flow. Replace it with the real birthday in `DDMMYYYY` format.
2. **Replace every `[PLACEHOLDER]` item** in `content.js`: the quiz
   questions, the memory titles/captions/dates, and the birthday message.
3. **Add the memory photos** to `assets/photos/` (see "Adding photos").
4. Optionally replace `assets/photos/puzzle.jpg` with your own photo.

This password gate is playful, not real security. The password sits in
`content.js`, where anyone who opens the page source can read it. Treat it
as a fun clue, not a secret, and do not reuse a passcode you care about
elsewhere.

## How to run it

Option A — just open the file:

- Double-click `index.html`, or open it from your browser's File menu.
- This works because the scripts are classic scripts (no modules, no
  build step).

Option B — serve it locally (closer to how hosting behaves):

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000` in your browser.

## How to edit the content

Almost everything lives in **`content.js`** — wording, the password, the
quiz, the memories, photo paths and the birthday message. You should not
need to touch `app.js` or `styles.css` for normal edits.

### The password

```js
password: "05032000",
```

Set it to the birthday in `DDMMYYYY` format. Spaces, slashes and hyphens
are ignored when checking, so `05/03/2000`, `05-03-2000` and `05032000`
all work. The hint under the field reads `Format: DDMMYYYY`.

The name typed on the login page is greeted on later pages. There is no
hard-coded name to edit.

### The puzzle

```js
puzzle: {
  image: "assets/photos/puzzle.jpg",
  columns: 4,
  rows: 4,
  peekMs: 2000
},
```

- `image` is centred and cropped to a square for the board, without
  stretching, whatever its original shape.
- `columns` / `rows` set the grid size (4 × 4 by default).
- `peekMs` is how long the Peek button shows the full picture (2 seconds
  by default).

To use a different photo, either replace `assets/photos/puzzle.jpg` or
copy your photo into `assets/photos/` and update `image`.

### The quiz

Each entry in the `quiz` list in `content.js` becomes one screen, with a
progress bar. There is no score and no way to fail: a wrong answer brings
a friendly nudge, and the hint appears after two wrong tries. A correct
answer shows the `note`, then a Continue button.

Multiple choice (3 or 4 options):

```js
{
  type: "choice",
  question: "Your question here?",
  options: ["Option A", "Option B", "Option C"],
  correct: "Option B",
  hint: "Shown after two wrong tries.",
  note: "Shown after a correct answer."
}
```

`correct` should match one option's wording (case is ignored).

Typed answer (case and extra spaces are ignored):

```js
{
  type: "text",
  question: "Your question here?",
  answer: "the answer",
  accept: ["an optional extra spelling"],
  hint: "Shown after two wrong tries.",
  note: "Shown after a correct answer."
}
```

You can add or remove questions — the progress count follows the list.

### The memories (page 3 envelopes)

Each entry in the `memories` list in `content.js` becomes one envelope:

```js
{
  id: "memory-1",
  photo: "assets/photos/memory-1.jpg",
  title: "Memory title",
  date: "A date",
  caption: "A short caption."
}
```

- Give each memory a unique `id`.
- Add as many or as few as you like. The birthday note at the end appears
  once every envelope has been opened.
- Envelopes are scattered at slight angles automatically. On a phone they
  wrap into a column and the page scrolls if there are many.

### The birthday message

Edit `birthdayMessage` in the `texts` object in `content.js`. It appears
on page 3 after all envelopes are opened, followed by the button that
unlocks page 4. It is a placeholder right now — replace it with your own
words.

### Other wording

Login messages, puzzle messages, quiz nudges, button labels and the
"Still being wrapped" pages all live in the `texts` object in
`content.js`. Template words such as `{name}`, `{current}`, `{total}`,
`{done}` are filled in automatically.

## Adding photos

1. Copy each photo into the `assets/photos/` folder, for example
   `assets/photos/beach-day.jpg`.
2. Set that path in the memory's `photo` field in `content.js`
   (or update the puzzle `image` path).
3. Keep file names lower-case and avoid spaces if you can.

If a photo file is missing, the envelope and polaroid show a neat
"Photo coming soon" placeholder instead of a broken image, so the site
still works while you gather photos.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The six page sections and the shared overlays. |
| `styles.css` | All styling. Each page's palette is in CSS variables at the top (`body[data-page="0"]` through `"5"`). |
| `app.js` | Page logic: `initLogin`, `initPuzzle`, `initQuiz`, `initEnvelopes`, `initPageFour`, `initPageFive`. |
| `content.js` | Everything editable: password, wording, puzzle settings, quiz, memories, birthday message. |
| `assets/photos/` | The puzzle photo and your memory photos. |

## How progress and locking work

- Progress is saved in the browser's local storage, so a refresh keeps
  her place: name, unlocked pages, puzzle arrangement, quiz position and
  opened envelopes.
- A page only opens after the page before it is finished. The step buttons
  at the top of each page only take her to pages already unlocked, and
  there are no page URLs to guess.
- To test from scratch, append `?reset=1` to the page address, for
  example `index.html?reset=1`. That clears the saved progress.
- If local storage is unavailable (some private-browsing modes), progress
  is kept in memory for that visit instead, and the site keeps working.

## Development navigation (Previous / Next buttons)

While you are building the pages one by one, a dashed bar fixed to the
bottom of the screen has **Previous** and **Next** buttons, so they stay
visible without scrolling. They jump straight to the neighbouring
page for previewing, even if that page is still locked in the normal flow,
so you can work on page 3, say, without first finishing pages 1 and 2.

- Previewing a page this way does not change the saved unlock progress.
  Completing a page with its own buttons still unlocks the next page as
  usual, and `?reset=1` starts clean again.
- The bars follow the `devNavigation` setting at the top of `content.js`.
  **Set it to `false` before publishing** so visitors only ever see the
  locked sequence. Adding `?dev=1` to the page address switches the bars
  on for that visit, and `?dev=0` switches them off.

## Building pages 4 and 5 later

Both pages are already wired into the unlock order as simple
"Still being wrapped" pages. Each new surprise needs:

1. Markup inside its existing `<section>` in `index.html`.
2. Logic in its one function in `app.js` (`initPageFour` / `initPageFive`).
3. Wording in `content.js`, so the text stays easy to edit.
4. Any new styling in `styles.css`, reusing the page 4 / 5 palette
   variables.

## How to publish it

The site is fully static, so any static host works. Keep `index.html` at
the site root and keep the `assets/` folder beside it.

- **GitHub Pages:** push these files to a GitHub repository, then open
  Settings → Pages, choose "Deploy from a branch", pick your branch and
  the `/ (root)` folder, and save. Your site appears at
  `https://YOUR-USERNAME.github.io/REPOSITORY/`.
- **Netlify Drop:** drag the whole project folder onto
  <https://app.netlify.com/drop>. No build settings are needed.
- **Cloudflare Pages:** create a project, upload the folder (or connect
  the repository), and leave the build output as the project root with no
  build command.
- **Any other static host / your own server:** upload `index.html`,
  `styles.css`, `app.js`, `content.js` and `assets/` exactly as they are.

After publishing, test it in a private/incognito window and on a phone:
log in, drag a puzzle piece, answer a quiz question, and open an envelope.

## Testing checklist

- Login accepts the birthday as `DDMMYYYY`, `DD/MM/YYYY` and
  `DD-MM-YYYY`, and rejects other dates with a shake and a nudge.
- Each page unlocks only after the previous one is finished.
- The puzzle works by touch, mouse and keyboard (activate two pieces to
  swap); Peek shows the full picture for 2 seconds.
- Refreshing keeps the place; `?reset=1` clears it.
- Nothing scrolls sideways at 360 px wide, and the puzzle board stays
  fully on screen.
- Envelope opening can be closed with the Close button, a tap outside,
  or the Escape key. Tapping a polaroid photo enlarges it.
- Motion eases off automatically for people who prefer reduced motion.

## Troubleshooting

- **A photo shows "Photo coming soon":** check the spelling and path in
  `content.js` against the file in `assets/photos/` (paths are
  case-sensitive on most hosts).
- **The puzzle looks wrong:** check the `image` path under `puzzle` in
  `content.js`. The photo is centre-cropped to a square.
- **The login will not accept the date:** the demo password is
  `05032000` until you change it in `content.js`. Remember the format is
  day first: `DDMMYYYY`.
- **Progress seems stuck:** open the page with `?reset=1` to start again.
