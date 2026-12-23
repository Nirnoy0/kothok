# Kothok (কথক) — AI handoff / context memory

**Version: v9 — 2026-12-23**
(A new version of this file is created, with an incremented version number and the date, every time the site is pushed, updated, or customized. If you are an AI continuing this project, check whether a newer-numbered version exists before relying on this one.)

### Changes since v8 (no database changes)
- Tapping a book (card or home cover wall) opens the full-page player and starts the audio; cards have no play button. Books with no audio show a message. Guests and non-members are asked to sign up or subscribe.
- Library has no language chips (search only).
- Player has slower (−) and faster (+) buttons, 0.5× to 2×; tapping the number returns to 1×.

### Changes since v7
- Home hero shows one highlight only: the number of audiobooks (no language or free-trial stats).
- English and Bangla hero blocks take the same height, and the cover wall fits on the first screen (checked from 360x640 up to 1920x960).

### Changes since v6 (branch `ui-review-fixes`, merged to `main`; no database changes)
- Covers are artwork only (colour + first letter, or the uploaded image). Title (2 lines) and writer (1 line) are clamped under the cover.
- Book grid uses `auto-fit` with cards capped at 340px. Library has All / English / বাংলা chips again. Book page right column is capped at 640px. "See all" has a 44px hit area.
- One font (Hind Siliguri) and one type scale for Bangla and English; same box sizes in light and dark.
- Home hero is centred, with a moving cover wall (pause button, off for reduced motion) and a stats row, after the layout of uxkin.com.

### Changes since v5 (commits `93fd0bd`, `cebcad3`; no database schema changes)
- Header: language, log in and theme are three matching round icon buttons; nav is smaller; logo always goes home. Hero has only Browse the library and Sign up free. Home shows all visible books. Book cards show cover, title, writer and a play button only. Footer keeps only "Privacy Notice". Library has only a search box and one grid (no English/Bangla shelves). Plans page shows a subscription card (plan, Subscribed/Expired, days left) when logged in with a plan.
- **One audiobook per book.** Admin > MGT > Catalog is one list ordered by `books.sort` (up/down arrows set the order on Home and Library). Add New Book asks only for title, writer, year and cover. Book page in admin has title, writer, year, cover (green tick if set), one Audiobook upload (green tick if set), and Visibility. Language is guessed from the title script (Bangla letters means `bn`).
- Audio is `books.full_audio_path`, members only (free trial or paid plan). Uploading an audiobook to a book that still has old chapters deletes those chapters (and their audio files). Old chapter-only books (Frankenstein, Jekyll, Black Beauty) keep playing their chapters until an audiobook is uploaded. Deleting a book removes its audio, chapters and cover file from storage.
- Free-tier storage limit is 50 MB per file, so very long books may need a lower bitrate.

### Changes since v4
Pushed to `origin main` (no database changes):
- `4a5d921`, `0920366`, `5be7421`: **light, warm redesign.** Cream `--bg:#FFFAF2`, mint hero, pastel "how it works" steps, orange play buttons, smaller book cards (`minmax(150px,1fr)`), page width 1280px with soft pastel side glows. Header is a 3-column grid: brand, centred nav (Library, Plans, Admin), account area on the right. A profile icon opens a small menu with handle, email, "Your account" and Log out (`data-act="pmenu"`). Commit `8588ff9` (wide-screen layout, from another actor) was merged; its `<details class="acctmenu">` markup was dropped in favour of the profile menu.
- `6e3f1a4`, `0c2e626` (made with Antigravity): **light/dark theme.** `S.theme` stored in `localStorage` key `kothok.theme`; `applyTheme()` sets `html[data-theme]` and the `theme-color` meta; an inline `<head>` script applies the stored theme before first paint; sun/moon button `.themetog` (`data-act="themetog"`) sits in the account area. Dark tokens are `:root[data-theme="dark"]{...}` in `site/index.html`. **Default is always light**, even if the phone or PC is in dark mode; the old `prefers-color-scheme` block is disabled with `@media not all`.
- `3dc4c98`: polish. Footer logo text is now dark on the light footer (light on dark theme), and the mobile tab bar's active tab no longer becomes a solid green block in dark theme.
- Research behind the redesign (third-party evidence, thin): `/home/claude/reports/Audiobook site visual design patterns.md` (sandbox only, not in the repo).
- Checked with mock data in Chromium only (default light, toggle, persistence after reload, no JS errors, 320 to 1366px, no horizontal overflow). **Not checked on a real iPhone or Android.**

