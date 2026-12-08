import { prisma } from '@/lib/prisma';
import { AdminLaporanClient } from '@/components/admin/AdminLaporanClient';

export const dynamic = 'force-dynamic';

export default async function AdminLaporanPage({
  searchParams,
}: {
  searchParams: Promise<{ tanggal_mulai?: string; tanggal_akhir?: string }>;
}) {
  const sp = await searchParams;
  const mulai = sp.tanggal_mulai || '';
  const akhir = sp.tanggal_akhir || '';

  const bookings = await prisma.booking.findMany({
    where: {
      status: { not: 'Dibatalkan' },
      ...(mulai && akhir
        ? {
            tanggal: {
              gte: mulai,
              lte: akhir,
            },
          }
        : {}),
    },
    select: {
      id: true,
      tanggal: true,
      namaCustomer: true,
      totalHarga: true,
      status: true,
      lapangan: { select: { namaLapangan: true } },
      pembayaran: { select: { status: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  const totalBooking = bookings.length;
  const totalPendapatan = bookings
    .filter((b) => b.pembayaran && b.pembayaran.status === 'Verified')
    .reduce((sum, b) => sum + b.totalHarga, 0);
  const bookingSelesai = bookings.filter((b) => b.status === 'Terkonfirmasi').length;

  const items = bookings.map((b) => ({
    id: b.id,
    tanggal: b.tanggal,
    namaCustomer: b.namaCustomer,
    lapanganNama: b.lapangan?.namaLapangan ?? '-',
    totalHarga: b.totalHarga,
    status: b.status,
    pembayaranStatus: b.pembayaran?.status ?? null,
  }));

  return (
    <AdminLaporanClient
      bookings={items}
      totalBooking={totalBooking}
      totalPendapatan={totalPendapatan}
      bookingSelesai={bookingSelesai}
      initialMulai={mulai}
      initialAkhir={akhir}
    />
  );
}
