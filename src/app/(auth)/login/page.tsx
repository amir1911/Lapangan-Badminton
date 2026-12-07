'use client';

import Link from 'next/link';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FormEvent, Suspense, useState } from 'react';
import './login.css';

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const registered = searchParams.get('registered') === '1';
  const callbackUrl = searchParams.get('callbackUrl');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await signIn('credentials', {
        redirect: false,
        email,
        password,
      });

      if (!res || res.error) {
        setError('Email atau password salah.');
        setLoading(false);
        return;
      }

      const sessionRes = await fetch('/api/auth/session');
      const sessionData = await sessionRes.json();

      if (sessionData?.user?.role === 'admin') {
        router.push('/admin');
      } else {
        router.push(callbackUrl || '/user/dashboard');
      }
      router.refresh();
    } catch {
      setError('Terjadi kesalahan saat masuk.');
      setLoading(false);
    }
  };

  return (
    <div className="login-page-root">
      <div
        className="bubble"
        style={{ width: 80, height: 80, left: '5%', animationDuration: '12s', animationDelay: '0s' }}
      />
      <div
        className="bubble"
        style={{ width: 50, height: 50, left: '15%', animationDuration: '9s', animationDelay: '2s' }}
      />
      <div
        className="bubble"
        style={{ width: 120, height: 120, left: '80%', animationDuration: '15s', animationDelay: '1s' }}
      />
      <div
        className="bubble"
        style={{ width: 40, height: 40, left: '70%', animationDuration: '10s', animationDelay: '4s' }}
      />
      <div
        className="bubble"
        style={{ width: 90, height: 90, left: '40%', animationDuration: '13s', animationDelay: '3s' }}
      />
      <div
        className="bubble"
        style={{ width: 60, height: 60, left: '90%', animationDuration: '11s', animationDelay: '0.5s' }}
      />

      <div className="login-wrapper">
        <div className="login-grid">
          <div className="left-side">
            <div className="brand-name-login">
              <img src="/images/narasa-logo.jpg" alt="Logo" style={{ background: '#fff', padding: 2 }} />
              Narasa Badminton
            </div>
            <h2>
              Selamat Datang
              <br />
              Kembali! 👋
            </h2>
            <p>
              Masuk ke akun Anda dan mulai
              <br />
              booking lapangan favorit Anda.
            </p>

            <img
              src="https://images.unsplash.com/photo-1626224583764-f87db24ac4ea"
              className="hero-img-login"
              alt="Badminton"
            />

            <div className="stat-badges">
              <div className="stat-badge">
                <div className="num">10+</div>
                <div className="lbl">Lapangan</div>
              </div>
              <div className="stat-badge" style={{ animationDelay: '0.1s' }}>
                <div className="num">500+</div>
                <div className="lbl">Member</div>
              </div>
              <div className="stat-badge" style={{ animationDelay: '0.2s' }}>
                <div className="num">24/7</div>
                <div className="lbl">Booking</div>
              </div>
            </div>
          </div>

          <div className="card-login">
            <Link href="/" className="btn-back-home">
              <i className="bi bi-arrow-left" /> Kembali
            </Link>
            <h4>Masuk</h4>
            <p className="subtitle">Masuk ke akun Anda untuk melanjutkan</p>

            {registered && (
              <div
                className="alert alert-success py-2 px-3 mb-3"
                style={{ fontSize: 13, borderRadius: 10 }}
              >
                Registrasi berhasil, silakan login.
              </div>
            )}

            {error && (
              <div
                className="alert alert-danger py-2 px-3 mb-3"
                style={{ fontSize: 13, borderRadius: 10 }}
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="login-form-label">Email</label>
                <div className="login-input-wrap">
                  <input
                    type="email"
                    name="email"
                    className="login-form-control"
                    placeholder="nama@email.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <span className="input-icon">✉</span>
                </div>
              </div>

              <div className="mb-1">
                <label className="login-form-label">Password</label>
                <div className="login-input-wrap">
                  <input
                    type={showPass ? 'text' : 'password'}
                    name="password"
                    id="passInput"
                    className="login-form-control"
                    placeholder="••••••••"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <span
                    className="input-icon"
                    onClick={() => setShowPass((v) => !v)}
                    style={{ userSelect: 'none' }}
                  >
                    👁
                  </span>
                </div>
              </div>

              <div className="remember-row">
                <label>
                  <input type="checkbox" name="remember" /> Ingat saya
                </label>
                <a href="#" className="lupa-link">
                  Lupa password?
                </a>
              </div>

              <button type="submit" className="btn-login" disabled={loading}>
                {loading ? 'Memproses...' : 'Masuk'}
              </button>
            </form>

            <div className="register-text">
              Belum punya akun? <Link href="/register">Daftar sekarang</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginFormContent />
    </Suspense>
  );
}
