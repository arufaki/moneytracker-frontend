# 🗂️ Issue: Implementasi Main Content Dashboard

## Overview

Buat main content untuk halaman **Dashboard** sesuai referensi desain yang sudah ada.
Data ditarik dari API (lihat response shape di bawah). Gunakan data dummy yang mengikuti struktur API selama integrasi belum siap.

---

## Design System

Ikuti design system yang sudah ada di `src/index.css`:

| Elemen | Font / Warna |
|---|---|
| `h1`, `h2`, `h3` | Roboto (`--font-heading`) |
| `p`, teks biasa | Segoe UI (`--font-sans`) |
| Primary | `#8A6BE0` (ungu) |
| Secondary | `#43B581` (hijau) |
| Tertiary | `#F47FA8` (pink) |
| Background | `#F8F9FF` |
| Danger | `#F55172` |

> Icon: gunakan **Lucide React** (`lucide-react` sudah terinstall).

---

## Struktur Layout

Dashboard sudah punya Sidebar kiri & ChatSidebar kanan.
Yang perlu dibuat adalah **area tengah / main content** di `src/pages/Dashboard.tsx`.

```
[ Sidebar ] [ Main Content ← ini ] [ ChatSidebar ]
```

---

## Section yang Harus Dibuat

### 1. Header Dashboard

- Judul `h1` Roboto: **"Dashboard"**
- Sub-judul `p` Segoe UI: *"Kelola keuanganmu dengan mudah menggunakan AI"*
- Kanan atas: icon `CalendarDays` + teks bulan (misal "April 2026") + dropdown chevron

---

### 2. Summary Cards (3 card horizontal)

| Card | Icon Lucide | Warna Aksen | Field dari API |
|---|---|---|---|
| Total Income | `TrendingUp` | `#43B581` | `income` |
| Total Expense | `TrendingDown` | `#F55172` | `expense` |
| Net Balance | `Wallet` | `#8A6BE0` | `net_balance` |

Tiap card: label kecil → nominal besar (h2) → teks `↑ X% dari bulan lalu`.

**API Response Shape (GET `/summary?month=&year=`):**

```json
{
  "month": 9,
  "year": 2026,
  "income": 2900000,
  "expense": 1403000,
  "net_balance": 2482000,
  "breakdown": [ ... ]
}
```

---

### 3. Pengeluaran per Kategori

- Layout: donut chart (kiri) + legend list (kanan)
- Gunakan `recharts` — install jika belum ada: `bun add recharts`
- Header: "Pengeluaran per Kategori" + dropdown "Bulan Ini"
- Tengah donut: total expense dari field `expense` + label "Total Pengeluaran"
- Data kategori diambil dari field `breakdown[]` pada endpoint summary

**Shape data `breakdown[]`:**

```json
{
  "category_name": "Makanan",
  "total": 167000,
  "percentage": 11.90,
  "budget_limit": 0,
  "is_over_budget": false
}
```

> Assign warna per kategori secara lokal (mapping nama → warna dari design system), karena API tidak mengembalikan warna.

---

### 4. Status Budget

- Layout: sejajar / berdampingan dengan section Kategori
- Header: "Status Budget" + dropdown "Bulan Ini"
- Data juga dari `breakdown[]` pada endpoint summary
- Per-baris: icon kategori (mapping lokal) + nama + progress bar + persentase

**Field yang digunakan dari `breakdown[]`:**

| Field | Kegunaan |
|---|---|
| `category_name` | Nama kategori & label icon |
| `total` | Nilai yang sudah dibelanjakan |
| `budget_limit` | Batas budget (0 = tidak di-set) |
| `percentage` | Persentase dari total expense |
| `is_over_budget` | Jika `true` → progress bar merah + badge **"Over Budget"** |

> Jika `budget_limit === 0`, progress bar cukup menampilkan persentase terhadap total expense, tanpa indikator over budget.

---

### 5. Wallet Overview

- Header: "Wallet Overview" + tombol `+ Tambah Wallet` (warna primary)
- Card wallet horizontal (scroll jika banyak), tiap card: icon + nama + saldo + `MoreHorizontal` di pojok
- Tombol **`+ Tambah Wallet`** → redirect ke halaman `/wallets` (gunakan `useNavigate` dari React Router)

**API Response Shape (GET `/wallets`):**

