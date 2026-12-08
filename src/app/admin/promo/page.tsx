import { prisma } from '@/lib/prisma';
import { AdminPromoClient } from '@/components/admin/AdminPromoClient';

export const dynamic = 'force-dynamic';

export default async function AdminPromoPage() {
  const promos = await prisma.promo.findMany({
    select: {
      id: true,
      namaPromo: true,
      diskon: true,
      status: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <AdminPromoClient
      promos={promos.map((p) => ({
        id: p.id,
        namaPromo: p.namaPromo,
        diskon: p.diskon,
        status: p.status,
      }))}
    />
  );
}
