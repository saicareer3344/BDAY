# Change tracker

## Summary of changes

All changes below set up the login page so that only the name "Lavanya" (in any casing, with the allowed spacing variants) is accepted, the password is now `01012004`, the "Format: DDMMYYYY" hint text is gone, the name field label reads "Username" with a capital U, the default greeting fallback is "Lavanya" instead of "friend", and all 6 pages now have scattered minimalistic diamond decorations in complementary colors per page.

### Files touched

- `content.js`
- `index.html`
- `app.js`
- `styles.css`

### content.js

1. Changed the password from `"05032000"` to `"01012004"`.
2. Changed `nameLabel` from `"Your name"` to `"Username"` (capital U).
3. Changed `namePlaceholder` from `"Your name"` to `"Username"` (capital U).
4. Removed `passwordHint: "Format: DDMMYYYY"` so the format hint is no longer supplied.

### index.html

1. Changed the name field label from "Your name" to "Username" (capital U).
2. Changed the name input placeholder from "Your name" to "Username" (capital U).
3. Removed the `<p class="hint" id="password-hint">Format: DDMMYYYY</p>` element entirely.
4. Removed `password-hint` from the password input's `aria-describedby` attribute (since that hint element no longer exists).
5. Added an inline SVG jewelry diamond logo (round brilliant-cut, front-facing, 1.8:1 aspect) centered above the login eyebrow text on page 0.
6. Added 6 scattered minimalistic diamond decoration divs (`diamond-deco-1` through `diamond-deco-6`) inside every page section (page-0 through page-5), positioned absolutely with different placements on each page.

### app.js

1. Added name validation inside the login form submit handler in `initLogin()`. After the empty-name check, the entered name is trimmed and collapsed to single spaces, then compared case-insensitively against the allowed list:
   - `Lavanya`
   - `Lavanya m`
   - `Lavanya mohan`
   - `m Lavanya`
   If the name is not on the list, an error message ("That name isn't on the list. Try again.") is shown and focus returns to the name input.
2. Changed the default fallback name from `"friend"` to `"Lavanya"` in `nameVars()` (app.js line 35). When `state.name` is empty, greetings on later pages now show "Lavanya" instead of "friend".

### styles.css

1. Replaced the page 0 (`body[data-page="0"]`) CSS variables with a dark purple pastel palette:
   - Background: deep dark purple (`#160a24`)
   - Surface/card: dark purple (`#241436`, `#2e1c44`)
   - Accent: pastel lavender (`#c9a0dc`, `#e6ccff`, `#8e5aa8`)
   - Text: light pastel (`#f0e6ff`), muted: `#b8a8d8`
   - Border: pastel purple (`#c9a0dc`)
   - Shadow: dark transparent purple (`rgba(22, 10, 36, 0.5)`)
2. Added `position: relative` to the `.page` base class so absolutely positioned diamond decorations work on every page.
3. Added `.diamond-deco` base class using `clip-path: polygon(26% 8%, 74% 8%, 99% 39%, 50% 86%, 1% 39%)` matching the round brilliant-cut silhouette geometry: flat table top at Y≈8%, widest girdle at Y≈39% (X from 1% to 99%), pointed culet at Y≈86% (X=50%). `pointer-events: none` so decorations don't interfere with clicks.
4. Added 6 scattered minimalistic diamond decorations per page (pages 0-5), each with complementary colors and different positions:
   - Page 0 (purple theme): complementary gold `#FFD166` & soft pink `#E58BAE`, opacity 0.2–0.35, sizes 40–90px
   - Page 1 (dark charcoal): complementary teal `#8ED1C6` & mint `#06D6A0`, opacity 0.2–0.35, sizes 45–100px
   - Page 2 (cute pink): complementary mint `#B5EAD7` & soft periwinkle `#C7CEEA`, opacity 0.2–0.35, sizes 40–85px
   - Page 3 (pink family): complementary coral `#FF9AA2` & teal `#8ED1C6`, opacity 0.2–0.35, sizes 40–95px
   - Page 4 (pink family): complementary gold `#FFD166` & teal `#8ED1C6`, opacity 0.2–0.35, sizes 45–90px
   - Page 5 (pink family): complementary mint `#B5EAD7` & coral `#FF9AA2`, opacity 0.2–0.35, sizes 40–90px
   Each page uses different positions so diamonds are not in the same place on every page.
