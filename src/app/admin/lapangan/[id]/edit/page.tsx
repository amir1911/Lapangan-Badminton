import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getUploadUrl } from '@/lib/upload';
import { AdminLapanganEditClient } from '@/components/admin/AdminLapanganEditClient';

export const dynamic = 'force-dynamic';

export default async function AdminLapanganEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lapangan = await prisma.lapangan.findUnique({
    where: { id: Number(id) },
  });
  if (!lapangan) notFound();

  return (
    <AdminLapanganEditClient
      lapangan={{
        id: lapangan.id,
        namaLapangan: lapangan.namaLapangan,
        tipe: lapangan.tipe || 'Standard',
        hargaPerJam: lapangan.hargaPerJam,
        kapasitas: lapangan.kapasitas ? String(lapangan.kapasitas) : '',
        fasilitas: lapangan.fasilitas || '',
        status: lapangan.status,
        gambarUrl: getUploadUrl(lapangan.gambar),
      }}
    />
  );
}
