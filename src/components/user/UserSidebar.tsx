'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { useState } from 'react';

interface UserSidebarProps {
  userName: string;
  userPhotoUrl: string | null;
}

export function UserSidebar({ userName, userPhotoUrl }: UserSidebarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (prefix: string) =>
    pathname === prefix || pathname.startsWith(prefix + '/');

  return (
    <>
      {open && (
        <div
          className="user-backdrop d-md-none"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile Topbar */}
      <header className="user-mobile-topbar">
        <div className="d-flex align-items-center gap-2 min-w-0">
          <button
            type="button"
            className="user-hamburger-btn"
            onClick={() => setOpen(true)}
            aria-label="Buka Menu"
          >
            <i className="bi bi-list" />
          </button>
          <h6 className="fw-bold mb-0 text-truncate">Narasa Badminton</h6>
        </div>

        <div className="d-flex align-items-center gap-2 flex-shrink-0">
          {userPhotoUrl ? (
            <img src={userPhotoUrl} className="avatar-mini" alt={userName} />
          ) : (
            <div className="avatar-default">{userName.slice(0, 1).toUpperCase()}</div>
          )}
        </div>
      </header>

      <aside className={`user-sidebar ${open ? 'open' : ''}`}>
        <div className="user-brand-box">
          <div className="d-flex align-items-center gap-2 min-w-0">
            <span className="user-brand-logo">
              <img
                src="/images/narasa-logo.jpg"
                alt="Logo Narasa Badminton"
                style={{ borderRadius: 8, background: '#fff', padding: 2 }}
              />
            </span>
            <div className="user-brand-text">
              <h6 className="fw-bold mb-0">Narasa Badminton</h6>
              <small className="text-muted">User Portal</small>
            </div>
          </div>

          <button
            type="button"
            className="user-drawer-close"
            onClick={() => setOpen(false)}
            aria-label="Tutup Menu"
          >
            <i className="bi bi-x-lg" />
          </button>
        </div>

        <div className="user-mini d-flex align-items-center gap-2">
          {userPhotoUrl ? (
            <img src={userPhotoUrl} className="avatar-mini" alt={userName} />
          ) : (
            <div className="avatar-default">{userName.slice(0, 1).toUpperCase()}</div>
          )}
          <div className="user-mini-text min-w-0">
            <small className="fw-bold d-block text-truncate">{userName}</small>
            <small className="text-muted">User</small>
          </div>
        </div>

        <nav className="user-nav-list">
          <Link
            href="/user/dashboard"
            title="Dashboard"
            className={`user-menu-link ${isActive('/user/dashboard') ? 'active' : ''}`}
            onClick={() => setOpen(false)}
          >
            <i className="bi bi-grid" />
            <span className="user-menu-label">Dashboard</span>
          </Link>

          <Link
            href="/user/lapangan"
            title="Booking Lapangan"
            className={`user-menu-link ${
              isActive('/user/lapangan') || isActive('/user/booking') ? 'active' : ''
            }`}
            onClick={() => setOpen(false)}
          >
            <i className="bi bi-geo-alt" />
            <span className="user-menu-label">Booking Lapangan</span>
          </Link>

          <Link
            href="/user/riwayat"
            title="Riwayat Booking"
            className={`user-menu-link ${isActive('/user/riwayat') ? 'active' : ''}`}
            onClick={() => setOpen(false)}
          >
            <i className="bi bi-clock-history" />
            <span className="user-menu-label">Riwayat Booking</span>
          </Link>

          <Link
            href="/user/profil"
            title="Profil Saya"
            className={`user-menu-link ${isActive('/user/profil') ? 'active' : ''}`}
            onClick={() => setOpen(false)}
          >
            <i className="bi bi-person" />
            <span className="user-menu-label">Profil Saya</span>
          </Link>
        </nav>

        <div className="user-logout-box">
          <button
            type="button"
            title="Keluar"
            className="user-logout-btn"
            onClick={() => signOut({ callbackUrl: '/login' })}
          >
            <i className="bi bi-box-arrow-left" />
            <span className="user-menu-label">Keluar</span>
          </button>
        </div>
      </aside>
    </>
  );
}
