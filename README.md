# Thai Phrases — Flashcards

A practical Thai phrase reference and flashcard drill for frequent visitors to Thailand. Browse curated phrases by category, drill them as flashcards, track what you've learned, and use it all **fully offline** — installable to your phone's home screen.

Built with vanilla HTML, CSS, and JavaScript. No frameworks, no build step, no dependencies.

## Features

- **8 categories** — Greetings, Food & Drinks, Shopping, Transport, Social, Practical, Numbers, and Emergency.
- **Flashcard drill** — Tap any phrase to open a full-screen flashcard with a 3D flip between English and Thai.
- **Audio pronunciation** — A "Hear it" button speaks the Thai using the Web Speech API (where a Thai voice is available).
- **Search** — Filter across English, Thai, and pronunciation. Diacritic-insensitive, so `khawp` matches `khàwp-khun`.
- **Favorites** — Star phrases to build a personal "Saved" list for trip prep.
- **Progress tracking** — Rate cards as *Still learning* or *Got it*; a progress bar and status dots show how far you've come.
- **Study & Shuffle** — Study the current view in order, or shuffle with weak cards prioritized first.
- **Swipe gestures** — Swipe left/right on mobile to move between cards.
- **Phrase of the day** — A rotating daily phrase on the home screen.
- **Tone guide** — A built-in legend explaining Thai tone marks and the polite `krap` / `ka` particles.
- **Dark mode** — Follows your system theme, with a manual System → Light → Dark toggle.
- **Offline / installable (PWA)** — A service worker caches the whole app so it works without a connection. Add it to your home screen and launch it like a native app.

## Mobile-first

The app is designed primarily for phones: large tap targets, safe-area support for notched displays, swipe navigation, and 16px inputs to avoid iOS zoom-on-focus. It works great on desktop too.

## Getting started

Because the app registers a service worker, it must be served over HTTP (not opened as a `file://` URL). Any static server works:

```sh
# Python 3
python3 -m http.server 8000

# or Node
npx serve .
```

Then open <http://localhost:8000>.

> **Note:** `python -m http.server` sends no cache headers, so after editing files you may need a hard refresh during development. The service worker handles cache-busting correctly in production.

## Keyboard shortcuts

| Key            | Action                          |
| -------------- | ------------------------------- |
| `Space` / `Enter` | Flip the card                |
| `←` / `→`      | Previous / next card            |
| `P`            | Play Thai pronunciation         |
| `1` / `2`      | Rate *Still learning* / *Got it* |
| `Esc`          | Close the flashcard             |

## Project structure

```
index.html      Markup, meta tags, PWA wiring, service-worker registration
styles.css      Design tokens, light/dark themes, all component styles
script.js       App logic (rendering, flashcards, search, favorites, progress, theme)
phrases.js      Phrase dataset, exposed as a frozen window.ThaiPhrases API
manifest.json   PWA manifest
sw.js           Service worker (offline app-shell caching)
icon*.svg/png   App icons (standard + maskable)
```

## Adding or editing phrases

All content lives in [`phrases.js`](phrases.js). Each category has a `name`, an `icon` (emoji), and a list of `items`:

```js
{
  thai: "ขอบคุณ",
  english: "Thank you",
  pron: "khàwp-khun krap/ka",
  badge: "essential",   // optional: "essential" | "useful" | "emergency"
  tip: "Say it warmly."  // optional
}
```

The dataset is frozen at runtime to keep it read-only. After changing phrases, bump the `CACHE` version in [`sw.js`](sw.js) so returning visitors get the update.

## Data & privacy

Favorites, learning progress, and theme preference are stored locally in your browser via `localStorage`. Nothing is sent anywhere — there is no backend and no tracking.

## Browser support

Works in all modern browsers. Audio pronunciation depends on a Thai voice being available on the device, and gracefully hides when speech synthesis is unsupported.

## License

MIT
