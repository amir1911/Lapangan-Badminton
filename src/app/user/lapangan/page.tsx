import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { getActiveLapangansCached } from '@/lib/cache';
import { getUploadUrl } from '@/lib/upload';
import { UserLapanganClient } from '@/components/user/UserLapanganClient';

export const dynamic = 'force-dynamic';

export default async function UserLapanganPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect('/login');

  const lapangans = await getActiveLapangansCached();

  const items = lapangans.map((l) => ({
    id: l.id,
    namaLapangan: l.namaLapangan,
    tipe: l.tipe,
    hargaPerJam: l.hargaPerJam,
    kapasitas: l.kapasitas,
    fasilitas: l.fasilitas,
    status: l.status,
    gambarUrl:
      getUploadUrl(l.gambar, 'lapangan') ||
      'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=900&q=80',
  }));

  return (
    <UserLapanganClient
      lapangans={items}
      userName={session.user.name || 'User'}
    />
  );
}