5. Added SVG jewelry diamond logo styles (`.diamond-logo` at 120px wide, auto height, centered with `margin: 0 auto 24px`; 1px white stroke on each facet polygon for clean negative-space gaps).
6. Made the login card more minimalistic: reduced width to `min(440px, 100%)`, adjusted padding, and lowered the opacity of the inner dotted border (`::before`) from solid to `0.4` for a cleaner look.

### Behavior now

- On the login page the field is labelled "Username" with a capital U (no placeholder hint about format remains).
- Only `Lavanya`, `Lavanya m`, `Lavanya mohan`, or `m Lavanya` are accepted as the name, in any capitalization.
- The password is `01012004` (still accepts `DDMMYYYY`, `DD/MM/YYYY`, `DD-MM-YYYY` since separators are stripped during checking).
- The "Format: DDMMYYYY" hint text has been removed.
- When no name is set, greetings on puzzle/quiz/envelopes pages display "Lavanya" instead of "friend".
- All 6 pages now have 6 scattered minimalistic diamond decorations in complementary colors per page (gold/pink on page 0, teal/mint on page 1, mint/periwinkle on page 2, coral/teal on page 3, gold/teal on page 4, mint/coral on page 5), positioned differently on each page.
- Page 0 also has a centered SVG jewelry diamond logo (round brilliant-cut front-facing silhouette with faceted crown and pavilion) plus a subtle diamond grid background — minimalistic but not plain.

## First quiz question, numbered navigation, and mobile layout

- `content.js`: Added the first-nickname question and its three options. The quiz accepts **A. Partner** as the correct answer and shows a short confirmation.
- `app.js`: Removed the visible page names from the top navigation. The buttons still show step numbers, and screen readers can still announce the page names and whether a step is locked.
- `styles.css`: Made headings and the login logo smaller on phones, kept body and input text at a standard size, and tightened card, answer, and navigation spacing. Buttons still have at least 44 px of height, and page padding accounts for phone screen cutouts.

## Review previous quiz questions

- `index.html` and `styles.css`: Added a **Previous question** button, a review view, and a **Review answers** button on the quiz result screen. The buttons wrap on narrow screens.
- `app.js` and `content.js`: Completed questions can be reviewed with their choices, correct answer, and note. Returning to the active question keeps any typed answer and feedback in place. Reviewing answers does not change saved progress.

## Second quiz question

- `content.js`: Replaced the second placeholder question with “Which restaurant did we first eat at together?” It now uses a text field and accepts both “Suprabatham” and “Hotel Suprabatham” in any capitalization.

## Fifth-page video gift

- `index.html`: Replaced only the fifth surprise's placeholder card with a gift-wrapped video using the existing root-level `Birthday_Video.mp4`. The cover has a Play button; the video has a replay button after it ends.
- `content.js`: Updated only fifth-page heading, description and browser title to describe the final gift.
- `styles.css`: Added page-five-only responsive wrapping, ribbon, bow and reveal animation styles using existing theme colors, with reduced-motion support. The video container uses the video's landscape aspect ratio.
- `app.js`: The fifth-page initializer keeps video paused and covered until a click starts it with sound. Native video controls appear after opening; replay starts from the beginning. Returning to the page resets the gift. Playback errors show a retry message.
- Verified in Chrome against the real 25-second, 2560×1440 video: it is paused and covered on arrival and on a fresh load of saved fifth-page progress; clicking Play starts playback unmuted at full volume with native controls; replay and leaving/re-entering work. Checked landscape proportions and no sideways scrolling at 320px, 390px, 900px and 1280px widths.

## Publishing to GitHub

- Prepared the website for the existing `Birthday_Website` branch of `saicareer3344/BDAY`. That branch previously contained only a short README; the website's detailed README replaces it.
- Included `index.html`, `styles.css`, `app.js`, `content.js`, `README.md`, `tracker.md`, `assets/photos/puzzle.jpg`, and the video used by page five (`Birthday_Video.mp4`).
- Left out the extra root-level `1798610169558.jpg` because no page refers to it. No website functionality was changed for this push.
- Pushed the website, its video, and this tracker to the `Birthday_Website` branch of `saicareer3344/BDAY` after repository write access became available.

