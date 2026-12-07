import { NextResponse } from 'next/server';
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
    const bookingId = Number(id);
    const body = await request.json();
    const status = String(body.status || '').trim();

    if (!status) {
      return NextResponse.json({ error: 'Status wajib diisi' }, { status: 422 });
    }

    const updated = await prisma.booking.update({
      where: { id: bookingId },
      data: { status },
    });

    return NextResponse.json({ message: 'Status booking berhasil diubah', data: updated });
  } catch (error) {
    console.error('Update booking status error:', error);
    return NextResponse.json({ error: 'Gagal mengubah status booking.' }, { status: 500 });
  }
}
