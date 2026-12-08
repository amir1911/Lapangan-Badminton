import { unstable_cache } from 'next/cache';
import { prisma } from './prisma';

export const getActiveLapangansCached = unstable_cache(
  async () => {
    return prisma.lapangan.findMany({
      where: { status: 'Aktif' },
      orderBy: { createdAt: 'desc' },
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
    });
  },
  ['active-lapangans'],
  { revalidate: 60, tags: ['lapangans'] }
);

export const getActivePromoCached = unstable_cache(
  async () => {
    return prisma.promo.findFirst({
      where: { status: 'Aktif' },
      select: {
        id: true,
        namaPromo: true,
        diskon: true,
      },
    });
  },
  ['active-promo'],
  { revalidate: 60, tags: ['promos'] }
);