### Publish notes
- Cloudflare Pages deploys `site/` automatically on every push to `main`; GitHub Actions `check` (node --check plus secret grep) must pass.
- Another actor (Antigravity, author "Muhayminul Nirnoy") also commits to `main`: always `git fetch` and `git pull --no-rebase` before pushing.
- Commit messages end with `Co-Authored-By: Claude ...` and the `Claude-Session` line.
- Theme tokens: light `--bg:#FFFAF2; --surface2:#F3EDE2; --line:#EADFCB; --hero:#D6F0E3`. Dark theme is a dark teal. Ember/orange is the play-button colour in both.
- Earlier versions: v4 (phone layout pass, `f82cf6c`, `16e7d1b`), v3 (hardening migration `1c639fd`).

Paste this whole file into a new AI chat so it can pick up the project without re-discovering everything.

## What this is
Kothok is a subscription audiobook website (English + Bangla books) built by Nirnoy, a solo non-developer founder (Senior Officer, Compliance, PalmPay Fintech, Dhaka — writes in Banglish, prefers short step-by-step help and free tools). Static vanilla-JS frontend, Supabase backend, Cloudflare Pages hosting. PDPA-2026 (Bangladesh) aware.

## Live infrastructure
- **Site:** https://kothok.pages.dev — Cloudflare Pages, auto-deploys the `site/` folder from GitHub on push to `main`.
- **Repo:** GitHub, private, `Nirnoy0/kothok`, branch `main`.
- **Backend:** Supabase project `kothok`, ref `rskolxxwnmyzbqkgsdop`, region ap-northeast-1. Auth (email/password, confirmation via Brevo SMTP), Postgres with RLS, Storage (`audio` bucket private/signed-URL, `covers` bucket public).
- Free-tier limits that matter: Supabase project auto-pauses after ~1 week of inactivity (there's a GitHub Actions keepalive workflow for this); 50 MB max per storage file; 1 GB total storage.

## Product model
- Roles: `listener` (normal user), `admin`, `super_admin`.
- Every book: Chapter 1 is always free to play, regardless of membership.
- Subscriptions are day-limited plans, no auto-renew, paid by scanning a QR code and submitting a transaction ID by hand — an admin manually confirms payment (`decide_payment` RPC) rather than any payment gateway.
- `erase_me` RPC = user-initiated data deletion (PDPA compliance), `data_requests` table tracks these.
- A `hidden` boolean on `public.books` lets admins unpublish a book from the public library without deleting it. This is enforced **at the RLS level**, not just in the frontend: policy `p_books` is `SELECT` with `qual: (NOT hidden) OR is_admin()` — so non-admins never receive hidden rows from Supabase at all. The frontend (`site/app.js`) also has a redundant client-side filter (`pubBooks()` helper) as defense-in-depth, added 2026-12-17.

## Database schema — `public.books` (key columns)
`id`(text, slug, PK-like), `title`, `author`, `lang` ('en'|'bn'), `cover_url`, `hidden`(bool), `sort`(int), `en_title`, `blurb`, `color1`/`color2` (card gradient), `glyph` (2-char initials shown on cover), `pub_year`, `full_audio_path`, `narrator`(text, added 2026-12-12), `duration_min`(int, added 2026-12-12, total runtime in minutes).

Related tables: `chapters` (book_id, idx, title, free bool, audio path, has_audio), `chapter_text` (book_id, idx, body — for read-along), `plans` (id, name, days, price, sort), `subscriptions` (user_id, expires_at), `payments` (user_id, status, transaction id etc.), `profiles` (id, handle, role, consent_version, consent_at, marketing), `data_requests`, `settings` (key/value — e.g. `qr_path`, `pay_note`), `audit_log`.

SECURITY DEFINER RPCs (intentional, flagged by Supabase advisors as expected-not-a-bug): `decide_payment`, `erase_me`, `guard_profile`, `has_access`, `is_admin`, `is_super`, `my_role`, `on_signup`, `start_trial`, `submit_payment`.

Known pre-existing advisor warning, not yet acted on: "Leaked Password Protection Disabled" — one-click toggle in Supabase Auth settings.

## Design system (site/index.html `:root` tokens)
Light (default, warm cream): `--bg:#FFFAF2; --surface2:#F3EDE2; --line:#EADFCB; --hero:#D6F0E3; --ink:#10201E; --accent:#0A7A5A; --ember:#D24A1A`. Dark (opt-in via the sun/moon toggle): bg about `#0C1514`, accent `#3FC79B`, ember `#FF7A4A`.
Fonts: **Bricolage Grotesque** (UI/display), **Hind Siliguri** (Bangla body text), **Lora** (serif, used only for hero `h1` and page-band `h1` — a deliberate "headline accent" distinct from the sans UI font).

## i18n (English/Bangla toggle)
Implemented as a pass-through dictionary, not a routing split:
- `BN` = object mapping English source strings → Bangla translations.
- `L(k)` = `S.lang==="bn" && BN[k] ? BN[k] : k` — call this around every user-facing string in `app.js`. If a string isn't in `BN`, it silently falls back to English, so partial translation never breaks anything.
- `bn()` = boolean helper; `nChapters(n)`, `nTitles(n)`, `fmtDur(m)` = plural/format helpers.
- Language stored in `S.lang`, persisted in `localStorage` via the string-based `LS` helper under key `kothok.lang` (separate from `JL`, the JSON-based helper used for player position/state).
- Toggle button: `data-act="langtog"` in the nav.
- `document.documentElement.lang` and per-route `document.title` are kept in sync with the active language.

## Code layout
- `site/app.js` — the entire app logic: state (`S`), Supabase client (`sb`), hash router (`route()`), all `view*()` functions (render HTML strings), modals, player (mini bar + full "Now Playing" sheet: speed, skip, sleep timer, chapters list, read-along, resume, Media Session API for lock-screen controls), admin panel (book/chapter/plan CRUD, payment approval, user management, audit log, data-request handling).
- `site/index.html` — shell + all CSS (no separate stylesheet, no build step, no framework).
- `site/config.js` — runtime config incl. `CONTACT_EMAIL` (currently blank — user hasn't set a real address yet).
- `supabase/migrations/*.sql` — applied directly to the live project via the Supabase MCP connector's `apply_migration`, not via local Supabase CLI (there is no local Postgres in this workflow).
- `.github/workflows/check.yml` — CI: `node --check` on all JS + a grep to make sure no secret keys got committed into `site/`.
- `.github/workflows/keepalive.yml` — pings Supabase periodically so the free-tier project doesn't pause.

## Testing approach (no CI for this, manual/ad-hoc)
A Playwright harness lives in `/tmp/sbtest/` in the sandbox (ephemeral — doesn't persist in the repo). It mocks the Supabase REST API and storage/signed-URL responses in the browser context, then screenshots and checks the console for errors across routes, viewport widths (360/390/412/768/1280), light/dark mode, and both languages. There is no real local dev server config beyond opening `site/index.html` with mocked network — the real backend is only touched directly via the Supabase MCP connector (SQL/RLS inspection), not by hitting the live site, because the sandbox's outbound network allowlist blocks both `archive.org` and `kothok.pages.dev` (free-plan sandbox limitation — only package registries + GitHub are allowed).

## State as of 2026-12-21 (content unchanged since 12-17)
- Live `public.books`: 2 real, visible, working titles — **Frankenstein** (29 chapters, individual audio files per chapter, 479 min) and **The Strange Case of Dr. Jekyll and Mr. Hyde** (4 chapters, combined-chapter audio files per original LibriVox split, 188 min). Both added manually by the user through the admin panel from LibriVox recordings.
- 8 other `books` rows exist but are all marked `hidden:true` by the user already: `alice` (Alice in Wonderland), `sherlock` (A Scandal in Bohemia), `pride` (Pride and Prejudice), `blackbeauty` (Black Beauty), `kabuliwala`/`postmaster`/`devdas` (Bangla seed titles), and `my-way` (a personal test track). None of these have real audio for most/all chapters except `blackbeauty`, which has one chapter whose audio file is byte-identical in size to `my-way`'s file — almost certainly leftover test data, not real content. Low priority, already hidden, not customer-facing.
- **Fixed this session:** `chapters` row for Jekyll chapter 1 ("Chapter 1 to 3") was wrongly `free:false`, violating the site's "chapter 1 is always free" policy — corrected directly in the live DB (`UPDATE ... SET free=true WHERE book_id='the-strange-case-of-dr-jekyll-and-mr-hyd' AND idx=0`).
- `pubBooks()` helper in `site/app.js` (filters hidden books client-side in `viewHome()`/`viewLibrary()`/`viewBook()`, redundant with RLS, pure defense-in-depth) — committed as `0debe02` and pushed to `origin main`. Live.
- Large prior commit `49c8c3e` ("UI review pass: bilingual site, 404, touch targets, trial copy, book page rework") is already committed and pushed — it shipped the full EN/BN bilingual UI, Lora serif headline accent, 44px touch targets, auth-callback hash handling, toast repositioning, password show/hide, 2-column mobile grid, plans-page per-month pricing + FAQ, error/retry states, quick-play on cards, continue-listening card, skip-to-content link, per-route titles, meta/OG tags, and the `narrator`/`duration_min` book fields (with a matching migration already applied live).

## Researched but not yet acted on
- **More English books to add** (free, public-domain, solo-reader LibriVox recordings, just need the audio downloaded/split and uploaded through the admin panel): **The Adventures of Tom Sawyer** (archive.org id `tom_sawyer_librivox`, reader John Greenman, 17 audio files covering chapters 1–35) and **Treasure Island** (archive.org id `treasure_island_ap_librivox`, reader Adrian Praetzellis, 34 chapters across 17 files). Also: the 4 already-seeded-but-hidden titles (Alice in Wonderland, Sherlock Holmes "A Scandal in Bohemia", Pride and Prejudice, Black Beauty) just need real audio recorded/uploaded to go live — the book rows and chapter structure may already partly exist, check before re-creating.
- **No free Bangla-language narrated audiobook catalog exists** comparable to LibriVox's English one — checked LibriVox's own Bengali-language forum thread (shows zero completed Bangla recordings, one in-progress project using an English translation of a Bengali novel, not the Bengali original) and general web search (only commercial platforms like Audible/Storytel turned up). Bangla-script **text** (not audio) for the already-seeded Bangla titles (Kabuliwala, Postmaster, Devdas) is available for free from sources like Project Gutenberg (English translations) and `advocatetanmoy.com` (Bangla script) — usable as a narration script. Realistic paths for Bangla audio: (a) the site's existing AI-voice/TTS playback mode (already implemented in the player, mode `"tts"`), or (b) recording a human reader using that free text.
- The sandbox cannot download audio from `archive.org` directly (network allowlist blocks it on the free plan) — if the user wants LibriVox files split into per-chapter MP3s for upload, they need to download the zip/files themselves and attach them to the chat; a sandbox session can then split/process the attached audio.

## Outstanding / unresolved items (mentioned to the user previously, not yet done)
- Terms page still publicly shows "Draft. Have your lawyer review it" and "Add your refund rules here before launch." — the founder needs to supply refund rules.
- Lawyer review of Terms/Privacy pages; refund-rules text not legally reviewed.
- `CONTACT_EMAIL` in `site/config.js` is still blank — user needs to set a real support address.
- Domain purchase (currently only on the free `kothok.pages.dev` subdomain).
- Supabase DB password rotation, enabling 2FA on the Supabase account.
- Old Netlify site (predecessor to Cloudflare Pages) was never deleted.
- Supabase Auth "Leaked Password Protection" toggle not yet enabled.

## Working conventions this project has used so far
- No build step, no framework, no TypeScript — plain `<script>` tags, ES2020+ vanilla JS, template-literal HTML strings rendered into a single `#view` root by a hash router.
- Schema/DDL changes go live immediately via the Supabase MCP connector's `apply_migration` (there's no staging DB).
- The user does not write code themselves; all admin content management (adding books/chapters/audio, approving payments, hiding books) happens through the site's own `/#admin` panel, which already exists and is fairly complete.
- The user communicates in Banglish (Bangla meaning, Latin script) and prefers short, direct, step-by-step answers; appreciates things being done proactively rather than asked about repeatedly.
