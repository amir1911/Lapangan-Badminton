import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { saveUploadedImage } from '@/lib/upload';

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const formData = await request.formData();
    const namaLapangan = String(formData.get('nama_lapangan') || '').trim();
    const tipe = String(formData.get('tipe') || '').trim() || null;
    const hargaPerJam = Number(formData.get('harga_per_jam'));
    const kapasitasRaw = formData.get('kapasitas');
    const kapasitas = kapasitasRaw ? Number(kapasitasRaw) : null;
    const fasilitas = String(formData.get('fasilitas') || '').trim() || null;
    const status = String(formData.get('status') || 'Aktif').trim();
    const gambarFile = formData.get('gambar');

    if (!namaLapangan || Number.isNaN(hargaPerJam) || hargaPerJam <= 0) {
      return NextResponse.json(
        { error: 'Nama lapangan dan harga per jam wajib valid.' },
        { status: 422 }
      );
    }

    let gambarPath: string | null = null;
    if (gambarFile instanceof File && gambarFile.size > 0) {
      gambarPath = await saveUploadedImage(gambarFile, 'lapangan');
    }

    const created = await prisma.lapangan.create({
      data: {
        namaLapangan,
        tipe,
        hargaPerJam,
        kapasitas,
        fasilitas,
        status: status === 'Maintenance' ? 'Maintenance' : 'Aktif',
        gambar: gambarPath,
      },
    });

    revalidateTag('lapangans', 'max');

    return NextResponse.json(
      { message: 'Data lapangan berhasil ditambahkan', data: created },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error('Create lapangan error:', error);
    const message = error instanceof Error ? error.message : 'Gagal menambah lapangan.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
