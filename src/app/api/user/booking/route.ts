import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getJakartaNow } from '@/lib/date';
import { deleteUploadedImage, saveUploadedFile } from '@/lib/upload';

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const lapanganId = Number(formData.get('lapangan_id'));
    const durasi = Number(formData.get('durasi'));
    const totalHarga = Number(formData.get('total_harga'));
    const metodePembayaran = String(formData.get('metode_pembayaran') || '').trim();
    const buktiFile = formData.get('bukti_pembayaran');

    if (!lapanganId || ![1, 2, 3].includes(durasi) || !metodePembayaran || Number.isNaN(totalHarga)) {
      return NextResponse.json(
        { error: 'Data booking tidak lengkap atau tidak valid.' },
        { status: 422 }
      );
    }

    if (!(buktiFile instanceof File) || buktiFile.size === 0) {
      return NextResponse.json(
        { error: 'Bukti pembayaran wajib diunggah.' },
        { status: 422 }
      );
    }

    // Jam operasional (06:00 - 22:00 Asia/Jakarta)
    const { dateStr, timeStr, hourNum, minuteNum, secondNum } = getJakartaNow();
    const jamBuka = 6;
    const jamTutup = 22;

    if (hourNum < jamBuka || hourNum >= jamTutup) {
      return NextResponse.json(
        { error: 'Booking hanya bisa dilakukan pada jam operasional (06:00 - 22:00).' },
        { status: 422 }
      );
    }

    const endHour = hourNum + durasi;
    const endMinutesTotal = endHour * 3600 + minuteNum * 60 + secondNum;
    const closingSecondsTotal = jamTutup * 3600;

    if (endMinutesTotal > closingSecondsTotal) {
      return NextResponse.json(
        { error: 'Durasi booking melebihi jam tutup (22:00). Silakan pilih durasi yang lebih pendek.' },
        { status: 422 }
      );
    }

    const jamMulai = timeStr;
    const jamSelesai = `${String(endHour).padStart(2, '0')}:${String(minuteNum).padStart(2, '0')}:${String(secondNum).padStart(2, '0')}`;

    // Upload bukti pembayaran ke Supabase Storage (private bucket)
    const buktiPath = await saveUploadedFile(buktiFile, 'bukti_pembayaran');

    const userId = Number(session.user.id);
    const userName = session.user.name || 'Customer';
    const userEmail = session.user.email || null;

    // Transaction to prevent race-condition double booking
    let result;
    try {
      result = await prisma.$transaction(async (tx) => {
        const overlap = await tx.booking.findFirst({
          where: {
            lapanganId,
            tanggal: dateStr,
            status: { in: ['Pending', 'Terkonfirmasi'] },
            jamMulai: { lt: jamSelesai },
            jamSelesai: { gt: jamMulai },
          },
        });

        if (overlap) {
          return { error: 'Lapangan sudah dibooking pada jam tersebut. Silakan coba jam lain.' };
        }

        const booking = await tx.booking.create({
          data: {
            userId,
            kodeBooking: `BK-${Math.floor(Date.now() / 1000)}`,
            namaCustomer: userName,
            email: userEmail,
            lapanganId,
            tanggal: dateStr,
            jamMulai,
            jamSelesai,
            totalHarga: Math.round(totalHarga),
            status: 'Pending',
          },
        });

        await tx.pembayaran.create({
          data: {
            bookingId: booking.id,
            namaPengirim: userName,
            metodePembayaran,
            jumlahBayar: Math.round(totalHarga),
            buktiPembayaran: buktiPath,
            status: 'Pending',
          },
        });

        return { booking };
      });
    } catch (txError) {
      await deleteUploadedImage(buktiPath, 'bukti_pembayaran');
      throw txError;
    }

    if ('error' in result) {
      await deleteUploadedImage(buktiPath, 'bukti_pembayaran');
      return NextResponse.json({ error: result.error }, { status: 409 });
    }

    return NextResponse.json(
      {
        message: 'Booking berhasil dikirim, menunggu verifikasi admin.',
        booking: result.booking,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error('Store user booking error:', error);
    const message = error instanceof Error ? error.message : 'Terjadi kesalahan saat memproses booking.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