## Two movie quiz questions

- `content.js`: Replaced the third quiz placeholder with a multiple-choice question about the first movie watched together on phones. **A. Hi Nanna** is correct, and the answer note includes the memory about starting Ante Sundaraniki before switching movies.
- `content.js`: Replaced the fourth quiz placeholder with a typed-answer question about watching a movie at the exact same time. **Orphan** is accepted regardless of capitalization; after two wrong tries, the hint mentions watching it on Amazon Prime at night.
- The nickname and restaurant questions remain unchanged; the fifth question is still a placeholder.

## Fourth-page ribbon letter

- `index.html`: Replaced the fourth page's placeholder with a scroll-shaped letter tied with a ribbon and bow. A short instruction sits below it; clicking the scroll reveals a Lorem Ipsum letter addressed to Lavanya. The continue button appears only after the letter is opened.
- `styles.css`: Added fourth-page-only scroll, ribbon, bow and unfurl styles using the existing pink theme colors. The layout works on narrow screens and removes animations for reduced-motion users.
- `content.js` and `app.js`: Made the letter text and labels editable in `content.js`, wired click and keyboard activation of the scroll, and kept the existing page-four-to-page-five unlock flow.
- `README.md`: Updated the page overview and explained where to replace the letter placeholder.
- Tested opening the scroll, revealing the letter and continuing to the video page in Chrome, including phone-width layouts without sideways scrolling.

## Vintage diary letter refinement (page four only)

- `index.html`: Rebuilt the fourth-page scroll with layered rolled parchment, a red ribbon, two bow loops, a knot and ribbon tails. The opened diary now shows the date **1/1/27**, the editable letter, and a **Roll up letter** button.
- `styles.css`: Added aged paper shading and fibers, stained and uneven diary-page edges, faint writing lines, a curled corner, readable handwritten-style text, a floating scroll and ribbon hover movement. The ribbon unties and falls, then the scroll unfurls; rolling it back reverses the sequence. These styles are limited to page four.
- `content.js`: Set the instruction to “Click the ribbon to unwrap the letter” and added editable wording for the roll-up button. The Lorem Ipsum letter remains in `pageFourLetterText` so it can be replaced later.
- `app.js`: Added a guarded opening/closing sequence so repeat clicks cannot interrupt it. The diary expands to fit longer text, responds to window resizing, restores focus appropriately and skips the animation when reduced motion is preferred. Leaving page four resets and closes the diary, so it always starts wrapped on the next visit. The existing button to continue to page five remains available after opening.
- Verified the initial closed state, timed opening, date, repeat-click guard, roll-up, long-letter sizing and mobile/tablet/desktop widths in Chrome; also verified immediate open/close with reduced motion and that leaving during or after the animation resets the scroll.

## Physical scroll unrolling (page four)

- Replaced page four's whole-letter scaling/fading with a moving paper roll. After the red ribbon unties, a shaded cylindrical roll travels down the letter as the flat diary page and its handwriting are exposed behind it. The cylinder shrinks and its paper seam rotates; the curled edge settles at the end. Closing reverses the roll and re-ties the ribbon.
- Added a lightweight canvas drawing of the cylinder, layered spiral paper ends, shading, grain, shadows and curved-surface ink. The diary text itself remains readable HTML, not a stretched image. If canvas is unavailable, the existing CSS paper cylinder acts as a fallback.
- Updated the instruction to **“Click the ribbon to unravel the letter”** and the closing label to **“Roll up the letter”** in `content.js` and page-four markup. The date **1/1/27** and editable Lorem Ipsum letter remain in place.
- Tested and visually inspected screenshots of the closed, partially unrolled and fully open scroll in Chrome. Verified the moving edge and decreasing cylinder diameter, reverse motion, long-letter layout at mobile/tablet/desktop widths, reduced-motion behavior and the CSS fallback.

## Personal birthday letter

