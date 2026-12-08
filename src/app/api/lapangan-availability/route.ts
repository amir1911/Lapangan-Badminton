import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUploadUrl } from '@/lib/upload';

function getJakartaNow() {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const map: Record<string, string> = {};
  for (const p of parts) {
    map[p.type] = p.value;
  }

  const hour = map.hour === '24' ? '00' : map.hour;
  const serverDate = `${map.year}-${map.month}-${map.day}`;
  const serverTime = `${hour}:${map.minute}:${map.second}`;
  return { serverDate, serverTime };
}

export async function GET() {
  try {
    const { serverDate, serverTime } = getJakartaNow();

    const lapangans = await prisma.lapangan.findMany({
      where: { status: 'Aktif' },
      select: {
        id: true,
        namaLapangan: true,
        tipe: true,
        hargaPerJam: true,
        kapasitas: true,
        fasilitas: true,
        gambar: true,
        bookings: {
          where: {
            tanggal: serverDate,
            status: { in: ['Pending', 'Terkonfirmasi'] },
          },
          select: {
            id: true,
            jamMulai: true,
            jamSelesai: true,
            status: true,
          },
          orderBy: { jamMulai: 'asc' },
        },
      },
    });

    const mapped = lapangans.map((lap) => {
      const bookingsToday = lap.bookings.map((b) => {
        const sedangDigunakan =
          b.status === 'Terkonfirmasi' &&
          b.jamMulai <= serverTime &&
          b.jamSelesai > serverTime;

        return {
          id: b.id,
          jam_mulai: b.jamMulai.slice(0, 5),
          jam_selesai: b.jamSelesai.slice(0, 5),
          status: b.status,
          sedang_digunakan: sedangDigunakan,
        };
      });

      const hasActiveNow = bookingsToday.some((b) => b.sedang_digunakan);
      const hasAnyBooking = bookingsToday.length > 0;

      let statusRealtime = 'Tersedia';
      if (hasActiveNow) {
        statusRealtime = 'Sedang Digunakan';
      } else if (hasAnyBooking) {
        statusRealtime = 'Ada Booking';
      }

      const gambarUrl = getUploadUrl(lap.gambar, 'lapangan');

      return {
        id: lap.id,
        nama_lapangan: lap.namaLapangan,
        tipe: lap.tipe,
        harga_per_jam: lap.hargaPerJam,
        kapasitas: lap.kapasitas,
        fasilitas: lap.fasilitas,
        gambar: gambarUrl,
        status_realtime: statusRealtime,
        bookings_today: bookingsToday,
      };
    });

    return NextResponse.json({
      server_time: serverTime,
      server_date: serverDate,
      lapangans: mapped,
    });
  } catch (error) {
    console.error('Availability API error:', error);
    return NextResponse.json(
      { error: 'Gagal memuat ketersediaan lapangan.' },
      { status: 500 }
    );
  }
}
