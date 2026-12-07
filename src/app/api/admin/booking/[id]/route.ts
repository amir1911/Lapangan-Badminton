import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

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
    await prisma.booking.delete({ where: { id: Number(id) } });
    return NextResponse.json({ message: 'Booking berhasil dihapus' });
  } catch (error) {
    console.error('Delete booking error:', error);
    return NextResponse.json({ error: 'Gagal menghapus booking.' }, { status: 500 });
  }
}
