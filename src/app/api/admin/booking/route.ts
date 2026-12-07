import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const lapanganId = Number(body.lapangan_id);
    const tanggal = String(body.tanggal || '').trim();
    const rawMulai = String(body.jam_mulai || '').trim();
    const rawSelesai = String(body.jam_selesai || '').trim();
    const totalHarga = Number(body.total_harga);
    const namaCustomer = String(body.nama_customer || '').trim();
    const email = String(body.email || '').trim();
    const status = String(body.status || 'Pending').trim();

    if (!lapanganId || !tanggal || !rawMulai || !rawSelesai || Number.isNaN(totalHarga) || !namaCustomer || !email) {
      return NextResponse.json({ error: 'Semua field wajib diisi.' }, { status: 422 });
    }

    const jamMulai = rawMulai.length === 5 ? `${rawMulai}:00` : rawMulai;
    const jamSelesai = rawSelesai.length === 5 ? `${rawSelesai}:00` : rawSelesai;

    if (jamMulai >= jamSelesai) {
      return NextResponse.json(
        { error: 'Jam mulai harus lebih awal dari jam selesai.' },
        { status: 422 }
      );
    }

    const overlap = await prisma.booking.findFirst({
      where: {
        lapanganId,
        tanggal,
        status: { in: ['Pending', 'Terkonfirmasi'] },
        jamMulai: { lt: jamSelesai },
        jamSelesai: { gt: jamMulai },
      },
    });

    if (overlap) {
      return NextResponse.json(
        { error: 'Lapangan sudah dibooking pada jam tersebut. Silakan pilih jam lain.' },
        { status: 409 }
      );
    }

    const created = await prisma.booking.create({
      data: {
        userId: Number(session.user.id),
        kodeBooking: `BK-${Math.floor(Date.now() / 1000)}`,
        namaCustomer,
        email,
        lapanganId,
        tanggal,
        jamMulai,
        jamSelesai,
        totalHarga: Math.round(totalHarga),
        status,
      },
    });

    return NextResponse.json(
      { message: 'Booking berhasil ditambahkan', data: created },
      { status: 201 }
    );
  } catch (error) {
    console.error('Admin create booking error:', error);
    return NextResponse.json({ error: 'Gagal menambah booking.' }, { status: 500 });
  }
}
