import { notFound, redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getActivePromoCached } from '@/lib/cache';
import { getJakartaNow } from '@/lib/date';
import { getUploadUrl } from '@/lib/upload';
import { UserBookingClient } from '@/components/user/UserBookingClient';

export const dynamic = 'force-dynamic';

export default async function UserBookingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect('/login');

  const { id } = await params;
  const lapanganId = Number(id);
  if (!lapanganId) notFound();

  const { dateStr } = getJakartaNow();

  const [lapangan, promo, bookingsToday] = await Promise.all([
    prisma.lapangan.findUnique({
      where: { id: lapanganId },
      select: {
        id: true,
        namaLapangan: true,
        tipe: true,
        hargaPerJam: true,
        kapasitas: true,
        fasilitas: true,
        gambar: true,
      },
    }),
    getActivePromoCached(),
    prisma.booking.findMany({
      where: {
        lapanganId,
        tanggal: dateStr,
        status: { in: ['Pending', 'Terkonfirmasi'] },
      },
      orderBy: { jamMulai: 'asc' },
      select: {
        jamMulai: true,
        jamSelesai: true,
        status: true,
      },
    }),
  ]);

  if (!lapangan) notFound();

  return (
    <UserBookingClient
      lapangan={{
        id: lapangan.id,
        namaLapangan: lapangan.namaLapangan,
        tipe: lapangan.tipe,
        hargaPerJam: lapangan.hargaPerJam,
        kapasitas: lapangan.kapasitas,
        fasilitas: lapangan.fasilitas,
        gambarUrl:
          getUploadUrl(lapangan.gambar, 'lapangan') ||
          'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=900&q=80',
      }}
      promo={promo ? { namaPromo: promo.namaPromo, diskon: promo.diskon } : null}
      bookingsToday={bookingsToday.map((b) => ({
        jam_mulai: b.jamMulai,
        jam_selesai: b.jamSelesai,
        status: b.status,
      }))}
    />
  );
}
