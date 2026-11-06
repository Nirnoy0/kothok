# Kothok (কথক) audiobooks

Subscription audiobook site. English and Bangla books, free chapter 1, paid plans by number of days, QR payments confirmed by hand.

- **Live site:** https://kothok.pages.dev
- **Admin:** log in as the Super Admin, then open Admin.

## Layout
| Folder | What it is |
|---|---|
| `site/` | The website. Plain HTML and JavaScript, no build. Cloudflare Pages publishes this folder |
| `supabase/migrations/` | Database setup and changes, in order. Run new files in the Supabase SQL Editor |
| `tools/` | `prep_book.py` and `pack_audio.py` for making audiobooks with ElevenLabs |
| `.github/workflows/` | Checks that run on every push |

## How changes go live
1. Edit files in `site/` and push to `main`.
2. Cloudflare Pages sees the push and publishes `site/`. Nothing to upload.
3. Database changes: add a new file in `supabase/migrations/` and run it in Supabase.

## Stack
- Cloudflare Pages: hosting (build output directory `site`, no build command). Supabase: login, database, private audio. Brevo: confirmation emails (SMTP).
- Roles: listener, admin, super_admin. Rules are enforced by the database (RLS), not by the page.

## Rules for this repo
- Never commit audio files, `service_role` keys, passwords or `.env` files.
- `site/config.js` holds only the public anon key. That is safe.
- The `supabase/migrations/` files are for a fresh setup and for history. The live project was set up from them by hand, so do not re-run old ones.

## Known limits
- Supabase free plan: 50 MB per file, 1 GB storage, project pauses after a week of no use.
- Payments are confirmed by hand. There is no payment gateway yet.
- Privacy notice needs legal review before launch (PDPA 2026).
