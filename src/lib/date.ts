import { prisma } from './prisma';

export function getJakartaNow() {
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
  const dateStr = `${map.year}-${map.month}-${map.day}`;
  const timeStr = `${hour}:${map.minute}:${map.second}`;

  return {
    dateStr,
    timeStr,
    hourNum: Number(hour),
    minuteNum: Number(map.minute),
    secondNum: Number(map.second),
    yearNum: Number(map.year),
    monthNum: Number(map.month),
    dayNum: Number(map.day),
  };
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID').format(amount);
}

/**
 * Automatically transition confirmed bookings whose end time has passed (Asia/Jakarta) to 'Selesai'
 * in a single atomic query.
 */
export async function updateBookingSelesai(userId?: number) {
  const { dateStr, timeStr } = getJakartaNow();

  await prisma.booking.updateMany({
    where: {
      status: 'Terkonfirmasi',
      ...(userId ? { userId } : {}),
      OR: [
        { tanggal: { lt: dateStr } },
        {
          tanggal: dateStr,
          jamSelesai: { lte: timeStr },
        },
      ],
    },
    data: { status: 'Selesai' },
  });
}
