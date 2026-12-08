import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id } = await context.params;
    const body = await request.json();
    const namaPromo = String(body.nama_promo || '').trim();
    const diskon = Number(body.diskon);
    const status = String(body.status || 'Aktif').trim();

    const updated = await prisma.promo.update({
      where: { id: Number(id) },
      data: {
        namaPromo,
        diskon,
        status: status === 'Nonaktif' ? 'Nonaktif' : 'Aktif',
      },
    });

    revalidateTag('promos', 'max');

    return NextResponse.json({ message: 'Promo berhasil diupdate', data: updated });
  } catch (error) {
    console.error('Update promo error:', error);
    return NextResponse.json({ error: 'Gagal mengupdate promo.' }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id } = await context.params;
    await prisma.promo.delete({ where: { id: Number(id) } });
    revalidateTag('promos', 'max');
    return NextResponse.json({ message: 'Promo berhasil dihapus' });
  } catch (error) {
    console.error('Delete promo error:', error);
    return NextResponse.json({ error: 'Gagal menghapus promo.' }, { status: 500 });
  }
}
