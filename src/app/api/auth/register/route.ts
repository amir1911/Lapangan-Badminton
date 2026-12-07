import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const phone = typeof body.no_telepon === 'string' ? body.no_telepon.trim() : (typeof body.phone === 'string' ? body.phone.trim() : null);
    const password = typeof body.password === 'string' ? body.password : '';
    const passwordConfirmation = typeof body.password_confirmation === 'string' ? body.password_confirmation : '';

    if (!name) {
      return NextResponse.json({ error: 'Nama wajib diisi.' }, { status: 422 });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Format email tidak valid.' }, { status: 422 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: 'Password minimal 6 karakter.' }, { status: 422 });
    }
    if (password !== passwordConfirmation) {
      return NextResponse.json({ error: 'Konfirmasi password tidak cocok.' }, { status: 422 });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: 'Email ini sudah terdaftar. Silakan gunakan email lain.' },
        { status: 422 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await prisma.user.create({
      data: {
        name,
        email,
        phone: phone || null,
        password: hashedPassword,
        role: 'user',
      },
    });

    return NextResponse.json(
      { message: 'Registrasi berhasil, silakan login.' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat registrasi.' },
      { status: 500 }
    );
  }
}
