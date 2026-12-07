# ROUTE PARITY — BADMINTONHUB

| Route Laravel | Target Next.js | Status |
|---|---|---|
| `GET /` | `src/app/page.tsx` | Tersedia (HTTP 200) |
| `GET /api/lapangan-availability` | `src/app/api/lapangan-availability/route.ts` | Tersedia (HTTP 200) |
| `GET /login` | `src/app/(auth)/login/page.tsx` | Tersedia (HTTP 200) |
| `POST /login` | `src/app/api/auth/[...nextauth]/route.ts` | Tersedia |
| `GET /register` | `src/app/(auth)/register/page.tsx` | Tersedia (HTTP 200) |
| `POST /register` | `src/app/api/auth/register/route.ts` | Tersedia |
| `POST /logout` | NextAuth `signOut()` | Tersedia |
| `GET /user/dashboard` | `src/app/user/dashboard/page.tsx` | Tersedia (Protected) |
| `GET /user/lapangan` | `src/app/user/lapangan/page.tsx` | Tersedia (Protected) |
| `GET /user/booking/{id}` | `src/app/user/booking/[id]/page.tsx` | Tersedia (Protected) |
| `POST /user/booking/store` | `src/app/api/user/booking/route.ts` | Tersedia (Protected) |
| `GET /user/riwayat` | `src/app/user/riwayat/page.tsx` | Tersedia (Protected) |
| `GET /user/booking/{id}/pdf` | `src/app/api/user/booking/[id]/pdf/route.ts` | Tersedia (Protected) |
| `GET /user/profil` | `src/app/user/profil/page.tsx` | Tersedia (Protected) |
| `POST /user/profil/update` | `src/app/api/user/profil/route.ts` | Tersedia (Protected) |
| `GET /admin` | `src/app/admin/page.tsx` | Tersedia (Admin Protected) |
| `GET /admin/lapangan` | `src/app/admin/lapangan/page.tsx` | Tersedia (Admin Protected) |
| `POST /admin/lapangan` | `src/app/api/admin/lapangan/route.ts` | Tersedia (Admin Protected) |
| `GET /admin/lapangan/{id}/edit` | `src/app/admin/lapangan/[id]/edit/page.tsx` | Tersedia (Admin Protected) |
| `PUT /admin/lapangan/{id}` | `src/app/api/admin/lapangan/[id]/route.ts` | Tersedia (Admin Protected) |
| `DELETE /admin/lapangan/{id}` | `src/app/api/admin/lapangan/[id]/route.ts` | Tersedia (Admin Protected) |
| `GET /admin/booking` | `src/app/admin/booking/page.tsx` | Tersedia (Admin Protected) |
| `POST /admin/booking` | `src/app/api/admin/booking/route.ts` | Tersedia (Admin Protected) |
| `PUT /admin/booking/{id}/status` | `src/app/api/admin/booking/[id]/status/route.ts` | Tersedia (Admin Protected) |
| `DELETE /admin/booking/{id}` | `src/app/api/admin/booking/[id]/route.ts` | Tersedia (Admin Protected) |
| `GET /admin/pembayaran` | `src/app/admin/pembayaran/page.tsx` | Tersedia (Admin Protected) |
| `PUT /admin/pembayaran/{id}/verifikasi` | `src/app/api/admin/pembayaran/[id]/verifikasi/route.ts` | Tersedia (Admin Protected) |
| `PUT /admin/pembayaran/{id}/tolak` | `src/app/api/admin/pembayaran/[id]/tolak/route.ts` | Tersedia (Admin Protected) |
| `GET /admin/promo` | `src/app/admin/promo/page.tsx` | Tersedia (Admin Protected) |
| `POST /admin/promo` | `src/app/api/admin/promo/route.ts` | Tersedia (Admin Protected) |
| `PUT /admin/promo/{id}` | `src/app/api/admin/promo/[id]/route.ts` | Tersedia (Admin Protected) |
| `DELETE /admin/promo/{id}` | `src/app/api/admin/promo/[id]/route.ts` | Tersedia (Admin Protected) |
| `GET /admin/laporan` | `src/app/admin/laporan/page.tsx` | Tersedia (Admin Protected) |
| `GET /admin/laporan/excel` | `src/app/api/admin/laporan/excel/route.ts` | Tersedia (Admin Protected) |
| `GET /admin/laporan/pdf` | `src/app/api/admin/laporan/pdf/route.ts` | Tersedia (Admin Protected) |
