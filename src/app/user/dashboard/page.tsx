import Link from 'next/link';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getActiveLapangansCached } from '@/lib/cache';
import { formatRupiah, updateBookingSelesai } from '@/lib/date';
import { getUploadUrl } from '@/lib/upload';

export const dynamic = 'force-dynamic';

export default async function UserDashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect('/login');

  const userId = Number(session.user.id);
  await updateBookingSelesai(userId);

  const [bookings, activeLapangans] = await Promise.all([
    prisma.booking.findMany({
      where: { userId },
      select: {
        status: true,
        totalHarga: true,
        pembayaran: { select: { status: true } },
      },
    }),
    getActiveLapangansCached(),
  ]);

  const bookingAktif = bookings.filter((b) => b.status === 'Terkonfirmasi').length;
  const bookingSelesai = bookings.filter((b) => b.status === 'Selesai').length;
  const totalPengeluaran = bookings
    .filter((b) => b.pembayaran && b.pembayaran.status === 'Verified')
    .reduce((sum, b) => sum + b.totalHarga, 0);

  const lapangans = activeLapangans.slice(0, 3);

  return (
    <div>
      {/* Welcome Box */}
      <div
        className="p-4 p-md-5 mb-4 shadow-sm"
        style={{
          background: '#ffffff',
          borderRadius: 28,
          color: '#1f2937',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
          <div>
            <span className="badge bg-success-subtle text-success rounded-pill px-3 py-2 mb-2">
              <i className="bi bi-stars me-1" /> Selamat Datang Kembali
            </span>
            <h2 className="fw-bold mb-1">Halo, {session.user.name}! 👋</h2>
            <p className="text-muted mb-0">
              Siap bermain badminton hari ini? Pilih lapangan favoritmu dan booking sekarang.
            </p>
          </div>

          <Link href="/user/lapangan" className="btn btn-success rounded-pill px-4 py-2 fw-semibold">
            <i className="bi bi-calendar-plus me-2" />
            Booking Lapangan
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="row g-4 mb-4">
        <div className="col-md-4">
          <div className="card card-custom p-4 h-100">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <p className="text-muted small-text mb-1">Booking Aktif</p>
                <h3 className="fw-bold mb-0">{bookingAktif}</h3>
              </div>
              <div
                className="d-flex align-items-center justify-content-center"
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: 18,
                  background: '#e7fff3',
                  color: '#12bd7a',
                  fontSize: 24,
                }}
              >
                <i className="bi bi-calendar-check" />
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card card-custom p-4 h-100">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <p className="text-muted small-text mb-1">Booking Selesai</p>
                <h3 className="fw-bold mb-0">{bookingSelesai}</h3>
              </div>
              <div
                className="d-flex align-items-center justify-content-center"
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: 18,
                  background: '#eef2ff',
                  color: '#3b82f6',
                  fontSize: 24,
                }}
              >
                <i className="bi bi-check2-circle" />
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card card-custom p-4 h-100">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <p className="text-muted small-text mb-1">Total Pengeluaran</p>
                <h3 className="fw-bold mb-0 text-success">
                  Rp {formatRupiah(totalPengeluaran)}
                </h3>
              </div>
              <div
                className="d-flex align-items-center justify-content-center"
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: 18,
                  background: '#fef3c7',
                  color: '#d97706',
                  fontSize: 24,
                }}
              >
                <i className="bi bi-wallet2" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lapangan Populer */}
      <div className="card card-custom p-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h5 className="fw-bold mb-1">Rekomendasi Lapangan</h5>
            <small className="text-muted">Lapangan aktif siap pakai hari ini</small>
          </div>
          <Link href="/user/lapangan" className="btn btn-outline-success btn-sm rounded-pill px-3">
            Lihat Semua
          </Link>
        </div>

        <div className="row g-4">
          {lapangans.length === 0 ? (
            <div className="col-12 text-center text-muted py-4">
              Belum ada lapangan aktif tersedia.
            </div>
          ) : (
            lapangans.map((lap) => {
              const imgUrl =
                getUploadUrl(lap.gambar, 'lapangan') ||
                'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=900&q=80';
              return (
                <div className="col-12 col-md-6 col-lg-4" key={lap.id}>
                  <div className="card border-0 shadow-sm rounded-4 overflow-hidden h-100">
                    <div className="position-relative">
                      <img
                        src={imgUrl}
                        alt={lap.namaLapangan}
                        loading="lazy"
                        style={{ height: 170, width: '100%', objectFit: 'cover' }}
                      />
                      <span className="badge bg-success position-absolute top-0 end-0 m-3 rounded-pill">
                        Tersedia
                      </span>
                    </div>
                    <div className="p-3">
                      <h6 className="fw-bold mb-1">{lap.namaLapangan}</h6>
                      <small className="text-muted d-block mb-3">
                        <i className="bi bi-people me-1" />
                        {lap.kapasitas ?? '2-4'} pemain
                      </small>
                      <div className="d-flex justify-content-between align-items-center">
                        <strong className="text-success">
                          Rp {formatRupiah(lap.hargaPerJam)}/jam
                        </strong>
                        <Link
                          href={`/user/booking/${lap.id}`}
                          className="btn btn-success btn-sm rounded-pill px-3"
                        >
                          Booking
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
