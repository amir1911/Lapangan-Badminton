# FEATURE PARITY — BADMINTONHUB (LARAVEL → NEXT.JS)

| ID | Fitur | Status Next.js | Implementasi Next.js | Keterangan |
|---|---|---|---|---|
| PUB-01 | Landing Page Narasa Badminton | Selesai | `src/app/page.tsx`, `src/components/HomeClient.tsx`, `src/app/home.css` | Hero carousel 4 slide, marquee, digital clock WIB, live availability, stats ribbon, fitur, timeline, testimoni, lokasi & kontak, CTA, footer |
| PUB-02 | API Ketersediaan Lapangan Real-Time | Selesai | `src/app/api/lapangan-availability/route.ts` | Status real-time (`Sedang Digunakan`, `Ada Booking`, `Tersedia`) berbasis `Asia/Jakarta` |
| AUTH-01 | Login Multi-Role | Selesai | `src/app/(auth)/login/page.tsx`, `src/lib/auth.ts` | Kompatibel dengan hash bcrypt Laravel (`$2y$`/`$2a$`), redirect `admin` → `/admin`, `user` → `/user/dashboard` |
| AUTH-02 | Registrasi User | Selesai | `src/app/(auth)/register/page.tsx`, `src/app/api/auth/register/route.ts` | Validasi nama, email unik, password min 6 + konfirmasi, `no_telepon` → `phone` |
| AUTH-03 | Logout & Proteksi Route | Selesai | `src/middleware.ts`, `UserSidebar.tsx`, `AdminSidebar.tsx` | RBAC `role === 'admin'` pada `/admin/*` dan `/api/admin/*` |
| USR-01 | Dashboard User | Selesai | `src/app/user/dashboard/page.tsx` | Auto-complete booking `Selesai`, KPI aktif/selesai/pengeluaran, 3 rekomendasi lapangan |
| USR-02 | Daftar Lapangan User | Selesai | `src/app/user/lapangan/page.tsx`, `UserLapanganClient.tsx` | Search & filter `Semua` / `Tersedia` |
| USR-03 | Form Booking + Promo + Upload Bukti | Selesai | `src/app/user/booking/[id]/page.tsx`, `src/app/api/user/booking/route.ts` | Jam operasional 06:00–22:00 WIB, durasi 1/2/3 jam, diskon weekend promo aktif, transaksi anti-double-booking |
| USR-04 | Riwayat Booking User | Selesai | `src/app/user/riwayat/page.tsx`, `UserRiwayatClient.tsx` | Auto-complete `Selesai`, search, filter status, pagination |
| USR-05 | Cetak Kartu Booking (PDF A5 + QR) | Selesai | `src/app/api/user/booking/[id]/pdf/route.ts` | PDFKit A5 portrait + QRCode lokal (`qrcode`) |
| USR-06 | Profil User & Upload Foto | Selesai | `src/app/user/profil/page.tsx`, `src/app/api/user/profil/route.ts` | Preview foto, update `name`, `phone`, `alamat`, upload `photo` |
| ADM-01 | Admin Dashboard & 3 Charts | Selesai | `src/app/admin/page.tsx`, `AdminDashboardCharts.tsx` | KPI cards, Line chart pendapatan bulanan, Bar chart booking mingguan, Doughnut penggunaan lapangan, 5 booking terbaru |
| ADM-02 | Kelola Lapangan (CRUD + Upload) | Selesai | `src/app/admin/lapangan/page.tsx`, `[id]/edit/page.tsx`, `/api/admin/lapangan/**` | Create modal, Edit page, Delete + hapus file gambar lama |
| ADM-03 | Kelola Booking (CRUD + Cek Bentrok) | Selesai | `src/app/admin/booking/page.tsx`, `/api/admin/booking/**` | Create dengan validasi bentrok, ubah status, delete, search, filter, pagination |
| ADM-04 | Verifikasi Pembayaran | Selesai | `src/app/admin/pembayaran/page.tsx`, `/api/admin/pembayaran/**` | Search, filter status, preview bukti bayar, Verifikasi (`Verified` + `Terkonfirmasi`) & Tolak (`Rejected` + `Dibatalkan`) |
| ADM-05 | Kelola Promo & Membership | Selesai | `src/app/admin/promo/page.tsx`, `/api/admin/promo/**` | CRUD promo (`nama_promo`, `diskon`, `status`) |
| ADM-06 | Laporan & Filter Tanggal | Selesai | `src/app/admin/laporan/page.tsx`, `AdminLaporanClient.tsx` | Filter `tanggal_mulai` s/d `tanggal_akhir`, ringkasan periode, pagination |
| ADM-07 | Export Laporan Excel | Selesai | `src/app/api/admin/laporan/excel/route.ts` | ExcelJS `.xlsx` dengan kop surat, logo PNG `A2`, tabel data, total pendapatan, tanda tangan |
| ADM-08 | Export Laporan PDF | Selesai | `src/app/api/admin/laporan/pdf/route.ts` | PDFKit `.pdf` A4 dengan kop surat, logo PNG, tabel data, total pendapatan, tanda tangan |
