import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { HomeClient } from '@/components/HomeClient';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const session = await getServerSession(authOptions);
  return <HomeClient isLoggedIn={Boolean(session?.user)} />;
}
