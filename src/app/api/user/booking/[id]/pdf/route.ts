import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { formatRupiah } from '@/lib/date';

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
    const bookingId = Number(id);
    if (!bookingId) {
      return NextResponse.json({ error: 'Invalid booking ID' }, { status: 400 });
    }

    const booking = await prisma.booking.findFirst({
      where: {
        id: bookingId,
        userId: Number(session.user.id),
      },
      include: {
        lapangan: true,
        pembayaran: true,
      },
    });

    if (!booking) {
      return NextResponse.json({ error: 'Booking tidak ditemukan' }, { status: 404 });
    }

    const qrBuffer = await QRCode.toBuffer(booking.kodeBooking, {
      width: 140,
      margin: 1,
    });

    const pdfBuffer = await new Promise<Buffer>((resolve, reject) => {
      const doc = new PDFDocument({ size: 'A5', layout: 'portrait', margin: 32 });
      const chunks: Buffer[] = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Header
      doc
        .font('Helvetica-Bold')
        .fontSize(18)
        .fillColor('#168a55')
        .text('Kartu Booking Lapangan', { align: 'center' });

      doc
        .font('Helvetica')
        .fontSize(11)
        .fillColor('#555555')
        .text('Tunjukkan kartu ini ke petugas', { align: 'center' });

      doc.moveDown(1);

      // Card box
      const cardTop = doc.y;
      const cardWidth = doc.page.width - 64;
      doc
        .roundedRect(32, cardTop, cardWidth, 350, 10)
        .fillAndStroke('#f6fff9', '#d9eee5');

      // QR Code centered
      const qrX = (doc.page.width - 120) / 2;
      doc.image(qrBuffer, qrX, cardTop + 18, { width: 120, height: 120 });

      // Kode Booking
      doc
        .font('Helvetica-Bold')
        .fontSize(18)
        .fillColor('#168a55')
        .text(booking.kodeBooking, 32, cardTop + 148, {
          width: cardWidth,
          align: 'center',
        });

      const rows: Array<[string, string, boolean?]> = [
        ['Nama', booking.namaCustomer],
        ['Lapangan', booking.lapangan?.namaLapangan ?? '-'],
        ['Tanggal', booking.tanggal],
        ['Jam', `${booking.jamMulai} - ${booking.jamSelesai}`],
        ['Status', booking.status, true],
        [
          'Pembayaran',
          booking.pembayaran?.status === 'Verified' ? 'Lunas' : 'Belum Lunas',
          true,
        ],
      ];

      let y = cardTop + 185;
      for (const [label, value, highlight] of rows) {
        doc
          .font('Helvetica')
          .fontSize(11)
          .fillColor('#555555')
          .text(label, 52, y);

        doc
          .font('Helvetica-Bold')
          .fontSize(11)
          .fillColor(highlight ? '#168a55' : '#162033')
          .text(value, 52, y, { width: cardWidth - 40, align: 'right' });

        y += 22;
      }

      // Divider
      doc
        .moveTo(52, y + 4)
        .lineTo(32 + cardWidth - 20, y + 4)
        .strokeColor('#cccccc')
        .stroke();

      y += 14;
      doc
        .font('Helvetica-Bold')
        .fontSize(12)
        .fillColor('#162033')
        .text('Total Bayar', 52, y);

      doc
        .font('Helvetica-Bold')
        .fontSize(12)
        .fillColor('#168a55')
        .text(`Rp ${formatRupiah(booking.totalHarga)}`, 52, y, {
          width: cardWidth - 40,
          align: 'right',
        });

      doc.end();
    });

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="kartu-booking-${booking.kodeBooking}.pdf"`,
      },
    });
  } catch (error) {
    console.error('Boarding pass PDF error:', error);
    return NextResponse.json(
      { error: 'Gagal membuat kartu booking PDF.' },
      { status: 500 }
    );
  }
}
