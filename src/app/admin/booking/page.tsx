import { prisma } from '@/lib/prisma';
import { AdminBookingClient } from '@/components/admin/AdminBookingClient';

export const dynamic = 'force-dynamic';

export default async function AdminBookingPage() {
  const [totalBookings, totalPending, totalConfirmed, bookings, lapangans] = await Promise.all([
    prisma.booking.count(),
    prisma.booking.count({ where: { status: 'Pending' } }),
    prisma.booking.count({ where: { status: 'Terkonfirmasi' } }),
    prisma.booking.findMany({
      include: { lapangan: true, pembayaran: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.lapangan.findMany({
      where: { status: 'Aktif' },
      select: { id: true, namaLapangan: true, hargaPerJam: true },
    }),
  ]);

  const items = bookings.map((b) => ({
    id: b.id,
    kodeBooking: b.kodeBooking,
    namaCustomer: b.namaCustomer,
    email: b.email,
    lapanganNama: b.lapangan?.namaLapangan ?? '-',
    tanggal: b.tanggal,
    jamMulai: b.jamMulai,
    jamSelesai: b.jamSelesai,
    totalHarga: b.totalHarga,
    status: b.status,
    pembayaranStatus: b.pembayaran?.status ?? null,
  }));

  return (
    <AdminBookingClient
      bookings={items}
      lapangans={lapangans}
      totalBookings={totalBookings}
      totalPending={totalPending}
      totalConfirmed={totalConfirmed}
    />
  );
}
