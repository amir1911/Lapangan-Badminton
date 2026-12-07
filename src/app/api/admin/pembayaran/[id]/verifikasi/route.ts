import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function PUT(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id } = await context.params;
    const pembayaranId = Number(id);

    const pembayaran = await prisma.pembayaran.findUnique({
      where: { id: pembayaranId },
    });
    if (!pembayaran) {
      return NextResponse.json({ error: 'Pembayaran tidak ditemukan' }, { status: 404 });
    }

    await prisma.$transaction([
      prisma.pembayaran.update({
        where: { id: pembayaranId },
        data: { status: 'Verified' },
      }),
      prisma.booking.update({
        where: { id: pembayaran.bookingId },
        data: { status: 'Terkonfirmasi' },
      }),
    ]);

    return NextResponse.json({ message: 'Pembayaran berhasil diverifikasi' });
  } catch (error) {
    console.error('Verifikasi pembayaran error:', error);
    return NextResponse.json({ error: 'Gagal memverifikasi pembayaran.' }, { status: 500 });
  }
}
