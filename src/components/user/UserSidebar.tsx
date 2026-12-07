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
      <button
        type="button"
        className="mobile-nav-toggle"
        onClick={() => setOpen((v) => !v)}
        aria-label="Toggle Menu"
      >
        <i className={`bi ${open ? 'bi-x-lg' : 'bi-list'}`} />
        <span>Menu</span>
      </button>

      <div className={`user-sidebar ${open ? 'open' : ''}`}>
        <div className="user-brand-box">
          <div className="d-flex align-items-center gap-2">
            <span className="user-brand-logo">
              <img src="/images/narasa-logo.jpg" alt="Logo Narasa Badminton" style={{ borderRadius: 8, background: '#fff', padding: 2 }} />
            </span>
            <div>
              <h6 className="fw-bold mb-0">Narasa Badminton</h6>
              <small className="text-muted">User Portal</small>
            </div>
          </div>
        </div>

        <div className="user-mini d-flex align-items-center gap-2">
          {userPhotoUrl ? (
            <img src={userPhotoUrl} className="avatar-mini" alt={userName} />
          ) : (
            <div className="avatar-default">
              {userName.slice(0, 1).toUpperCase()}
            </div>
          )}
          <div>
            <small className="fw-bold d-block">{userName}</small>
            <small className="text-muted">User</small>
          </div>
        </div>

        <Link
          href="/user/dashboard"
          className={`user-menu-link ${isActive('/user/dashboard') ? 'active' : ''}`}
          onClick={() => setOpen(false)}
        >
          <i className="bi bi-grid" /> Dashboard
        </Link>

        <Link
          href="/user/lapangan"
          className={`user-menu-link ${
            isActive('/user/lapangan') || isActive('/user/booking') ? 'active' : ''
          }`}
          onClick={() => setOpen(false)}
        >
          <i className="bi bi-geo-alt" /> Booking Lapangan
        </Link>

        <Link
          href="/user/riwayat"
          className={`user-menu-link ${isActive('/user/riwayat') ? 'active' : ''}`}
          onClick={() => setOpen(false)}
        >
          <i className="bi bi-clock-history" /> Riwayat Booking
        </Link>

        <Link
          href="/user/profil"
          className={`user-menu-link ${isActive('/user/profil') ? 'active' : ''}`}
          onClick={() => setOpen(false)}
        >
          <i className="bi bi-person" /> Profil Saya
        </Link>

        <div className="user-logout-box">
          <button
            type="button"
            className="user-logout-btn"
            onClick={() => signOut({ callbackUrl: '/login' })}
          >
            <i className="bi bi-box-arrow-left" /> Keluar
          </button>
        </div>
      </div>
    </>
  );
}
