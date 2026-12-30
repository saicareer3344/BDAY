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
