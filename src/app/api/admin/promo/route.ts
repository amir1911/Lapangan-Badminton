import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const namaPromo = String(body.nama_promo || '').trim();
    const diskon = Number(body.diskon);
    const status = String(body.status || 'Aktif').trim();

    if (!namaPromo || Number.isNaN(diskon)) {
      return NextResponse.json({ error: 'Nama promo dan diskon wajib diisi.' }, { status: 422 });
    }

    const created = await prisma.promo.create({
      data: {
        namaPromo,
        diskon,
        status: status === 'Nonaktif' ? 'Nonaktif' : 'Aktif',
      },
    });

    revalidateTag('promos', 'max');

    return NextResponse.json({ message: 'Promo berhasil ditambahkan', data: created }, { status: 201 });
  } catch (error) {
    console.error('Create promo error:', error);
    return NextResponse.json({ error: 'Gagal menambah promo.' }, { status: 500 });
  }
}
