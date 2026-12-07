import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import './admin-portal.css';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/login');
  }
  if (session.user.role !== 'admin') {
    redirect('/user/dashboard');
  }

  return (
    <div className="admin-portal-body">
      <AdminSidebar />
      <div className="admin-content-wrapper">
        <div className="admin-topbar">
          <h6 className="fw-bold mb-0">Admin Panel</h6>
          <div
            className="d-flex align-items-center gap-2 px-3 py-2 rounded-pill"
            style={{ background: '#eafff4' }}
          >
            <span className="badge rounded-circle bg-success">A</span>
            <small>{session.user.name || 'Admin'}</small>
          </div>
        </div>
        <main className="admin-main-content">{children}</main>
      </div>
    </div>
  );
}