```json
{
  "data": [
    {
      "id": 1,
      "name": "Cash",
      "balance": 1497000,
      "created_at": "2026-09-30T15:06:54.54541Z",
      "updated_at": "2026-10-01T16:22:34.198779Z"
    },
    {
      "id": 2,
      "name": "gopay",
      "balance": 985000,
      "created_at": "2026-09-30T15:20:29.465474Z",
      "updated_at": "2026-10-01T16:23:48.622132Z"
    }
  ]
}
```

> Icon wallet di-assign secara lokal berdasarkan nama wallet (case-insensitive mapping: `cash` → `Wallet`, `gopay` → `Smartphone`, `bca` → `CreditCard`, dst). Untuk nama yang tidak dikenali, gunakan icon `Banknote`.

---

## File yang Perlu Dimodifikasi / Dibuat

```
src/
├── pages/
│   └── Dashboard.tsx              ← edit, letakkan main content di sini
├── data/
│   └── dummyDashboard.ts          ← buat baru, isi dengan dummy di bawah
├── components/Organisms/
│   ├── SummaryCards/index.tsx     ← (opsional) bisa inline dulu
│   ├── CategoryChart/index.tsx
│   ├── BudgetStatus/index.tsx
│   └── WalletOverview/index.tsx
```

> Boleh semuanya inline di `Dashboard.tsx` dulu, refactor komponen belakangan.

---

## Dummy Data (`src/data/dummyDashboard.ts`)

Buat dummy data **persis mengikuti shape API** agar nanti mudah diganti dengan data real.

### Summary (income, expense, net balance, kategori, budget)

```ts
// Shape: GET /summary?month=9&year=2026
export const dummySummary = {
  month: 9,
  year: 2026,
  income: 2900000,
  expense: 1403000,
  net_balance: 2482000,
  breakdown: [
    {
      category_name: "Belanja",
      total: 200000,
      percentage: 14.26,
      budget_limit: 0,
      is_over_budget: false,
    },
    {
      category_name: "Makanan",
      total: 167000,
      percentage: 11.90,
      budget_limit: 0,
      is_over_budget: false,
    },
    {
      category_name: "Tabungan",
      total: 500000,
      percentage: 35.64,
      budget_limit: 0,
      is_over_budget: false,
    },
    {
      category_name: "Tagihan",
      total: 530000,
      percentage: 37.78,
      budget_limit: 600000,
      is_over_budget: false,
    },
    {
      category_name: "Transportasi",
      total: 6000,
      percentage: 0.43,
      budget_limit: 0,
      is_over_budget: false,
    },
  ],
};
```

### Wallets

```ts
// Shape: GET /wallets
export const dummyWallets = {
  data: [
    {
      id: 1,
      name: "Cash",
      balance: 1497000,
      created_at: "2026-09-30T15:06:54.54541Z",
      updated_at: "2026-10-01T16:22:34.198779Z",
    },
    {
      id: 2,
      name: "gopay",
      balance: 985000,
      created_at: "2026-09-30T15:20:29.465474Z",
      updated_at: "2026-10-01T16:23:48.622132Z",
    },
  ],
};
```

> Import dan gunakan `dummySummary` & `dummyWallets` langsung di komponen. Saat integrasi API nanti, tinggal ganti source data ke hasil fetch tanpa perlu ubah struktur komponen.

---

## Tahapan Implementasi

1. **Buat dummy data** di `src/data/dummyDashboard.ts` — copy dari section "Dummy Data" di atas
2. **Header** — judul, subjudul, bulan picker
3. **Summary Cards** — tampilkan `income`, `expense`, `net_balance` dari `dummySummary`
4. **Recharts setup** — install jika belum, buat donut chart dari `dummySummary.breakdown`
5. **Budget Status** — progress bar dari `breakdown[]`, handle `is_over_budget` dan `budget_limit === 0`
6. **Wallet Overview** — card dari `dummyWallets.data`, tombol `+ Tambah Wallet` → navigate ke `/wallets`
7. **Polish** — font, warna, spacing konsisten dengan design system

---

## Catatan

- Dummy data **mengikuti persis shape API** — saat integrasi cukup ganti sumber data ke `fetch`, tidak perlu ubah komponen
- Format Rupiah: `toLocaleString('id-ID')` → `Rp 1.500.000`
- Gunakan **Tailwind CSS** untuk styling (sudah terkonfigurasi)
- Warna kategori di-assign lokal karena API tidak mengembalikan warna — gunakan palet dari `index.css`
- Jangan gunakan warna di luar design system
- Referensi tampilan ada di screenshot yang dilampirkan
