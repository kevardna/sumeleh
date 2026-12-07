<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Sumeleh Project Rules (Ringkas & Efisien)
- **Kode hemat & bersih**: Jangan menduplikasi komponen/logika; gunakan helper bersama dan hindari boilerplate berlebihan.
- **Tipografi & Gaya**: Gunakan `Plus Jakarta Sans` agar tampil natural (bukan tampilan template AI).
- **Tanpa ikon AI**: Dilarang memakai ikon `Sparkles`, `Bot`, `Wand`, atau ikon bernuansa AI lainnya di seluruh aplikasi.
- **Navbar bergaya iOS**: Gunakan efek kaca buram (*frosted glass* `backdrop-blur-xl bg-[var(--bg-surface)]/75`) pada header dan tab bar bawah seluler.
- **Mode Aplikasi**: Fitur pengguna hanya terdiri dari **Mode Sinau** dan **Mode Makarya**.
- **Supabase**: Semua alur autentikasi (daftar, masuk, onboarding) dan penyimpanan data terhubung ke Supabase (`@supabase/ssr` & `@supabase/supabase-js`).

