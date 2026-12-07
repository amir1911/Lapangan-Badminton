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
 * Automatically transition confirmed bookings whose end time has passed (Asia/Jakarta) to 'Selesai'.
 */
export async function updateBookingSelesai() {
  const { dateStr, timeStr } = getJakartaNow();
  const confirmed = await prisma.booking.findMany({
    where: { status: 'Terkonfirmasi' },
    select: { id: true, tanggal: true, jamSelesai: true },
  });

  const toComplete = confirmed
    .filter((b) => {
      if (b.tanggal < dateStr) return true;
      if (b.tanggal === dateStr && b.jamSelesai <= timeStr) return true;
      return false;
    })
    .map((b) => b.id);

  if (toComplete.length > 0) {
    await prisma.booking.updateMany({
      where: { id: { in: toComplete } },
      data: { status: 'Selesai' },
    });
  }
}
