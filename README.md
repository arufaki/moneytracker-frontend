# Money Tracker AI — Frontend

Aplikasi web untuk mencatat transaksi, memantau saldo, dan memahami pengeluaran — dengan asisten chat AI berbahasa Indonesia.

Backend: [moneytracker-backend](https://github.com/arufaki/moneytracker-backend) (Go + Gin + Gemini).

## Stack

- React 19 + TypeScript + Vite 8
- Tailwind CSS 4 (tema di `src/index.css`: primary `#8a6be0`, secondary `#43b581`, tertiary `#f47fa8`)
- React Router 7, Chart.js + react-chartjs-2, lucide-react (satu-satunya paket ikon)
- React Compiler (via babel-plugin-react-compiler)

## Cara Menjalankan

```bash
bun install
bun run dev        # mode pengembangan
bun run build      # build produksi (tsc + vite build)
bun run lint       # eslint
```

Butuh Node 20+ atau Bun 1.x.

## Halaman

| Route         | Isi                                                        |
| ------------- | ---------------------------------------------------------- |
| `/login`      | Masuk (email + password, Google segera hadir)              |
| `/register`   | Daftar akun baru                                           |
| `/`           | Dashboard: ringkasan, chart pengeluaran, status budget     |
| `/wallets`    | Daftar wallet + tambah/edit/hapus                          |
| `/categories` | Daftar kategori + tambah/edit/hapus                        |
| `/settings`   | Profil, preferensi notifikasi, keamanan, tentang aplikasi  |

Chat AI mengambang di semua halaman dalam layout utama.

## Struktur

```
src/
  components/
    Layouts/      MainLayout (sidebar + bottom nav mobile + chat)
    Molecules/    NavItem, WalletCard, CategoryCard, ChatMessage,
                  ChatBubbleButton, FilterMenu
    Organisms/    Sidebar, MobileNav, LoginForm, LoginHero, RegisterForm,
                  SummaryCards, CategoryChart, BudgetStatus, WalletOverview,
                  WalletsHeader/List/Summary, CategoriesHeader/List/Summary,
                  ChatSidebar, WalletFormDialog, CategoryFormDialog
  constants/      navigation.ts, categoryConfig.ts
  data/           dummyDashboard.ts, dummyCategories.ts, chatDummyData.ts
  hooks/          useChat.ts
  pages/          Dashboard, Wallets, Categories, Settings, Login, Register
  types/          chat.ts
  utils/          format.ts
```

## Status

- **Fase 1 — selesai**: seluruh UI/UX dirapikan mobile-first (320/768/1024/1440), semua kontrol berfungsi di UI lokal, tanpa emoji, ikon hanya dari `lucide-react`. Data masih dummy/lokal.
- **Fase 2 — ditahan**: integrasi backend (`POST /api/chat`, `/api/wallets`, `/api/categories`, `/api/summary`, auth) menunggu instruksi lanjutan. Belum ada API client, `.env`, atau `VITE_API_URL` di repo ini.
