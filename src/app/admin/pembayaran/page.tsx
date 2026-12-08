import { prisma } from '@/lib/prisma';
import { AdminPembayaranClient } from '@/components/admin/AdminPembayaranClient';

export const dynamic = 'force-dynamic';

export default async function AdminPembayaranPage() {
  const [pembayarans, totalPending, totalVerified, totalRejected] = await Promise.all([
    prisma.pembayaran.findMany({
      select: {
        id: true,
        namaPengirim: true,
        metodePembayaran: true,
        jumlahBayar: true,
        buktiPembayaran: true,
        status: true,
        booking: {
          select: {
            kodeBooking: true,
            namaCustomer: true,
            tanggal: true,
            lapangan: { select: { namaLapangan: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.pembayaran.count({ where: { status: 'Pending' } }),
    prisma.pembayaran.count({ where: { status: 'Verified' } }),
    prisma.pembayaran.count({ where: { status: 'Rejected' } }),
  ]);

  const items = pembayarans.map((p) => ({
    id: p.id,
    namaPengirim: p.namaPengirim,
    metodePembayaran: p.metodePembayaran,
    jumlahBayar: p.jumlahBayar,
    buktiUrl: p.buktiPembayaran ? `/api/files/payment-proof/${p.id}` : null,
    status: p.status,
    kodeBooking: p.booking?.kodeBooking ?? '-',
    namaCustomer: p.booking?.namaCustomer ?? p.namaPengirim,
    lapanganNama: p.booking?.lapangan?.namaLapangan ?? '-',
    tanggal: p.booking?.tanggal ?? '-',
  }));

  return (
    <AdminPembayaranClient
      pembayarans={items}
      totalPending={totalPending}
      totalVerified={totalVerified}
      totalRejected={totalRejected}
    />
  );
}
