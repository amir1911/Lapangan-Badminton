'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';

export function AdminSidebar() {
  const pathname = usePathname();

  const isExact = (path: string) => pathname === path;
  const isPrefix = (prefix: string) =>
    pathname === prefix || pathname.startsWith(prefix + '/');

  return (
    <div className="admin-sidebar">
      <div className="admin-brand-box">
        <div className="d-flex align-items-center gap-2">
          <span className="admin-brand-logo">
            <img src="/images/narasa-logo.jpg" alt="Logo Narasa Badminton" style={{ borderRadius: 8, background: '#fff', padding: 2 }} />
          </span>
          <div>
            <h6 className="fw-bold mb-0">Narasa Badminton</h6>
            <small className="text-muted">Admin Panel</small>
          </div>
        </div>
      </div>

      <Link
        href="/admin"
        className={`admin-menu-link ${isExact('/admin') ? 'active' : ''}`}
      >
        <i className="bi bi-grid" /> Dashboard
      </Link>

      <Link
        href="/admin/lapangan"
        className={`admin-menu-link ${isPrefix('/admin/lapangan') ? 'active' : ''}`}
      >
        <i className="bi bi-geo-alt" /> Kelola Lapangan
      </Link>

      <Link
        href="/admin/booking"
        className={`admin-menu-link ${isPrefix('/admin/booking') ? 'active' : ''}`}
      >
        <i className="bi bi-calendar-check" /> Kelola Booking
      </Link>

      <Link
        href="/admin/pembayaran"
        className={`admin-menu-link ${isPrefix('/admin/pembayaran') ? 'active' : ''}`}
      >
        <i className="bi bi-check2-circle" /> Verifikasi Pembayaran
      </Link>

      <Link
        href="/admin/promo"
        className={`admin-menu-link ${isPrefix('/admin/promo') ? 'active' : ''}`}
      >
        <i className="bi bi-gift" /> Promo &amp; Membership
      </Link>

      <Link
        href="/admin/laporan"
        className={`admin-menu-link ${isPrefix('/admin/laporan') ? 'active' : ''}`}
      >
        <i className="bi bi-file-earmark-text" /> Laporan
      </Link>

      <div className="admin-logout-box">
        <button
          type="button"
          className="admin-logout-btn"
          onClick={() => signOut({ callbackUrl: '/login' })}
        >
          <i className="bi bi-box-arrow-left" /> Keluar
        </button>
      </div>
    </div>
  );
}
