import { prisma } from '@/lib/prisma';
import { getUploadUrl } from '@/lib/upload';
import { AdminLapanganClient } from '@/components/admin/AdminLapanganClient';

export const dynamic = 'force-dynamic';

export default async function AdminLapanganPage() {
  const lapangans = await prisma.lapangan.findMany({
    select: {
      id: true,
      namaLapangan: true,
      tipe: true,
      hargaPerJam: true,
      kapasitas: true,
      fasilitas: true,
      status: true,
      gambar: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  const items = lapangans.map((l) => ({
    id: l.id,
    namaLapangan: l.namaLapangan,
    tipe: l.tipe,
    hargaPerJam: l.hargaPerJam,
    kapasitas: l.kapasitas,
    fasilitas: l.fasilitas,
    status: l.status,
    gambarUrl: getUploadUrl(l.gambar),
  }));

  return <AdminLapanganClient lapangans={items} />;
}
