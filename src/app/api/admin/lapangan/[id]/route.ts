import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { deleteUploadedImage, saveUploadedImage } from '@/lib/upload';

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id } = await context.params;
    const lapanganId = Number(id);
    const existing = await prisma.lapangan.findUnique({ where: { id: lapanganId } });
    if (!existing) {
      return NextResponse.json({ error: 'Lapangan tidak ditemukan' }, { status: 404 });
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

    let gambarPath = existing.gambar;
    if (gambarFile instanceof File && gambarFile.size > 0) {
      const saved = await saveUploadedImage(gambarFile, 'lapangan');
      if (existing.gambar) {
        await deleteUploadedImage(existing.gambar, 'lapangan');
      }
      gambarPath = saved;
    }

    const updated = await prisma.lapangan.update({
      where: { id: lapanganId },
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

    return NextResponse.json({ message: 'Data lapangan berhasil diubah', data: updated });
  } catch (error: unknown) {
    console.error('Update lapangan error:', error);
    const message = error instanceof Error ? error.message : 'Gagal mengubah lapangan.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id } = await context.params;
    const lapanganId = Number(id);
    const existing = await prisma.lapangan.findUnique({ where: { id: lapanganId } });
    if (!existing) {
      return NextResponse.json({ error: 'Lapangan tidak ditemukan' }, { status: 404 });
    }

    if (existing.gambar) {
      await deleteUploadedImage(existing.gambar, 'lapangan');
    }

    await prisma.lapangan.delete({ where: { id: lapanganId } });
    revalidateTag('lapangans', 'max');
    return NextResponse.json({ message: 'Data lapangan berhasil dihapus' });
  } catch (error) {
    console.error('Delete lapangan error:', error);
    return NextResponse.json({ error: 'Gagal menghapus lapangan.' }, { status: 500 });
  }
}
