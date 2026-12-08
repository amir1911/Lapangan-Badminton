import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { createPaymentProofSignedUrl } from '@/lib/upload';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await context.params;
    const pembayaranId = Number(id);
    if (!pembayaranId) {
      return NextResponse.json({ error: 'ID pembayaran tidak valid' }, { status: 400 });
    }

    const pembayaran = await prisma.pembayaran.findUnique({
      where: { id: pembayaranId },
      include: { booking: { select: { userId: true } } },
    });

    if (!pembayaran || !pembayaran.buktiPembayaran) {
      return NextResponse.json(
        { error: 'Bukti pembayaran tidak ditemukan' },
        { status: 404 }
      );
    }

    const isAdmin = session.user.role === 'admin';
    const isOwner = pembayaran.booking?.userId === Number(session.user.id);

    if (!isAdmin && !isOwner) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const signedUrl = await createPaymentProofSignedUrl(
      pembayaran.buktiPembayaran,
      180
    );

    const response = NextResponse.redirect(signedUrl, 302);
    response.headers.set('Cache-Control', 'private, no-store');
    return response;
  } catch (error) {
    console.error('Payment proof access error:', error);
    return NextResponse.json(
      { error: 'Gagal mengakses bukti pembayaran.' },
      { status: 500 }
    );
  }
}
