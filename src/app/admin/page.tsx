import Link from 'next/link';
import dynamicImport from 'next/dynamic';
import { prisma } from '@/lib/prisma';
import { formatRupiah, getJakartaNow } from '@/lib/date';

const AdminDashboardCharts = dynamicImport(
  () =>
    import('@/components/admin/AdminDashboardCharts').then(
      (mod) => mod.AdminDashboardCharts
    ),
  {
    loading: () => (
      <div className="col-12">
        <div className="card card-custom p-4" style={{ minHeight: 300 }}>
          <div className="placeholder-glow">
            <span className="placeholder col-4 mb-3" style={{ height: 24 }} />
            <br />
            <span className="placeholder col-12" style={{ height: 220 }} />
          </div>
        </div>
      </div>
    ),
  }
);

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const { yearNum } = getJakartaNow();
  const startOfYear = new Date(Date.UTC(yearNum, 0, 1));

  // Start & end of current week (Monday -> Sunday)
  const now = new Date();
  const dayOfWeek = now.getDay();
  const diffToMon = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(now);
  monday.setDate(now.getDate() + diffToMon);

  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  });

  const [
    lapanganAktif,
    totalBooking,
    totalPembayaranAgg,
    yearlyVerifiedPayments,
    memberAktif,
    bookingTerbaru,
    lapanganData,
    weekBookings,
  ] = await Promise.all([
    prisma.lapangan.count({ where: { status: 'Aktif' } }),
    prisma.booking.count(),
    prisma.pembayaran.aggregate({
      where: { status: 'Verified' },
      _sum: { jumlahBayar: true },
    }),
    prisma.pembayaran.findMany({
      where: {
        status: 'Verified',
        createdAt: { gte: startOfYear },
      },
      select: { jumlahBayar: true, createdAt: true },
    }),
    prisma.user.count({ where: { role: 'user' } }),
    prisma.booking.findMany({
      select: {
        id: true,
        namaCustomer: true,
        status: true,
        lapangan: { select: { namaLapangan: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
    prisma.lapangan.findMany({
      select: {
        namaLapangan: true,
        _count: { select: { bookings: true } },
      },
    }),
    prisma.booking.findMany({
      where: {
        tanggal: {
          gte: weekDates[0],
          lte: weekDates[6],
        },
      },
      select: { tanggal: true },
    }),
  ]);

  const totalPembayaran = totalPembayaranAgg._sum.jumlahBayar ?? 0;

  const bulanLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const pendapatanBulanan = Array.from({ length: 12 }, (_, idx) => {
    const month = idx + 1;
    return yearlyVerifiedPayments
      .filter((p) => {
        if (!p.createdAt) return false;
        const d = new Date(p.createdAt);
        return d.getFullYear() === yearNum && d.getMonth() + 1 === month;
      })
      .reduce((sum, p) => sum + p.jumlahBayar, 0);
  });

  const hariLabels = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
  const bookingMingguan = weekDates.map(
    (key) => weekBookings.filter((b) => b.tanggal === key).length
  );

  const lapanganLabels = lapanganData.map((l) => l.namaLapangan);
  const lapanganValues = lapanganData.map((l) => l._count.bookings);

  return (
    <div>
      <div className="row g-3 g-md-4 mb-4">
        <div className="col-12 col-sm-6 col-lg-3">
          <div className="card card-custom stat-card p-4">
            <div className="d-flex justify-content-between">
              <div>
                <p className="text-muted small-text mb-2">Total Pendapatan</p>
                <h4 className="fw-bold mb-2">Rp {formatRupiah(totalPembayaran)}</h4>
              </div>
              <div className="icon-box bg-success">
                <i className="bi bi-currency-dollar" />
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-lg-3">
          <div className="card card-custom stat-card p-4">
            <div className="d-flex justify-content-between">
              <div>
                <p className="text-muted small-text mb-2">Total Booking</p>
                <h4 className="fw-bold mb-2">{totalBooking}</h4>
              </div>
              <div className="icon-box bg-primary">
                <i className="bi bi-calendar-check" />
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-lg-3">
          <div className="card card-custom stat-card p-4">
            <div className="d-flex justify-content-between">
              <div>
                <p className="text-muted small-text mb-2">Member Aktif</p>
                <h4 className="fw-bold mb-2">{memberAktif}</h4>
              </div>
              <div className="icon-box" style={{ background: '#d633d6' }}>
                <i className="bi bi-people" />
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-lg-3">
          <div className="card card-custom stat-card p-4">
            <div className="d-flex justify-content-between">
              <div>
                <p className="text-muted small-text mb-2">Lapangan Aktif</p>
                <h4 className="fw-bold mb-2">{lapanganAktif}</h4>
              </div>
              <div className="icon-box" style={{ background: '#f59f00' }}>
                <i className="bi bi-geo-alt" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <AdminDashboardCharts
          bulanLabels={bulanLabels}
          pendapatanBulanan={pendapatanBulanan}
          hariLabels={hariLabels}
          bookingMingguan={bookingMingguan}
          lapanganLabels={lapanganLabels}
          lapanganValues={lapanganValues}
        />

        <div className="col-12 col-lg-6">
          <div className="card card-custom p-4" style={{ minHeight: 300, maxHeight: 340, overflow: 'auto' }}>
            <div className="d-flex justify-content-between mb-3">
              <h6 className="fw-bold mb-0">Booking Terbaru</h6>
              <Link
                href="/admin/booking"
                className="text-success small-text text-decoration-none"
              >
                Lihat Semua
              </Link>
            </div>

            {bookingTerbaru.length === 0 ? (
              <p className="text-center text-muted">Belum ada booking</p>
            ) : (
              bookingTerbaru.map((booking) => (
                <div
                  key={booking.id}
                  className="d-flex justify-content-between align-items-center p-3 mb-3 rounded-4"
                  style={{ background: '#eafff4' }}
                >
                  <div className="d-flex align-items-center">
                    <div
                      className="bg-success text-white rounded-circle d-flex align-items-center justify-content-center me-3"
                      style={{ width: 38, height: 38 }}
                    >
                      {booking.namaCustomer.slice(0, 1).toUpperCase()}
                    </div>
                    <div>
                      <strong>{booking.namaCustomer}</strong>
                      <br />
                      <small className="text-muted">
                        {booking.lapangan?.namaLapangan ?? '-'}
                      </small>
                    </div>
                  </div>

                  {booking.status === 'Terkonfirmasi' ? (
                    <span className="badge bg-success">Terkonfirmasi</span>
                  ) : booking.status === 'Pending' ? (
                    <span className="badge bg-warning text-dark">Pending</span>
                  ) : booking.status === 'Selesai' ? (
                    <span className="badge bg-primary">Selesai</span>
                  ) : (
                    <span className="badge bg-danger">Dibatalkan</span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
