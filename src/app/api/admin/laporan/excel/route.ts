import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import ExcelJS from 'exceljs';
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
      include: { lapangan: true, pembayaran: true },
      orderBy: { createdAt: 'desc' },
    });

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Laporan Booking');

    sheet.columns = [
      { width: 8 },
      { width: 16 },
      { width: 24 },
      { width: 24 },
      { width: 20 },
      { width: 18 },
    ];

    // Embed Logo Narasa Badminton at A2
    try {
      const logoPath = path.join(process.cwd(), 'public', 'images', 'narasa-logo.jpg');
      const logoBuf = await fs.readFile(logoPath);
      const imageId = workbook.addImage({
        buffer: Buffer.from(logoBuf) as unknown as ExcelJS.Buffer,
        extension: 'jpeg',
      });
      sheet.addImage(imageId, {
        tl: { col: 0, row: 1 },
        ext: { width: 60, height: 60 },
      });
    } catch {
      // Ignore if logo missing
    }

    const nowJakarta = new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());

    sheet.mergeCells('A1:F1');
    sheet.getCell('A1').value = `Dicetak pada: ${nowJakarta} WIB`;
    sheet.getCell('A1').alignment = { horizontal: 'right' };
    sheet.getCell('A1').font = { size: 10, color: { argb: 'FF777777' } };

    sheet.mergeCells('A2:F2');
    sheet.getCell('A2').value = 'Narasa Badminton';
    sheet.getCell('A2').alignment = { horizontal: 'center' };
    sheet.getCell('A2').font = { size: 20, bold: true, color: { argb: 'FF16A34A' } };

    sheet.mergeCells('A3:F3');
    sheet.getCell('A3').value =
      'Jl. Gotong Royong II Purwodadi, Kecamatan Sukarami Kelurahan Sukodadi, Palembang';
    sheet.getCell('A3').alignment = { horizontal: 'center' };
    sheet.getCell('A3').font = { size: 11 };

    sheet.mergeCells('A4:F4');
    sheet.getCell('A4').value =
      'Telp: 0812-3456-7890 | Email: narasabadminton@gmail.com | Web: www.narasabadminton.com';
    sheet.getCell('A4').alignment = { horizontal: 'center' };
    sheet.getCell('A4').font = { size: 10, color: { argb: 'FF555555' } };

    sheet.mergeCells('A6:F6');
    sheet.getCell('A6').value = 'LAPORAN BOOKING LAPANGAN';
    sheet.getCell('A6').alignment = { horizontal: 'center' };
    sheet.getCell('A6').font = { size: 14, bold: true, underline: true };

    const headerRow = sheet.getRow(8);
    headerRow.values = ['No', 'Tanggal', 'Customer', 'Lapangan', 'Total Bayar', 'Status'];
    headerRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF16A34A' },
      };
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' },
      };
    });

    let totalSemua = 0;
    let rowIdx = 9;

    if (bookings.length === 0) {
      sheet.mergeCells(`A${rowIdx}:F${rowIdx}`);
      sheet.getCell(`A${rowIdx}`).value = 'Belum ada data booking.';
      sheet.getCell(`A${rowIdx}`).alignment = { horizontal: 'center' };
      rowIdx++;
    } else {
      bookings.forEach((b, idx) => {
        if (b.status === 'Terkonfirmasi' || b.status === 'Selesai') {
          totalSemua += b.totalHarga;
        }
        const [y, m, d] = b.tanggal.split('-');
        const tglFormatted = y && m && d ? `${d}/${m}/${y}` : b.tanggal;

        const r = sheet.getRow(rowIdx);
        r.values = [
          idx + 1,
          tglFormatted,
          b.namaCustomer,
          b.lapangan?.namaLapangan ?? '-',
          `Rp ${formatRupiah(b.totalHarga)}`,
          b.status,
        ];
        r.eachCell((cell, colNumber) => {
          cell.alignment = { horizontal: colNumber === 5 ? 'left' : 'center' };
          cell.border = {
            top: { style: 'thin' },
            left: { style: 'thin' },
            bottom: { style: 'thin' },
            right: { style: 'thin' },
          };
        });
        rowIdx++;
      });
    }

    sheet.mergeCells(`A${rowIdx}:D${rowIdx}`);
    sheet.getCell(`A${rowIdx}`).value = 'Total Pendapatan (Terkonfirmasi/Selesai):';
    sheet.getCell(`A${rowIdx}`).alignment = { horizontal: 'right' };
    sheet.getCell(`A${rowIdx}`).font = { bold: true };
    sheet.getCell(`A${rowIdx}`).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFEAFFF4' },
    };

    sheet.mergeCells(`E${rowIdx}:F${rowIdx}`);
    sheet.getCell(`E${rowIdx}`).value = `Rp ${formatRupiah(totalSemua)}`;
    sheet.getCell(`E${rowIdx}`).font = { bold: true, color: { argb: 'FF16A34A' } };
    sheet.getCell(`E${rowIdx}`).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFEAFFF4' },
    };

    for (let c = 1; c <= 6; c++) {
      sheet.getRow(rowIdx).getCell(c).border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' },
      };
    }

    rowIdx += 2;
    const tglTtd = new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }).format(new Date());

    sheet.mergeCells(`E${rowIdx}:F${rowIdx}`);
    sheet.getCell(`E${rowIdx}`).value = `Pekanbaru, ${tglTtd}`;
    sheet.getCell(`E${rowIdx}`).alignment = { horizontal: 'right' };

    rowIdx += 1;
    sheet.mergeCells(`E${rowIdx}:F${rowIdx}`);
    sheet.getCell(`E${rowIdx}`).value = session.user.name || 'Administrator';
    sheet.getCell(`E${rowIdx}`).alignment = { horizontal: 'right' };
    sheet.getCell(`E${rowIdx}`).font = { bold: true, underline: true };

    rowIdx += 1;
    sheet.mergeCells(`E${rowIdx}:F${rowIdx}`);
    sheet.getCell(`E${rowIdx}`).value = 'Admin Narasa Badminton';
    sheet.getCell(`E${rowIdx}`).alignment = { horizontal: 'right' };

    const buffer = await workbook.xlsx.writeBuffer();

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': 'attachment; filename="laporan-booking.xlsx"',
      },
    });
  } catch (error) {
    console.error('Export Excel error:', error);
    return NextResponse.json({ error: 'Gagal export Excel.' }, { status: 500 });
  }
}
