# Design system — Excellence Movement

## Palette
Fixed by the brief. Implemented as CSS custom properties in `app/globals.css`
with a light and dark set, so every component reads `--primary`, `--accent`,
etc. instead of hardcoded hex.

- Primary `#4F46E5`, Secondary `#6366F1`, Accent `#7C3AED`
- Light surfaces: background `#F8FAFC`, cards `#FFFFFF`, border `#E5E7EB`
- Text: primary `#111827`, secondary `#6B7280`
- Status: success `#22C55E`, warning `#F59E0B`, danger `#EF4444`
- Dark mode: surfaces shift to a near-black indigo (`#0B0C14` / `#12131E`)
  rather than pure black, and the primary/accent hues lighten slightly so
  they stay legible without turning neon.

## Type
- **Manrope** (display) — headings, hero lines, stat callouts. Geometric,
  slightly more characterful than the UI font, without tipping into
  "marketing site" territory.
- **Inter** (sans/body) — everything else. Chosen because it's built for
  small dashboard UI sizes, matches the Notion/Linear/Discord quality bar
  the brief names, and pairs cleanly with Manrope without visual conflict.
- **JetBrains Mono** (mono) — timers, scores, timestamps, leaderboard
  points, IDs. Anywhere a number needs to hold its width (a CBT countdown
  that doesn't jitter as digits change).

## Layout language
- Spacious, card-based, generous corner radius (`--radius: 14px`), soft
  shadows — no skeuomorphism, no heavy borders doing the work shadows
  should do.
- Glass is reserved for floating chrome (top nav on scroll, command
  palette, modals) via `.em-glass`, never full sections — the brief asks
  for "subtle."

## Signature element: the ascending path
The EXM mark pairs an eagle with a wave/path sweep, and the hero copy talks
about a *path* to greatness. That becomes the one recurring visual device:
a thin gradient stroke (`--em-path-gradient`, indigo → violet) used as:
- the primary CTA fill,
- the active-state underline in navigation,
- a literal animated path/line graphic behind the landing hero (Step 3),
- the connective line in the "Meet the Tutors" and roadmap-style sections.

It appears in exactly one register per screen — never stacked with the
glass effect or with itself — so it stays a signature instead of a tic.

## Motion
Framer Motion is reserved for: page-load hero reveal, scroll-triggered
section entrances (`animate-fade-up` keyframe already in the theme),
hover micro-interactions on cards/buttons, and realtime chat/notification
transitions. No decorative motion beyond that — the brief explicitly asks
the interface to "remain fast."

## Accessibility baseline
- Visible focus ring on every interactive element (`:focus-visible` in
  `globals.css`), not just default browser outline removal.
- `prefers-reduced-motion` disables animation duration globally.
- Color pairs (text on primary/accent/success/warning/danger) chosen for
  AA contrast in both themes.

## Logo
`components/shared/logo.tsx` renders `/public/branding/logo.png` (the EXM
eagle mark + wordmark) and falls back to a text lockup using the same
gradient if the file isn't present yet, so the app shell never breaks.

**Action needed:** the uploaded logo image didn't attach to this build
environment as a file, so `/public/branding/logo.png` is a placeholder
slot right now. Drop the PNG in at that exact path (plus square crops at
192×192, 512×512, and maskable variants in `/public/icons/`) and the
fallback disappears automatically — no code changes needed.
