'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useMemo, useState } from 'react';
import './register.css';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [noTelepon, setNoTelepon] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [showCpwd, setShowCpwd] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const sparks = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        left: `${((i * 19) % 100).toFixed(1)}%`,
        size: 2 + (i % 3),
        opacity: 0.25 + (i % 5) * 0.1,
        duration: `${8 + (i % 10)}s`,
        delay: `${i % 7}s`,
      })),
    []
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          no_telepon: noTelepon,
          password,
          password_confirmation: passwordConfirmation,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Terjadi kesalahan saat mendaftar.');
        setLoading(false);
        return;
      }

      router.push('/login?registered=1');
    } catch {
      setError('Gagal terhubung ke server.');
      setLoading(false);
    }
  };

  return (
    <div className="register-page-root">
      <div className="bg-canvas">
        <div className="blob blob-1" />
        <div className="blob blob-2" />
        <div className="blob blob-3" />
        <div className="blob blob-4" />
      </div>

      <div className="sparks" id="sparks">
        {sparks.map((s, idx) => (
          <div
            key={idx}
            className="spark"
            style={{
              left: s.left,
              bottom: -10,
              width: s.size,
              height: s.size,
              opacity: s.opacity,
              animationDuration: s.duration,
              animationDelay: s.delay,
            }}
          />
        ))}
      </div>

      <div className="wave-wrap">
        <svg viewBox="0 0 1440 80" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" height="80">
          <g className="wave-1">
            <path
              d="M0,40 C180,80 360,0 540,40 C720,80 900,0 1080,40 C1260,80 1440,0 1440,40 L1440,80 L0,80 Z M1440,40 C1620,80 1800,0 1980,40 C2160,80 2340,0 2520,40 C2700,80 2880,0 2880,40 L2880,80 L1440,80 Z"
              fill="rgba(0,0,0,0.08)"
            />
          </g>
          <g className="wave-2">
            <path
              d="M0,55 C240,20 480,70 720,45 C960,20 1200,65 1440,50 L1440,80 L0,80 Z M1440,55 C1680,20 1920,70 2160,45 C2400,20 2640,65 2880,50 L2880,80 L1440,80 Z"
              fill="rgba(255,255,255,0.06)"
            />
          </g>
        </svg>
      </div>

      <div className="container page-wrapper">
        <div className="row align-items-center w-100 g-5">
          <div className="col-lg-6 left-col">
            <div className="brand-wrap">
              <div className="brand-logo-reg">
                <img src="/images/narasa-logo.jpg" alt="Narasa Badminton Logo" style={{ background: '#fff', padding: 2 }} />
              </div>
              <span className="brand-name-reg">Narasa Badminton</span>
            </div>

            <h1 className="hero-title-reg">
              Daftar &amp; Nikmati
              <br />
              <span>Kemudahan Booking</span>
              <br />
              Lapangan Badminton 🏸
            </h1>

            <p className="hero-sub-reg">
              Buat akun baru dan mulai pesan lapangan favoritmu dengan cepat, aman, dan
              praktis kapan saja.
            </p>

            <div className="photo-card-reg">
              <img
                src="https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=700&q=80"
                alt="Badminton court"
              />
              <div className="photo-overlay-reg" />
              <span className="photo-badge-reg">
                <i className="bi bi-geo-alt-fill me-1" />
                Lapangan Tersedia
              </span>
            </div>

            <div className="stats-strip">
              <div className="stat-pill">
                <i className="bi bi-geo-alt-fill stat-icon" />
                <span className="stat-num">10+</span>
                <span className="stat-lbl">Lapangan</span>
              </div>
              <div className="stat-pill">
                <i className="bi bi-people-fill stat-icon" />
                <span className="stat-num">500+</span>
                <span className="stat-lbl">Member</span>
              </div>
              <div className="stat-pill">
                <i className="bi bi-clock-fill stat-icon" />
                <span className="stat-num">24/7</span>
                <span className="stat-lbl">Booking</span>
              </div>
            </div>
          </div>

          <div className="col-lg-5 offset-lg-1">
            <div className="form-card-reg">
              <Link href="/" className="btn-back-home-reg">
                <i className="bi bi-arrow-left" /> Kembali
              </Link>
              <h3>Buat Akun Baru</h3>
              <p className="sub">Lengkapi data di bawah untuk mendaftar</p>

              {error && (
                <div className="alert-custom">
                  <i className="bi bi-exclamation-circle me-1" />
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="field-label">Nama Lengkap</label>
                  <div className="reg-input-wrap">
                    <i className="bi bi-person icon" />
                    <input
                      type="text"
                      name="name"
                      placeholder="Masukkan nama lengkap"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="field-label">Email</label>
                  <div className="reg-input-wrap">
                    <i className="bi bi-envelope icon" />
                    <input
                      type="email"
                      name="email"
                      placeholder="nama@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="field-label">Nomor Telepon</label>
                  <div className="reg-input-wrap">
                    <i className="bi bi-telephone icon" />
                    <input
                      type="text"
                      name="no_telepon"
                      placeholder="08xxxxxxxxxx"
                      value={noTelepon}
                      onChange={(e) => setNoTelepon(e.target.value)}
                    />
                  </div>
                </div>

                <div className="two-col mb-3">
                  <div>
                    <label className="field-label">Password</label>
                    <div className="reg-input-wrap">
                      <i className="bi bi-lock icon" />
                      <input
                        type={showPwd ? 'text' : 'password'}
                        name="password"
                        placeholder="Min. 6 karakter"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        className="toggle-pass"
                        onClick={() => setShowPwd((v) => !v)}
                      >
                        <i className={`bi ${showPwd ? 'bi-eye-slash' : 'bi-eye'}`} />
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="field-label">Konfirmasi</label>
                    <div className="reg-input-wrap">
                      <i className="bi bi-lock-fill icon" />
                      <input
                        type={showCpwd ? 'text' : 'password'}
                        name="password_confirmation"
                        placeholder="Ulangi password"
                        value={passwordConfirmation}
                        onChange={(e) => setPasswordConfirmation(e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        className="toggle-pass"
                        onClick={() => setShowCpwd((v) => !v)}
                      >
                        <i className={`bi ${showCpwd ? 'bi-eye-slash' : 'bi-eye'}`} />
                      </button>
                    </div>
                  </div>
                </div>

                <button type="submit" className="btn-daftar mt-1" disabled={loading}>
                  {loading ? 'Mendaftar...' : 'Daftar Sekarang'}
                  <i className="bi bi-arrow-right" />
                </button>
              </form>

              <div className="divider-reg">atau</div>

              <div className="login-link-wrap">
                Sudah punya akun? <Link href="/login">Masuk sekarang</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
