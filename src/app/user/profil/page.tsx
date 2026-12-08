import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getJakartaNow } from '@/lib/date';
import { getUploadUrl } from '@/lib/upload';
import { UserProfilClient } from '@/components/user/UserProfilClient';

export const dynamic = 'force-dynamic';

export default async function UserProfilPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect('/login');

  const userId = Number(session.user.id);
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) redirect('/login');

  const { yearNum, monthNum } = getJakartaNow();
  const monthPrefix = `${yearNum}-${String(monthNum).padStart(2, '0')}`;

  const [totalBooking, bookingBulanIni] = await Promise.all([
    prisma.booking.count({ where: { userId } }),
    prisma.booking.count({
      where: {
        userId,
        tanggal: { startsWith: monthPrefix },
      },
    }),
  ]);

  return (
    <UserProfilClient
      user={{
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        alamat: user.alamat || '',
        photoUrl: getUploadUrl(user.photo, 'profile'),
      }}
      totalBooking={totalBooking}
      bookingBulanIni={bookingBulanIni}
    />
  );
}
