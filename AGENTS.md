# AGENTS.md — EMYU BERFOTO

Aplikasi web MVP Photo Booth bertema Manchester United (**100% client-side**, pure foto diam tanpa Live Photo). Dibangun dengan React 19, Vite 8, TypeScript, Tailwind CSS v4, dan `pnpm`.

## Essential Commands

- `pnpm dev` — Jalankan dev server Vite lokal.
- `pnpm run fmt` — Format seluruh file dengan `oxfmt` (tab 2, `singleQuote`, 1 atribut/baris, sort class Tailwind v4).
- `pnpm run fmt:check` — Verifikasi format sebelum menyelesaikan tugas.
- `pnpm run lint` — Jalankan `oxlint` (pastikan 0 error dan 0 warning).
- `pnpm run build` — Jalankan `tsc -b && vite build`.

## Architecture & Working Agreements

- **Development Workflow (Wajib Bertahap per Task):** Ikuti alur **Diskusi → Buat Spec `.md` (`brainstorming`) → Buat Plan `.md` (`writing-plans`) → Implementasi & Verifikasi per Task**. Hindari eksekusi borongan seluruh fitur sekaligus tanpa plan per task.
- **Zero-Router Single-Page Flow:** Kelola seluruh 5 layar (`start`, `camera`, `select-frame`, `capture`, `result`) lewat 1 state `activeTab` di `src/app.tsx`.
- **Modular Structure:** Pisahkan implementasi fitur secara rapi di `src/` (`components/`, `hooks/`, `constants/`, `utils/`, `types/`) — jangan menumpuk seluruh logika dan komponen di `src/app.tsx`. Gunakan penamaan file `kebab-case`.
- **TypeScript & Linter:** Patuhi aturan `tsconfig.app.json` (`verbatimModuleSyntax` → pakai `import type`, `erasableSyntaxOnly` → tanpa `enum`, pakai union/`as const`) dan `react/only-export-components` di `.oxlintrc.json`.
- **Aset Statis Final:** Frame PNG transparan (`public/frames/frame-1.png`, `public/frames/frame-2.png`) dan efek suara (`public/sounds/beep.wav`, `public/sounds/shutter.wav`) sudah final; jangan menimpa atau menghapus aset tersebut tanpa instruksi eksplisit.
- **Library Pilihan:** Utamakan `react-webcam`, `lucide-react`, dan `use-sound`. Komposisi dan ekspor akhir `.jpg` pada resolusi native frame (`1200 × 1800 px`) menggunakan HTML5 Canvas 2D API native (ditambah Web Share API pada iOS).

## Context Pointers (Read When Needed)

- **Project Brief & Scope:** Baca [docs/brief.md](./docs/brief.md) untuk memahami tujuan MVP, batasan ruang lingkup (_in-scope/non-goals_), dan daftar fitur utama.
- **Design System (RawBlock):** Baca [.design/DESIGN.md](./.design/DESIGN.md) dan primitif CSS di [src/index.css](./src/index.css) sebelum membuat atau mengubah tampilan UI (0px radius, tanpa shadow, border tebal 3px/5px, inversi warna saat interaksi).
- **Layout & Alur 5 Layar:** Baca [docs/design/layout-spec.md](./docs/design/layout-spec.md) saat membangun tata letak Desktop, Mobile reflow, kontrol interaksi, dan koordinat slot frame.
- **Konsep Awal:** [docs/web_photobooth_mvp_blueprint.md](./docs/web_photobooth_mvp_blueprint.md) hanya sebagai referensi awal (mode _Live Photo_ tidak dipakai pada MVP ini).
