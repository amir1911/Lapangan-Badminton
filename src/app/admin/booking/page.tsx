import { prisma } from '@/lib/prisma';
import { getActiveLapangansCached } from '@/lib/cache';
import { AdminBookingClient } from '@/components/admin/AdminBookingClient';

export const dynamic = 'force-dynamic';

export default async function AdminBookingPage() {
  const [totalBookings, totalPending, totalConfirmed, bookings, lapangans] = await Promise.all([
    prisma.booking.count(),
    prisma.booking.count({ where: { status: 'Pending' } }),
    prisma.booking.count({ where: { status: 'Terkonfirmasi' } }),
    prisma.booking.findMany({
      select: {
        id: true,
        kodeBooking: true,
        namaCustomer: true,
        email: true,
        tanggal: true,
        jamMulai: true,
        jamSelesai: true,
        totalHarga: true,
        status: true,
        lapangan: { select: { namaLapangan: true } },
        pembayaran: { select: { status: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    getActiveLapangansCached(),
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
      lapangans={lapangans.map((l) => ({
        id: l.id,
        namaLapangan: l.namaLapangan,
        hargaPerJam: l.hargaPerJam,
      }))}
      totalBookings={totalBookings}
      totalPending={totalPending}
      totalConfirmed={totalConfirmed}
    />
  );
}
