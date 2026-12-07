import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import PDFDocument from 'pdfkit';
import fs from 'fs/promises';
import path from 'path';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { formatRupiah } from '@/lib/date';

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const mulai = searchParams.get('tanggal_mulai');
    const akhir = searchParams.get('tanggal_akhir');

    const bookings = await prisma.booking.findMany({
      where: {
        status: { not: 'Dibatalkan' },
        ...(mulai && akhir
          ? {
              tanggal: {
                gte: mulai,
                lte: akhir,
              },
            }
          : {}),
      },
      include: { lapangan: true },
      orderBy: { createdAt: 'desc' },
    });

    let logoBuffer: Buffer | null = null;
    try {
      const logoPath = path.join(process.cwd(), 'public', 'images', 'narasa-logo.jpg');
      logoBuffer = await fs.readFile(logoPath);
    } catch {
      logoBuffer = null;
    }

    const nowJakarta = new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());

    const pdfBuffer = await new Promise<Buffer>((resolve, reject) => {
      const doc = new PDFDocument({ size: 'A4', layout: 'portrait', margin: 40 });
      const chunks: Buffer[] = [];
      doc.on('data', (c) => chunks.push(c));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Printed timestamp
      doc
        .font('Helvetica')
        .fontSize(8)
        .fillColor('#777777')
        .text(`Dicetak pada: ${nowJakarta} WIB`, 40, 22, {
          align: 'right',
          width: doc.page.width - 80,
        });

      // Kop Surat
      if (logoBuffer) {
        doc.image(logoBuffer, 45, 42, { width: 58, height: 58 });
      }

      doc
        .font('Helvetica-Bold')
        .fontSize(20)
        .fillColor('#16a34a')
        .text('NARASA BADMINTON', 115, 44);

      doc
        .font('Helvetica')
        .fontSize(10)
        .fillColor('#333333')
        .text(
          'Jl. Gotong Royong II Purwodadi, Kecamatan Sukarami Kelurahan Sukodadi, Palembang',
          115,
          70
        );

      doc
        .font('Helvetica')
        .fontSize(9)
        .fillColor('#555555')
        .text(
          'Telp: 0812-3456-7890 | Email: narasabadminton@gmail.com | Web: www.narasabadminton.com',
          115,
          85
        );

      doc
        .moveTo(40, 112)
        .lineTo(doc.page.width - 40, 112)
        .lineWidth(2)
        .strokeColor('#000000')
        .stroke();

      doc
        .font('Helvetica-Bold')
        .fontSize(14)
        .fillColor('#111111')
        .text('LAPORAN BOOKING LAPANGAN', 40, 128, {
          align: 'center',
          underline: true,
        });

      // Table Header
      const colX = [40, 75, 145, 255, 365, 465];
      const colW = [35, 70, 110, 110, 100, 90];
      const headers = ['No', 'Tanggal', 'Customer', 'Lapangan', 'Total Bayar', 'Status'];

      let y = 160;
      doc.rect(40, y, 515, 24).fill('#16a34a');
      doc.font('Helvetica-Bold').fontSize(9).fillColor('#ffffff');
      headers.forEach((h, i) => {
        doc.text(h, colX[i], y + 7, { width: colW[i], align: 'center' });
      });

      y += 24;
      let totalSemua = 0;

      if (bookings.length === 0) {
        doc.rect(40, y, 515, 24).strokeColor('#444444').lineWidth(0.5).stroke();
        doc
          .font('Helvetica')
          .fontSize(9)
          .fillColor('#333333')
          .text('Belum ada data booking.', 40, y + 7, { width: 515, align: 'center' });
        y += 24;
      } else {
        bookings.forEach((b, idx) => {
          if (y > 730) {
            doc.addPage();
            y = 40;
          }

          if (b.status === 'Terkonfirmasi' || b.status === 'Selesai') {
            totalSemua += b.totalHarga;
          }

          const [yy, mm, dd] = b.tanggal.split('-');
          const tgl = yy && mm && dd ? `${dd}/${mm}/${yy}` : b.tanggal;

          if (idx % 2 === 1) {
            doc.rect(40, y, 515, 22).fill('#f9f9f9');
          }
          doc.rect(40, y, 515, 22).strokeColor('#cccccc').lineWidth(0.5).stroke();

          const cells = [
            String(idx + 1),
            tgl,
            b.namaCustomer,
            b.lapangan?.namaLapangan ?? '-',
            `Rp ${formatRupiah(b.totalHarga)}`,
            b.status,
          ];

          doc.font('Helvetica').fontSize(9).fillColor('#333333');
          cells.forEach((val, i) => {
            doc.text(val, colX[i] + 3, y + 6, {
              width: colW[i] - 6,
              align: 'center',
              ellipsis: true,
            });
          });
          y += 22;
        });
      }

      // Total row
      y += 10;
      doc
        .font('Helvetica-Bold')
        .fontSize(10)
        .fillColor('#16a34a')
        .text(
          `Total Pendapatan (Terkonfirmasi/Selesai): Rp ${formatRupiah(totalSemua)}`,
          40,
          y,
          { align: 'right', width: 515 }
        );

      // Footer Signature
      y += 45;
      const tglTtd = new Intl.DateTimeFormat('id-ID', {
        timeZone: 'Asia/Jakarta',
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      }).format(new Date());

      doc
        .font('Helvetica')
        .fontSize(10)
        .fillColor('#333333')
        .text(`Pekanbaru, ${tglTtd}`, 40, y, { align: 'right', width: 515 });

      doc
        .font('Helvetica-Bold')
        .fontSize(10)
        .text(session.user.name || 'Administrator', 40, y + 48, {
          align: 'right',
          width: 515,
          underline: true,
        });

      doc
        .font('Helvetica')
        .fontSize(10)
        .text('Admin Narasa Badminton', 40, y + 64, {
          align: 'right',
          width: 515,
        });

      doc.end();
    });

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="laporan-booking.pdf"',
      },
    });
  } catch (error) {
    console.error('Export PDF error:', error);
    return NextResponse.json({ error: 'Gagal export PDF.' }, { status: 500 });
  }
}
