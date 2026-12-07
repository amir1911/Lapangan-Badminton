# REMAINING TASKS — BADMINTONHUB NEXT.JS

Seluruh halaman, API route, database schema, autentikasi, upload file, serta export PDF & Excel dari aplikasi Laravel telah dimigrasikan ke `badmintonhub-next`.

## Item Opsional / Tindak Lanjut
1. **Pengujian Browser End-to-End (Manual/Playwright)**: Verifikasi langsung di browser untuk alur upload file gambar lapangan, booking user di jam operasional (`06:00 - 22:00` WIB), verifikasi pembayaran oleh admin, serta inspeksi visual hasil unduhan `laporan-booking.xlsx`, `laporan-booking.pdf`, dan `kartu-booking-*.pdf`.
2. **Migrasi Data Production (Jika Ada)**: Jika memiliki file `database.sqlite` atau data SQLite/MySQL production dari Laravel, arahkan `DATABASE_URL` di `.env` ke database tersebut (jangan jalankan reset database).
3. **Production Secret**: Ganti `NEXTAUTH_SECRET` di `.env` sebelum deployment production.
