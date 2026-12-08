import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getUploadUrl } from '@/lib/upload';
import { UserSidebar } from '@/components/user/UserSidebar';
import './user-portal.css';

export const dynamic = 'force-dynamic';

export default async function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/login');
  }

  const user = await prisma.user.findUnique({
    where: { id: Number(session.user.id) },
    select: { name: true, photo: true },
  });

  const userName = user?.name || session.user.name || 'User';
  const userPhotoUrl = getUploadUrl(user?.photo ?? session.user.photo, 'profile');

  return (
    <div className="user-portal-body">
      <UserSidebar userName={userName} userPhotoUrl={userPhotoUrl} />
      <div className="user-content">{children}</div>
    </div>
  );
}