- `content.js`: Replaced the fourth-page Lorem Ipsum placeholder with the birthday letter provided by the user, preserving its wording, punctuation, emoji, casing, and paragraph breaks in the single editable `pageFourLetterText` value.
- `index.html`, `app.js`, and fourth-page styling: Removed the old “Dear Lavanya” salutation. The diary entry now starts with **“Happy Birthday, Lavanya !”** in bold; the remaining letter text keeps its normal weight. The existing diary date and scroll interaction are unchanged.
- Verified in Chrome that the displayed heading and body recombine to exactly the `pageFourLetterText` value, the birthday line is bold while the body is normal-weight, and the long letter fits at 320px without sideways scrolling.

## Publishing the diary update

- Pushed the latest quiz questions, fourth-page vintage diary animation, personal birthday letter, documentation, and change tracker to the `Birthday_Website` branch of `saicareer3344/BDAY`.

## Mobile letter readability

- Replaced the device-dependent handwriting fonts on the fourth-page diary with the site's existing Nunito font, so the date and letter render consistently on mobile and desktop. Kept the birthday heading bold and the letter body normal-weight, with comfortable text size, spacing, and slightly wider paper margins on phones.
- Corrected only “tie” to “time” in the letter's “When I look back…” paragraph; all other wording remains unchanged.
- Checked the open letter at 320px, 390px, and 768px in Chrome: the text matches `pageFourLetterText`, stays above 16px, fits without horizontal scrolling, and keeps only the birthday heading bold.

## Envelope moved into the diary surprise

- Removed the separate envelope-of-memories screen from the site and its step navigation. Finishing the quiz now goes directly to the diary surprise; the final video gift still follows it. Existing visits saved on the removed screen resume at the diary instead of a blank page. Historical memory data in `content.js` was left untouched.
- The diary surprise starts with a single clickable envelope. Opening it reveals the familiar red-ribbon scroll; tapping the scroll still unties and unrolls the original letter. Rolling it back leaves the scroll available, while leaving and returning to the surprise resets the envelope.
- Added a layered parchment envelope with a flap, wax-style seal, and a visible cylindrical rolled insert. The opening sequence reveals the roll, supports keyboard activation and reduced motion, and keeps the original diary and final gift interactions.
- Checked the envelope on a phone-sized screen and visually inspected its extraction mid-animation. Tested the quiz-to-diary route, opening and rolling up, revisiting, mobile layout and reduced-motion behavior in Chrome.

## Fourth quiz question hint

- Set the fourth question's existing Amazon Prime hint to appear immediately after the first wrong answer. Other questions still wait for two wrong tries; the hint wording and answers are unchanged.
- Verified in Chrome that the fourth question displays its hint after one incorrect typed answer, while the first question does not show its hint after one incorrect choice.

## Updated final-gift video

- Changed the final-gift video source in `index.html` to the new `assets/photos/Birthday_Video.mp4` file. The gift-wrap, Play, Replay, and navigation controls remain as they were.
- Confirmed in Chrome that the new path loads video metadata successfully (25 seconds, 2560×1440) without a media error.

## Locked navigation, puzzle and replay

- Removed the fixed Dev preview bar, its settings, URL override and page-skipping logic. The top page buttons still allow earlier pages, but a forward button only works for the immediate next page after the current puzzle, quiz or diary letter is finished. Shuffling an unfinished puzzle does not unlock the quiz, and rolling up the letter locks forward movement again while on the diary page.
- Added question buttons at the top of the quiz: answered questions open in read-only review, the current question remains accessible, and future questions stay locked. After the quiz is finished, the Results button returns from review to the completed quiz.
- Removed the puzzle's Peek button, temporary picture overlay, timer, styles and editable Peek settings. Shuffle and the solved-picture display still work.
- Added **Play again from the beginning** below the final gift, shown when the video ends. It clears saved progress and returns to login; **Replay video** still replays only the video. The new button hides again while the video is replaying or after leaving the final page.
- Updated `README.md` for the navigation, quiz review, puzzle and replay changes. Verified in Chrome on a phone-sized viewport that a normal visit cannot jump ahead (even with `?dev=1`), answered questions can be reviewed and resumed, the diary unlocks the video only after opening, and Play again returns to a fresh login after the video ends.
- Also verified the top page buttons can go back to a completed puzzle and then forward to the quiz without skipping the still-locked diary. Visually checked the quiz's top question buttons at 320px phone width; there is no horizontal overflow.
