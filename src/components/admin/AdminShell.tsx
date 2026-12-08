'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { useState } from 'react';

interface AdminShellProps {
  adminName: string;
  children: React.ReactNode;
}

const ADMIN_MENU = [
  { href: '/admin', label: 'Dashboard', icon: 'bi-grid', exact: true },
  { href: '/admin/lapangan', label: 'Kelola Lapangan', icon: 'bi-geo-alt', exact: false },
  { href: '/admin/booking', label: 'Kelola Booking', icon: 'bi-calendar-check', exact: false },
  { href: '/admin/pembayaran', label: 'Verifikasi Pembayaran', icon: 'bi-check2-circle', exact: false },
  { href: '/admin/promo', label: 'Promo & Membership', icon: 'bi-gift', exact: false },
  { href: '/admin/laporan', label: 'Laporan', icon: 'bi-file-earmark-text', exact: false },
];

export function AdminShell({ adminName, children }: AdminShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [tabletCollapsed, setTabletCollapsed] = useState(true);

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(href + '/');

  return (
    <div className="admin-portal-body">
      {mobileOpen && (
        <div
          className="admin-backdrop d-md-none"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`admin-sidebar ${mobileOpen ? 'mobile-open' : ''} ${
          tabletCollapsed ? 'tablet-collapsed' : ''
        }`}
      >
        <div className="admin-brand-box">
          <div className="d-flex align-items-center gap-2 min-w-0">
            <span className="admin-brand-logo">
              <img
                src="/images/narasa-logo.jpg"
                alt="Logo Narasa Badminton"
                style={{ borderRadius: 8, background: '#fff', padding: 2 }}
              />
            </span>
            <div className="admin-brand-text">
              <h6 className="fw-bold mb-0">Narasa Badminton</h6>
              <small className="text-muted">Admin Panel</small>
            </div>
          </div>

          <button
            type="button"
            className="admin-drawer-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Tutup Menu"
          >
            <i className="bi bi-x-lg" />
          </button>
        </div>

        <nav className="admin-nav-list">
          {ADMIN_MENU.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              className={`admin-menu-link ${isActive(item.href, item.exact) ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              <i className={`bi ${item.icon}`} />
              <span className="admin-menu-label">{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="admin-logout-box">
          <button
            type="button"
            title="Keluar"
            className="admin-logout-btn"
            onClick={() => signOut({ callbackUrl: '/login' })}
          >
            <i className="bi bi-box-arrow-left" />
            <span className="admin-menu-label">Keluar</span>
          </button>
        </div>
      </aside>

      <div className={`admin-content-wrapper ${tabletCollapsed ? 'tablet-collapsed' : ''}`}>
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="admin-hamburger-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka Menu Admin"
            >
              <i className="bi bi-list" />
            </button>

            <button
              type="button"
              className="admin-tablet-toggle"
              onClick={() => setTabletCollapsed((v) => !v)}
              aria-label="Toggle Sidebar"
              title="Buka/Tutup Sidebar"
            >
              <i className={`bi ${tabletCollapsed ? 'bi-layout-sidebar' : 'bi-layout-sidebar-inset'}`} />
            </button>

            <h6 className="admin-topbar-title">Admin Panel</h6>
          </div>

          <div
            className="d-flex align-items-center gap-2 px-3 py-1 rounded-pill flex-shrink-0"
            style={{ background: '#eafff4' }}
          >
            <span className="badge rounded-circle bg-success">A</span>
            <small className="fw-semibold text-dark">{adminName}</small>
          </div>
        </header>

        <main className="admin-main-content">{children}</main>
      </div>
    </div>
  );
}
