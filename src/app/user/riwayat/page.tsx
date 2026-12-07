import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { updateBookingSelesai } from '@/lib/date';
import { UserRiwayatClient } from '@/components/user/UserRiwayatClient';

export const dynamic = 'force-dynamic';

export default async function UserRiwayatPage({
  searchParams,
}: {
  searchParams: Promise<{ booked?: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect('/login');

  await updateBookingSelesai();

  const sp = await searchParams;
  const bookings = await prisma.booking.findMany({
    where: { userId: Number(session.user.id) },
    include: { lapangan: true, pembayaran: true },
    orderBy: { createdAt: 'desc' },
  });

  const items = bookings.map((b) => ({
    id: b.id,
    kodeBooking: b.kodeBooking,
    lapanganNama: b.lapangan?.namaLapangan ?? '-',
    tanggal: b.tanggal,
    jamMulai: b.jamMulai,
    jamSelesai: b.jamSelesai,
    totalHarga: b.totalHarga,
    status: b.status,
    pembayaranStatus: b.pembayaran?.status ?? null,
  }));

  return (
    <UserRiwayatClient
      bookings={items}
      userName={session.user.name || 'User'}
      bookedSuccess={sp.booked === '1'}
    />
  );
}
