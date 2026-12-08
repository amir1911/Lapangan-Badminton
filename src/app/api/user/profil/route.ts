import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { deleteUploadedImage, saveUploadedImage } from '@/lib/upload';

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = Number(session.user.id);
    const existing = await prisma.user.findUnique({ where: { id: userId } });
    if (!existing) {
      return NextResponse.json({ error: 'User tidak ditemukan' }, { status: 404 });
    }

    const formData = await request.formData();
    const name = String(formData.get('name') || '').trim();
    const phone = String(formData.get('phone') || '').trim() || null;
    const alamat = String(formData.get('alamat') || '').trim() || null;
    const photoFile = formData.get('photo');

    if (!name) {
      return NextResponse.json({ error: 'Nama wajib diisi.' }, { status: 422 });
    }

    let photoPath = existing.photo;
    if (photoFile instanceof File && photoFile.size > 0) {
      const saved = await saveUploadedImage(photoFile, 'profile');
      if (existing.photo) {
        await deleteUploadedImage(existing.photo, 'profile');
      }
      photoPath = saved;
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        name,
        phone,
        alamat,
        photo: photoPath,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        alamat: true,
        photo: true,
      },
    });

    return NextResponse.json({
      message: 'Profil berhasil diupdate',
      user: updated,
    });
  } catch (error: unknown) {
    console.error('Update profil error:', error);
    const message = error instanceof Error ? error.message : 'Gagal memperbarui profil.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
