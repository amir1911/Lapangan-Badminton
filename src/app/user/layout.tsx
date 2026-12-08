import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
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

  const userName = session.user.name || 'User';
  const userPhotoUrl = getUploadUrl(session.user.photo, 'profile');

  return (
    <div className="user-portal-body">
      <UserSidebar userName={userName} userPhotoUrl={userPhotoUrl} />
      <div className="user-content">{children}</div>
    </div>
  );
}
