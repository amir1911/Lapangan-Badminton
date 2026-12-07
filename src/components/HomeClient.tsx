'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { VENUE_INFO } from '@/data/venue';
import '../app/home.css';

interface BookingToday {
  id: number;
  jam_mulai: string;
  jam_selesai: string;
  status: string;
  sedang_digunakan: boolean;
}

interface LapanganAvailability {
  id: number;
  nama_lapangan: string;
  tipe: string | null;
  harga_per_jam: number;
  kapasitas: number | null;
  fasilitas: string | null;
  gambar: string | null;
  status_realtime: 'Sedang Digunakan' | 'Ada Booking' | 'Tersedia';
  bookings_today: BookingToday[];
}

const SLIDES = [
  {
    img: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?q=80&w=1600&auto=format&fit=crop',
    tagIcon: 'bi-star-fill',
    tag: 'Narasa Badminton Hall · Indralaya',
    titleTop: 'MAIN',
    titleAccent: 'BADMINTON',
    titleBottom: 'TANPA RIBET',
    desc: 'Tinggalkan cara lama. Temukan lapangan badminton, cek jadwal, dan booking dengan mudah.',
    primaryText: 'Mulai Booking',
    primaryIcon: 'bi-arrow-right',
    primaryHref: '/register',
    secondaryText: 'Pelajari Fitur',
    secondaryIcon: 'bi-play-circle-fill',
    secondaryHref: '#features',
  },
  {
    img: '/images/slide2.jpg',
    tagIcon: 'bi-lightning-fill',
    tag: 'Jadwal Real-Time',
    titleTop: 'JADWAL MAIN',
    titleAccent: 'LEBIH',
    titleBottom: 'MUDAH',
    desc: 'Temukan waktu bermain yang sesuai dengan jadwalmu dan pesan lapangan dengan praktis.',
    primaryText: 'Cek Ketersediaan',
    primaryIcon: 'bi-calendar-check',
    primaryHref: '#availability',
    secondaryText: 'Cara Kerja',
    secondaryIcon: '',
    secondaryHref: '#how',
  },
  {
    img: '/images/slide3.jpg',
    tagIcon: 'bi-people-fill',
    tag: 'Latihan & Pertandingan',
    titleTop: 'SAATNYA',
    titleAccent: 'MAIN',
    titleBottom: 'BERSAMA',
    desc: 'Ajak temanmu, tentukan jadwal, dan nikmati permainan badminton bersama.',
    primaryText: 'Booking Sekarang',
    primaryIcon: 'bi-arrow-right',
    primaryHref: '/register',
    secondaryText: 'Lihat Testimoni',
    secondaryIcon: '',
    secondaryHref: '#testi',
  },
  {
    img: '/images/slide4.jpg',
    tagIcon: 'bi-geo-alt-fill',
    tag: 'Indralaya · Ogan Ilir',
    titleTop: 'NARASA',
    titleAccent: 'BADMINTON',
    titleBottom: 'HALL',
    desc: 'Venue olahraga bulutangkis di Indralaya, Kabupaten Ogan Ilir. Cek jadwal kosong dan pesan lapangan sekarang.',
    primaryText: 'Gabung Sekarang',
    primaryIcon: 'bi-person-plus',
    primaryHref: '/register',
    secondaryText: 'Lokasi Venue',
    secondaryIcon: '',
    secondaryHref: '#contact',
  },
];

const MARQUEE_ITEMS = [
  'NARASA BADMINTON HALL',
  'BOOKING LAPANGAN LEBIH MUDAH',
  'MAIN BADMINTON DI INDRALAYA',
  'CEK JADWAL SECARA REAL-TIME',
  'PILIH WAKTU BERMAINMU',
  'BADMINTON LEBIH PRAKTIS',
];

const HARI_NAMA = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BULAN_NAMA = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export function HomeClient({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [stuck, setStuck] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [prevSlide, setPrevSlide] = useState<number | null>(null);
  const [progKey, setProgKey] = useState(0);

  const [clock, setClock] = useState({
    h1: '0',
    h2: '0',
    m1: '0',
    m2: '0',
    s1: '0',
    s2: '0',
    date: 'Memuat...',
  });

  const [loadingAvail, setLoadingAvail] = useState(true);
  const [lapangans, setLapangans] = useState<LapanganAvailability[]>([]);
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const curRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef(0);
  const animLock = useRef(false);

  // Custom cursor
  useEffect(() => {
    let mx = 0;
    let my = 0;
    let rx = 0;
    let ry = 0;
    let rafId = 0;

    const onMouseMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (curRef.current) {
        curRef.current.style.left = `${mx}px`;
        curRef.current.style.top = `${my}px`;
      }
    };

    const tick = () => {
      rx += (mx - rx) * 0.11;
      ry += (my - ry) * 0.11;
      if (ringRef.current) {
        ringRef.current.style.left = `${rx}px`;
        ringRef.current.style.top = `${ry}px`;
      }
      rafId = requestAnimationFrame(tick);
    };

    document.addEventListener('mousemove', onMouseMove);
    rafId = requestAnimationFrame(tick);

    return () => {
      document.removeEventListener('mousemove', onMouseMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  // Navbar scroll
  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 60);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Hero carousel
  const goTo = useCallback(
    (nextIndex: number) => {
      if (animLock.current) return;
      animLock.current = true;
      const target = (nextIndex + SLIDES.length) % SLIDES.length;
      setPrevSlide(activeSlide);
      setActiveSlide(target);
      setProgKey((k) => k + 1);
      setTimeout(() => {
        setPrevSlide(null);
        animLock.current = false;
      }, 1200);
    },
    [activeSlide]
  );

  useEffect(() => {
    const timer = setInterval(() => {
      goTo(activeSlide + 1);
    }, 5000);
    return () => clearInterval(timer);
  }, [activeSlide, goTo]);

  // Digital clock (Asia/Jakarta)
  useEffect(() => {
    const updateClock = () => {
      const now = new Date(
        new Date().toLocaleString('en-US', { timeZone: 'Asia/Jakarta' })
      );
      const h = String(now.getHours()).padStart(2, '0');
      const m = String(now.getMinutes()).padStart(2, '0');
      const s = String(now.getSeconds()).padStart(2, '0');
      const hari = HARI_NAMA[now.getDay()];
      const tgl = now.getDate();
      const bln = BULAN_NAMA[now.getMonth()];
      const thn = now.getFullYear();

      setClock({
        h1: h[0],
        h2: h[1],
        m1: m[0],
        m2: m[1],
        s1: s[0],
        s2: s[1],
        date: `${hari}, ${tgl} ${bln} ${thn}`,
      });
    };

    updateClock();
    const id = setInterval(updateClock, 1000);
    return () => clearInterval(id);
  }, []);

  // Fetch availability + 30s polling
  useEffect(() => {
    let mounted = true;
    const fetchAvailability = async () => {
      try {
        const res = await fetch('/api/lapangan-availability', { cache: 'no-store' });
        const data = await res.json();
        if (mounted) {
          setLapangans(Array.isArray(data.lapangans) ? data.lapangans : []);
          setLoadingAvail(false);
        }
      } catch (err) {
        console.error('Gagal memuat data lapangan:', err);
        if (mounted) {
          setLapangans([]);
          setLoadingAvail(false);
        }
      }
    };

    fetchAvailability();
    const interval = setInterval(fetchAvailability, 30000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  // Scroll reveal & counter animations
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            obs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    document.querySelectorAll('.sr, .sr-l, .sr-r').forEach((el) => obs.observe(el));

    const cobs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          const tgt = Number(el.dataset.count || 0);
          const s = performance.now();
          const tick = (now: number) => {
            const p = Math.min((now - s) / 2200, 1);
            const ease = 1 - Math.pow(1 - p, 4);
            const v = Math.round(ease * tgt);
            el.textContent =
              v >= 1000
                ? `${(v / 1000).toFixed(v >= 10000 ? 0 : 1)}k+`
                : `${v}+`;
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          cobs.unobserve(el);
        });
      },
      { threshold: 0.5 }
    );

    document.querySelectorAll('[data-count]').forEach((el) => cobs.observe(el));

    return () => {
      obs.disconnect();
      cobs.disconnect();
    };
  }, [lapangans.length]);

  const formatRupiah = (val: number) =>
    new Intl.NumberFormat('id-ID').format(val);

  return (
    <div className="narasa-home">
      <div id="cur" ref={curRef} />
      <div id="cur-ring" ref={ringRef} />

      {/* ══════ NAVBAR ══════ */}
      <nav className={`site-nav ${stuck ? 'stuck' : ''}`} id="siteNav">
        <div className="nav-inner">
          <Link href="/" className="nav-logo">
            <img
              src="/images/narasa-logo.jpg"
              alt="Narasa Badminton Hall"
              style={{
                width: 44,
                height: 44,
                objectFit: 'contain',
                borderRadius: 12,
                background: '#fff',
                padding: 2,
                boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
              }}
            />
            <span className="logo-text">
              Narasa<em>Badminton</em>
            </span>
          </Link>
          <div className="nav-links">
            <a href="#features">Fitur</a>
            <a href="#availability">Ketersediaan</a>
            <a href="#how">Cara Kerja</a>
            <a href="#testi">Testimoni</a>
            <a href="#contact">Kontak</a>
          </div>
          <div className="nav-cta">
            {isLoggedIn ? (
              <Link href="/user/dashboard" className="btn-green-nav">
                Dashboard
              </Link>
            ) : (
              <>
                <Link href="/login" className="btn-outline-nav">
                  Masuk
                </Link>
                <Link href="/register" className="btn-green-nav">
                  Daftar Sekarang
                </Link>
              </>
            )}
          </div>
          <button
            className="nav-toggle"
            id="navToggle"
            aria-label="Toggle Menu"
            onClick={() => setMobileMenuOpen((v) => !v)}
          >
            <i className={`bi ${mobileMenuOpen ? 'bi-x-lg' : 'bi-list'}`} />
          </button>
        </div>

        <div className={`mobile-menu ${mobileMenuOpen ? 'open' : ''}`}>
          <a href="#features" onClick={() => setMobileMenuOpen(false)}>
            Fitur
          </a>
          <a href="#availability" onClick={() => setMobileMenuOpen(false)}>
            Ketersediaan
          </a>
          <a href="#how" onClick={() => setMobileMenuOpen(false)}>
            Cara Kerja
          </a>
          <a href="#testi" onClick={() => setMobileMenuOpen(false)}>
            Testimoni
          </a>
          <a href="#contact" onClick={() => setMobileMenuOpen(false)}>
            Kontak
          </a>
          <div className="d-flex gap-2 pt-2">
            <Link href="/login" className="btn-outline-nav">
              Masuk
            </Link>
            <Link href="/register" className="btn-green-nav">
              Daftar Sekarang
            </Link>
          </div>
        </div>
      </nav>

      {/* ══════ HERO CAROUSEL ══════ */}
      <div
        className="hero-wrap"
        id="heroCarousel"
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - touchStartX.current;
          if (Math.abs(dx) > 50) {
            goTo(dx < 0 ? activeSlide + 1 : activeSlide - 1);
          }
        }}
      >
        <div className="hc-slides">
          {SLIDES.map((slide, idx) => {
            const isActive = idx === activeSlide;
            const isPrev = idx === prevSlide;
            return (
              <div
                key={idx}
                className={`hc-slide ${isActive ? 'active' : ''} ${
                  isPrev ? 'prev' : ''
                }`}
              >
                <div
                  className="hc-img"
                  style={{ backgroundImage: `url('${slide.img}')` }}
                />
                <div className="hc-ov" />
                <div className="hc-content">
                  <div className="hc-content-inner">
                    <div className="hc-tag">
                      <i className={`bi ${slide.tagIcon}`} style={{ fontSize: 10 }} />{' '}
                      {slide.tag}
                    </div>
                    <h1 className="hc-title">
                      {slide.titleTop}
                      <br />
                      <span className="accent">{slide.titleAccent}</span>
                      <br />
                      {slide.titleBottom}
                    </h1>
                    <p className="hc-desc">{slide.desc}</p>
                    <div className="hc-btns">
                      {slide.primaryHref.startsWith('#') ? (
                        <a href={slide.primaryHref} className="btn-hero">
                          {slide.primaryText} <i className={`bi ${slide.primaryIcon}`} />
                        </a>
                      ) : (
                        <Link href={slide.primaryHref} className="btn-hero">
                          {slide.primaryText} <i className={`bi ${slide.primaryIcon}`} />
                        </Link>
                      )}
                      <a href={slide.secondaryHref} className="btn-hero-out">
                        {slide.secondaryIcon && (
                          <i className={`bi ${slide.secondaryIcon}`} />
                        )}{' '}
                        {slide.secondaryText}
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Controls */}
        <div className="hc-ui">
          <div className="hc-dots" id="hcDots">
            {SLIDES.map((_, idx) => (
              <button
                key={idx}
                className={`hc-dot ${idx === activeSlide ? 'on' : ''}`}
                aria-label={`Slide ${idx + 1}`}
                onClick={() => goTo(idx)}
              />
            ))}
          </div>
          <div className="hc-ctr">
            <span id="slideNum">{String(activeSlide + 1).padStart(2, '0')}</span> / 04
          </div>
        </div>
        <button
          className="hc-arrow hc-al"
          id="hcPrev"
          aria-label="Previous slide"
          onClick={() => goTo(activeSlide - 1)}
        >
          <i className="bi bi-chevron-left" />
        </button>
        <button
          className="hc-arrow hc-ar"
          id="hcNext"
          aria-label="Next slide"
          onClick={() => goTo(activeSlide + 1)}
        >
          <i className="bi bi-chevron-right" />
        </button>
        <div key={progKey} className="hc-prog" id="hcProg" />
        <div className="sc-hint">
          <div className="sc-line" />
          <span>Scroll</span>
        </div>
      </div>

      {/* ══════ MARQUEE ══════ */}
      <div className="marquee-wrap">
        <div className="mq-track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((name, i) => (
            <div className="mq-item" key={i}>
              <span>{name}</span>
              <div className="mq-dot" />
            </div>
          ))}
        </div>
      </div>

      {/* ══════ DIGITAL CLOCK ══════ */}
      <section className="clock-section" id="liveClock">
        <div className="container">
          <div className="clock-inner">
            <div className="clock-label">
              <i className="bi bi-circle-fill" /> WAKTU SAAT INI
            </div>
            <div className="clock-display">
              <div className="clock-digit-group">
                <div className="clock-digit">{clock.h1}</div>
                <div className="clock-digit">{clock.h2}</div>
              </div>
              <div className="clock-sep">:</div>
              <div className="clock-digit-group">
                <div className="clock-digit">{clock.m1}</div>
                <div className="clock-digit">{clock.m2}</div>
              </div>
              <div className="clock-sep">:</div>
              <div className="clock-digit-group">
                <div className="clock-digit">{clock.s1}</div>
                <div className="clock-digit">{clock.s2}</div>
              </div>
            </div>
            <div className="clock-date">{clock.date}</div>
            <div className="clock-tz">
              <i className="bi bi-globe-asia-australia" /> WIB — Asia/Jakarta
            </div>
          </div>
        </div>
      </section>

      {/* ══════ CEK KETERSEDIAAN LAPANGAN ══════ */}
      <section className="avail-section" id="availability">
        <div className="container">
          <div className="avail-header sr">
            <div className="avail-header-left">
              <div className="eyebrow">Ketersediaan Lapangan</div>
              <h2 className="sec-title">
                CEK LAPANGAN <span className="accent">KOSONG</span>
              </h2>
              <p className="sec-sub mt-2">
                Lihat status semua lapangan secara real-time. Data diperbarui otomatis setiap
                30 detik.
              </p>
            </div>
            <div className="avail-live">
              <div className="avail-live-dot" /> LIVE UPDATE
            </div>
          </div>

          {loadingAvail ? (
            <div className="avail-grid" id="availSkeleton">
              {[0, 1, 2].map((idx) => (
                <div className="skel-card" key={idx}>
                  <div className="skel-img" />
                  <div className="skel-body">
                    <div className="skel-line w80" />
                    <div className="skel-line w60" />
                    <div className="skel-line w40" />
                  </div>
                </div>
              ))}
            </div>
          ) : lapangans.length === 0 ? (
            <div id="availEmpty" className="avail-empty">
              <i className="bi bi-calendar-x" />
              <h4>Belum Ada Lapangan</h4>
              <p>
                Saat ini belum ada lapangan yang tersedia. Silakan cek kembali nanti.
              </p>
            </div>
          ) : (
            <div className="avail-grid" id="availGrid">
              {lapangans.map((lap) => {
                const badgeClass =
                  lap.status_realtime === 'Sedang Digunakan'
                    ? 'badge-digunakan'
                    : lap.status_realtime === 'Ada Booking'
                    ? 'badge-dibooking'
                    : 'badge-tersedia';

                const bookUrl = isLoggedIn ? `/user/booking/${lap.id}` : '/login';

                return (
                  <div className="court-card sr in" key={lap.id}>
                    <div className="court-img-wrap">
                      {lap.gambar ? (
                        <img src={lap.gambar} alt={lap.nama_lapangan} loading="lazy" />
                      ) : (
                        <div className="court-img-placeholder">
                          <i className="bi bi-dribbble" />
                        </div>
                      )}
                      <div className={`court-badge ${badgeClass}`}>
                        <i className="bi bi-circle-fill" style={{ fontSize: 7 }} />{' '}
                        {lap.status_realtime}
                      </div>
                    </div>
                    <div className="court-body">
                      <div className="court-name">{lap.nama_lapangan}</div>
                      <div className="court-meta">
                        <span>
                          <i className="bi bi-tag" /> {lap.tipe || 'Standard'}
                        </span>
                        <span>
                          <i className="bi bi-people" /> {lap.kapasitas || '-'} orang
                        </span>
                        <span>
                          <i className="bi bi-tools" /> {lap.fasilitas || '-'}
                        </span>
                      </div>
                      <div className="court-price">
                        Rp {formatRupiah(lap.harga_per_jam)} <small>/ jam</small>
                      </div>
                      <div className="court-schedule">
                        <div className="court-schedule-title">
                          <i className="bi bi-calendar-event" /> Jadwal Hari Ini
                        </div>
                        {lap.bookings_today.length === 0 ? (
                          <div className="court-empty-schedule">
                            <i className="bi bi-check-circle" />
                            Tidak ada booking hari ini — Lapangan kosong
                          </div>
                        ) : (
                          <div className="schedule-list">
                            {lap.bookings_today.map((b) => {
                              const isAktif = b.sedang_digunakan;
                              return (
                                <div
                                  key={b.id}
                                  className={`schedule-item ${isAktif ? 'aktif' : 'pending'}`}
                                >
                                  <span className="sch-time">
                                    <i
                                      className={`bi ${
                                        isAktif ? 'bi-play-circle-fill' : 'bi-clock'
                                      }`}
                                      style={{ fontSize: 12 }}
                                    />{' '}
                                    {b.jam_mulai} - {b.jam_selesai}
                                  </span>
                                  <span
                                    className={`sch-status ${
                                      isAktif ? 'aktif-s' : 'pending-s'
                                    }`}
                                  >
                                    {isAktif ? 'Berlangsung' : b.status}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                      <div className="court-action">
                        <Link href={bookUrl} className="btn-book">
                          <i className="bi bi-calendar-plus" /> Booking Sekarang
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ══════ STATS RIBBON ══════ */}
      <div className="stats-ribbon">
        <div className="ribbon-track">
          <div className="ribbon-item sr d1">
            <div className="ribbon-num" data-count="10000">
              0
            </div>
            <div className="ribbon-label">Pemain Aktif</div>
          </div>
          <div className="ribbon-item sr d2">
            <div className="ribbon-num" data-count="250">
              0
            </div>
            <div className="ribbon-label">Lapangan Tersedia</div>
          </div>
          <div className="ribbon-item sr d3">
            <div className="ribbon-num" data-count="50000">
              0
            </div>
            <div className="ribbon-label">Booking Berhasil</div>
          </div>
          <div className="ribbon-item sr d4">
            <div className="ribbon-num">
              4.9 <span style={{ fontSize: 28 }}>★</span>
            </div>
            <div className="ribbon-label">Rating App</div>
          </div>
        </div>
      </div>

      {/* ══════ FEATURES ══════ */}
      <section className="sec sec-bg2" id="features">
        <div className="container">
          <div className="row mb-5 align-items-end">
            <div className="col-lg-6 sr sr-l">
              <div className="eyebrow">Fitur Unggulan</div>
              <h2 className="sec-title">
                SEMUA YANG
                <br />
                KAMU <span className="accent">BUTUHKAN</span>
              </h2>
            </div>
            <div className="col-lg-5 offset-lg-1 sr sr-r d2">
              <p className="sec-sub">
                Dari booking satu klik hingga jadwal real-time — semua fitur dirancang
                untuk membuat pengalaman bermain badminton kamu jadi jauh lebih mudah.
              </p>
            </div>
          </div>

          <div className="feat-grid sr">
            <div className="feat-cell">
              <div className="feat-num">01 — BOOKING</div>
              <div className="feat-icon">
                <i className="bi bi-phone" />
              </div>
              <div className="feat-title">Booking Sekali Klik</div>
              <p className="feat-desc">
                Pesan lapangan favoritmu langsung dari smartphone tanpa harus repot
                menelepon atau datang ke lokasi.
              </p>
            </div>
            <div className="feat-cell">
              <div className="feat-num">02 — JADWAL</div>
              <div className="feat-icon">
                <i className="bi bi-calendar2-week" />
              </div>
              <div className="feat-title">Jadwal Real-time</div>
              <p className="feat-desc">
                Lihat ketersediaan lapangan secara transparan dan up-to-date. Hindari
                bentrok jadwal dengan pemain lain.
              </p>
            </div>
            <div className="feat-cell">
              <div className="feat-num">03 — KEAMANAN</div>
              <div className="feat-icon">
                <i className="bi bi-shield-check" />
              </div>
              <div className="feat-title">Transaksi Aman</div>
              <p className="feat-desc">
                Upload bukti pembayaran dengan mudah dan dapatkan verifikasi cepat dari
                admin. Data dijamin aman.
              </p>
            </div>
            <div className="feat-cell">
              <div className="feat-num">04 — NOTIFIKASI</div>
              <div className="feat-icon">
                <i className="bi bi-bell" />
              </div>
              <div className="feat-title">Notifikasi Instan</div>
              <p className="feat-desc">
                Dapatkan pengingat otomatis sebelum jadwal mainmu. Tidak akan pernah lagi
                lupa waktu bermain.
              </p>
            </div>
            <div className="feat-cell">
              <div className="feat-num">05 — KOMUNITAS</div>
              <div className="feat-icon">
                <i className="bi bi-people" />
              </div>
              <div className="feat-title">Komunitas Pemain</div>
              <p className="feat-desc">
                Temukan teman bermain baru di sekitarmu. Bergabung dengan komunitas
                badminton yang aktif dan seru.
              </p>
            </div>
            <div className="feat-cell">
              <div className="feat-num">06 — STATISTIK</div>
              <div className="feat-icon">
                <i className="bi bi-graph-up-arrow" />
              </div>
              <div className="feat-title">Riwayat &amp; Statistik</div>
              <p className="feat-desc">
                Pantau semua riwayat booking dan statistik permainanmu dalam satu dashboard
                yang mudah dipahami.
              </p>
            </div>
          </div>

          <div className="feat-hl mt-4 sr">
            <div className="feat-hl-content">
              <div className="eyebrow">Andalan Kami</div>
              <h3 className="sec-title" style={{ fontSize: 'clamp(34px,4vw,58px)' }}>
                BOOKING
                <br />
                SEMUDAH
                <br />
                <span className="accent">SEKEJAP</span>
              </h3>
              <p className="sec-sub mt-4" style={{ fontSize: 15 }}>
                Tidak perlu antre, tidak perlu telepon, tidak perlu datang langsung. Pilih
                lapangan, pilih jam, bayar, selesai.
              </p>
              <Link href="/register" className="btn-g mt-5" style={{ width: 'fit-content' }}>
                Coba Sekarang <i className="bi bi-arrow-right" />
              </Link>
            </div>
            <div className="feat-hl-media">
              <img
                src="https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?q=80&w=900&auto=format&fit=crop"
                alt="Booking mudah"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ══════ HOW IT WORKS ══════ */}
      <section className="sec sec-bgw" id="how">
        <div className="container">
          <div className="text-center mb-5 pb-3 sr">
            <div className="eyebrow" style={{ display: 'inline-flex' }}>
              Cara Kerja
            </div>
            <h2 className="sec-title">
              BOOKING DALAM <span className="accent">4 LANGKAH</span>
            </h2>
            <p className="sec-sub mt-3 mx-auto" style={{ maxWidth: 520 }}>
              Prosesnya sesederhana yang kamu bayangkan. Dari daftar hingga di lapangan,
              butuh kurang dari 5 menit.
            </p>
          </div>
          <div className="timeline">
            <div className="tl-step sr d1">
              <div className="tl-circle">
                <i className="bi bi-person-plus" />
              </div>
              <div className="tl-num">LANGKAH 01</div>
              <div className="tl-title">Daftar Akun</div>
              <div className="tl-desc">
                Buat akun gratis dalam 30 detik. Hanya butuh email dan password.
              </div>
            </div>
            <div className="tl-step sr d2">
              <div className="tl-circle">
                <i className="bi bi-search" />
              </div>
              <div className="tl-num">LANGKAH 02</div>
              <div className="tl-title">Cari Lapangan</div>
              <div className="tl-desc">
                Temukan lapangan terbaik di sekitarmu dengan filter lokasi dan harga.
              </div>
            </div>
            <div className="tl-step sr d3">
              <div className="tl-circle">
                <i className="bi bi-calendar-check" />
              </div>
              <div className="tl-num">LANGKAH 03</div>
              <div className="tl-title">Pilih Jadwal</div>
              <div className="tl-desc">
                Lihat slot waktu yang tersedia dan pilih yang paling pas buat kamu.
              </div>
            </div>
            <div className="tl-step sr d4">
              <div className="tl-circle">
                <i className="bi bi-check2-all" />
              </div>
              <div className="tl-num">LANGKAH 04</div>
              <div className="tl-title">Bayar &amp; Main!</div>
              <div className="tl-desc">
                Upload bukti bayar, tunggu konfirmasi admin, dan meluncur ke lapangan!
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════ TESTIMONIALS ══════ */}
      <section className="sec sec-bg2" id="testi">
        <div className="container">
          <div className="row mb-5 align-items-end">
            <div className="col-lg-5 sr sr-l">
              <div className="eyebrow">Testimoni</div>
              <h2 className="sec-title">
                DIPERCAYA
                <br />
                <span className="accent">RIBUAN</span>
                <br />
                PEMAIN
              </h2>
            </div>
            <div className="col-lg-5 offset-lg-2 sr sr-r d2">
              <p className="sec-sub">
                Jangan hanya percaya kata kami. Dengarkan langsung dari mereka yang sudah
                merasakan kemudahannya.
              </p>
              <div className="d-flex align-items-center gap-3 mt-4">
                <div
                  style={{
                    fontFamily: "'Bebas Neue',sans-serif",
                    fontSize: 52,
                    color: 'var(--green)',
                    lineHeight: 1,
                  }}
                >
                  4.9
                </div>
                <div>
                  <div style={{ color: '#fbbf24', fontSize: 18, letterSpacing: 2 }}>
                    ★★★★★
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>
                    dari 2.400+ ulasan
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="testi-masonry sr">
            {[
              {
                text: '"Sangat revolusioner! Dulu saya harus nunggu balasan WA berjam-jam cuma buat nanya lapangan kosong. Sekarang tinggal klik, beres. Tidak ada aplikasi lain yang se-smooth ini."',
                img: 'https://i.pravatar.cc/150?img=11',
                name: 'Ahmad Rizki',
                role: 'Member Aktif · Jakarta',
              },
              {
                text: '"Desain aplikasinya sangat memanjakan mata, mudah dimengerti bahkan untuk yang gaptek sekalipun."',
                img: 'https://i.pravatar.cc/150?img=5',
                name: 'Sarah Putri',
                role: 'Pemain Reguler · Bandung',
              },
              {
                text: '"Sebagai pengurus klub, aplikasi ini menyelamatkan hidup saya. Manajemen jadwal turnamen intern kami jadi sangat rapi dan terpusat. Recommended banget!"',
                img: 'https://i.pravatar.cc/150?img=8',
                name: 'Budi Santoso',
                role: 'Klub Manager · Surabaya',
              },
              {
                text: '"Interface-nya clean banget! Booking jadi super cepet, notifikasi pengingat mainnya juga helpful banget."',
                img: 'https://i.pravatar.cc/150?img=15',
                name: 'Reza Pratama',
                role: 'Atlet Junior · Yogyakarta',
              },
              {
                text: '"Wajib banget pake Narasa Badminton. Lapangannya banyak pilihannya, harganya transparan, dan proses booking-nya kilat!"',
                img: 'https://i.pravatar.cc/150?img=20',
                name: 'Dewi Anggraeni',
                role: 'Pemain Casual · Medan',
              },
              {
                text: '"Bayar langsung dikonfirmasi dalam hitungan menit. Tidak ada drama, tidak ada ribet. Ini yang saya cari dari dulu!"',
                img: 'https://i.pravatar.cc/150?img=33',
                name: 'Fajar Nugraha',
                role: 'Pemain Kompetitif · Semarang',
              },
            ].map((item, idx) => (
              <div className="testi-brick" key={idx}>
                <div className="testi-stars">★★★★★</div>
                <p className="testi-text">{item.text}</p>
                <div className="testi-person">
                  <img src={item.img} alt={item.name} />
                  <div>
                    <div className="testi-name">{item.name}</div>
                    <div className="testi-role">{item.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Auto strip */}
        <div className="testi-strip mt-5">
          <div className="strip-inner">
            {[
              {
                text: '"Lapangan yang terdaftar semuanya berkualitas. Tidak pernah kecewa setiap kali booking."',
                img: 'https://i.pravatar.cc/150?img=40',
                name: 'Indra Wijaya',
                role: 'Makassar',
              },
              {
                text: '"Fitur notifikasi pengingatnya top banget. Tidak pernah lagi ketinggalan jadwal main."',
                img: 'https://i.pravatar.cc/150?img=44',
                name: 'Maya Sari',
                role: 'Palembang',
              },
              {
                text: '"Dulu ribet banget kalau mau ngajak teman-teman main. Sekarang semua gampang!"',
                img: 'https://i.pravatar.cc/150?img=48',
                name: 'Rizal Hakim',
                role: 'Balikpapan',
              },
              {
                text: '"Sangat membantu untuk menemukan lapangan baru. Suka fitur rating dan review lapangannya!"',
                img: 'https://i.pravatar.cc/150?img=55',
                name: 'Sinta Dewi',
                role: 'Denpasar',
              },
            ]
              .concat([
                {
                  text: '"Lapangan yang terdaftar semuanya berkualitas. Tidak pernah kecewa setiap kali booking."',
                  img: 'https://i.pravatar.cc/150?img=40',
                  name: 'Indra Wijaya',
                  role: 'Makassar',
                },
                {
                  text: '"Fitur notifikasi pengingatnya top banget. Tidak pernah lagi ketinggalan jadwal main."',
                  img: 'https://i.pravatar.cc/150?img=44',
                  name: 'Maya Sari',
                  role: 'Palembang',
                },
                {
                  text: '"Dulu ribet banget kalau mau ngajak teman-teman main. Sekarang semua gampang!"',
                  img: 'https://i.pravatar.cc/150?img=48',
                  name: 'Rizal Hakim',
                  role: 'Balikpapan',
                },
                {
                  text: '"Sangat membantu untuk menemukan lapangan baru. Suka fitur rating dan review lapangannya!"',
                  img: 'https://i.pravatar.cc/150?img=55',
                  name: 'Sinta Dewi',
                  role: 'Denpasar',
                },
              ])
              .map((card, idx) => (
                <div className="strip-card" key={idx}>
                  <div className="testi-stars">★★★★★</div>
                  <p className="testi-text" style={{ fontSize: 14 }}>
                    {card.text}
                  </p>
                  <div className="testi-person">
                    <img src={card.img} alt={card.name} />
                    <div>
                      <div className="testi-name" style={{ fontSize: 13 }}>
                        {card.name}
                      </div>
                      <div className="testi-role">{card.role}</div>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </section>

      {/* ══════ KONTAK & LOKASI ══════ */}
      <section className="sec sec-bgw" id="contact">
        <div className="container">
          <div className="row align-items-end mb-5">
            <div className="col-lg-6 sr sr-l">
              <div className="eyebrow">Hubungi Kami</div>
              <h2 className="sec-title">
                LOKASI &amp; <span className="accent">MASUKAN</span>
              </h2>
            </div>
            <div className="col-lg-5 offset-lg-1 sr sr-r d2">
              <p className="sec-sub">
                Kami selalu berusaha memberikan pelayanan terbaik. Jangan ragu untuk
                memberikan kritik, saran, atau sekadar menyapa kami secara langsung!
              </p>
            </div>
          </div>

          <div className="row g-5 mt-2 align-items-stretch">
            <div className="col-lg-6 sr sr-l d1">
              <div
                className="loc-card h-100 d-flex flex-column"
                style={{
                  background: '#fff',
                  border: '1px solid var(--border)',
                  borderRadius: 24,
                  overflow: 'hidden',
                  boxShadow: 'var(--shadow)',
                  transition: 'var(--trans)',
                }}
              >
                <div
                  className="map-wrap"
                  style={{ position: 'relative', width: '100%', height: 320, flexShrink: 0 }}
                >
                  <iframe
                    src={VENUE_INFO.googleMapsEmbedUrl}
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title={`Lokasi ${VENUE_INFO.name}`}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      pointerEvents: 'none',
                      border: '1px solid rgba(0,0,0,.05)',
                      borderRadius: '24px 24px 0 0',
                    }}
                  />
                </div>
                <div
                  style={{
                    padding: 36,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    flexGrow: 1,
                  }}
                >
                  <span
                    className="badge bg-success-subtle text-success rounded-pill px-3 py-2 mb-2"
                    style={{ width: 'fit-content', fontSize: 12, fontWeight: 700 }}
                  >
                    {VENUE_INFO.category}
                  </span>
                  <h4
                    style={{
                      fontFamily: "'Bebas Neue',sans-serif",
                      fontSize: 28,
                      color: 'var(--ink)',
                      marginBottom: 12,
                      letterSpacing: 0.5,
                    }}
                  >
                    {VENUE_INFO.name}
                  </h4>
                  <p style={{ fontSize: 14, color: 'var(--sub)', lineHeight: 1.7, marginBottom: 20 }}>
                    {VENUE_INFO.description}
                  </p>
                  <div className="d-flex align-items-start gap-3 mb-4">
                    <div className="contact-icon-box">
                      <i className="bi bi-geo-alt-fill" />
                    </div>
                    <div>
                      <strong style={{ fontSize: 15, color: 'var(--ink)', display: 'block', marginBottom: 4 }}>
                        Lokasi Venue
                      </strong>
                      <span style={{ fontSize: 14.5, color: 'var(--sub)', lineHeight: 1.6 }}>
                        {VENUE_INFO.location}
                      </span>
                    </div>
                  </div>
                  <div className="d-flex align-items-start gap-3">
                    <div className="contact-icon-box">
                      <i className="bi bi-map-fill" />
                    </div>
                    <div>
                      <strong style={{ fontSize: 15, color: 'var(--ink)', display: 'block', marginBottom: 4 }}>
                        Google Maps
                      </strong>
                      <a
                        href={VENUE_INFO.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-g"
                        style={{ padding: '8px 18px', fontSize: 13 }}
                      >
                        <i className="bi bi-box-arrow-up-right" /> Buka di Google Maps
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-6 sr sr-r d2">
              <div
                className="h-100"
                style={{
                  background: '#fff',
                  border: '1px solid var(--border)',
                  borderRadius: 24,
                  padding: '48px 40px',
                  boxShadow: 'var(--shadow)',
                  position: 'relative',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: -60,
                    right: -60,
                    width: 160,
                    height: 160,
                    borderRadius: '50%',
                    background: 'var(--green-soft)',
                    filter: 'blur(50px)',
                    pointerEvents: 'none',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    bottom: -60,
                    left: -60,
                    width: 160,
                    height: 160,
                    borderRadius: '50%',
                    background: 'var(--green-xlight)',
                    filter: 'blur(50px)',
                    pointerEvents: 'none',
                  }}
                />

                <div style={{ position: 'relative', zIndex: 2 }}>
                  <h4
                    style={{
                      fontFamily: "'Bebas Neue',sans-serif",
                      fontSize: 36,
                      color: 'var(--ink)',
                      marginBottom: 12,
                      letterSpacing: 0.5,
                    }}
                  >
                    Kirim Kritik &amp; Saran
                  </h4>
                  <p
                    style={{
                      fontSize: 15,
                      color: 'var(--sub)',
                      marginBottom: 32,
                      lineHeight: 1.6,
                    }}
                  >
                    Punya ide cemerlang atau masukan untuk kami? Tulis pesanmu di bawah ini,
                    kami sangat menghargai setiap masukan!
                  </p>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      alert('Terima kasih atas masukan Anda!');
                      e.currentTarget.reset();
                    }}
                  >
                    <div className="row g-3 mb-3">
                      <div className="col-md-6">
                        <label
                          style={{
                            fontSize: 12,
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: 1,
                            color: 'var(--ink)',
                            marginBottom: 8,
                            display: 'block',
                          }}
                        >
                          Nama Lengkap
                        </label>
                        <input
                          type="text"
                          className="contact-input"
                          placeholder="Cth: Budi Santoso"
                          required
                        />
                      </div>
                      <div className="col-md-6">
                        <label
                          style={{
                            fontSize: 12,
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: 1,
                            color: 'var(--ink)',
                            marginBottom: 8,
                            display: 'block',
                          }}
                        >
                          Email
                        </label>
                        <input
                          type="email"
                          className="contact-input"
                          placeholder="Cth: budi@email.com"
                          required
                        />
                      </div>
                    </div>
                    <div className="mb-4">
                      <label
                        style={{
                          fontSize: 12,
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: 1,
                          color: 'var(--ink)',
                          marginBottom: 8,
                          display: 'block',
                        }}
                      >
                        Pesan / Masukan
                      </label>
                      <textarea
                        rows={4}
                        className="contact-input"
                        style={{ resize: 'none' }}
                        placeholder="Tulis pengalaman bermainmu, kritik, atau saran di sini..."
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      className="btn-g"
                      style={{
                        width: '100%',
                        justifyContent: 'center',
                        padding: 16,
                        fontSize: 15,
                        border: 'none',
                        cursor: 'pointer',
                      }}
                    >
                      <i className="bi bi-send-fill me-2" /> Kirim Pesan Sekarang
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════ CTA ══════ */}
      <section className="sec" id="cta">
        <div className="container">
          <div className="cta-box sr">
            <div className="cta-blob cb1" />
            <div className="cta-blob cb2" />
            <div className="cta-inner">
              <div className="row align-items-center g-5">
                <div className="col-lg-7">
                  <div className="cta-tag">
                    <i className="bi bi-lightning-charge-fill" /> Gratis &amp; Instan
                  </div>
                  <h2 className="cta-title">
                    SIAP
                    <br />
                    BERKERINGAT
                    <br />
                    HARI INI?
                  </h2>
                  <p className="cta-sub">
                    Bergabunglah dengan ribuan pemain lainnya. Daftar sekarang secara gratis
                    dan nikmati kemudahan menemukan lapangan terbaik di kotamu.
                  </p>
                  <Link href="/register" className="btn-cta">
                    Daftar Gratis Sekarang <i className="bi bi-arrow-right-circle-fill" />
                  </Link>
                </div>
                <div className="col-lg-5">
                  <div className="cta-chk">
                    <i className="bi bi-check-circle-fill" /> Daftar 100% gratis, tidak ada
                    biaya
                  </div>
                  <div className="cta-chk">
                    <i className="bi bi-check-circle-fill" /> Langsung aktif tanpa verifikasi
                    rumit
                  </div>
                  <div className="cta-chk">
                    <i className="bi bi-check-circle-fill" /> 250+ lapangan siap dipesan
                  </div>
                  <div className="cta-chk">
                    <i className="bi bi-check-circle-fill" /> Support 24 jam siap membantu
                  </div>
                  <div className="cta-chk">
                    <i className="bi bi-check-circle-fill" /> Tersedia di seluruh Indonesia
                  </div>
                  <div className="mt-4 d-flex align-items-center">
                    {[1, 2, 3, 4].map((num, idx) => (
                      <img
                        key={num}
                        src={`https://i.pravatar.cc/100?img=${num}`}
                        alt="Member"
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: '50%',
                          border: '2px solid rgba(255,255,255,.3)',
                          marginRight: idx < 3 ? -10 : 0,
                        }}
                      />
                    ))}
                    <div
                      style={{
                        marginLeft: 14,
                        fontSize: 13,
                        color: 'rgba(255,255,255,.7)',
                      }}
                    >
                      <strong style={{ color: '#fff' }}>10.000+</strong> pemain bergabung
                      bulan ini
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════ FOOTER ══════ */}
      <footer className="narasa-footer">
        <div className="footer-top">
          <div className="container">
            <div className="row g-5">
              <div className="col-lg-4 sr">
                <Link href="/" className="f-logo">
                  <img
                    src="/images/narasa-logo.jpg"
                    alt="Narasa Badminton Hall"
                    style={{
                      width: 42,
                      height: 42,
                      objectFit: 'contain',
                      borderRadius: 10,
                      background: '#fff',
                      padding: 2,
                      flexShrink: 0,
                    }}
                  />
                  <span className="f-logo-name">
                    Narasa<em>Badminton</em>
                  </span>
                </Link>
                <p className="f-tagline">
                  Platform booking lapangan badminton #1 di Indonesia. Main lebih mudah,
                  lebih cepat, lebih menyenangkan.
                </p>
                <div className="f-socials">
                  <a href="#" className="f-soc" aria-label="Instagram">
                    <i className="bi bi-instagram" />
                  </a>
                  <a href="#" className="f-soc" aria-label="Twitter">
                    <i className="bi bi-twitter-x" />
                  </a>
                  <a href="#" className="f-soc" aria-label="TikTok">
                    <i className="bi bi-tiktok" />
                  </a>
                  <a href="#" className="f-soc" aria-label="YouTube">
                    <i className="bi bi-youtube" />
                  </a>
                  <a href="#" className="f-soc" aria-label="WhatsApp">
                    <i className="bi bi-whatsapp" />
                  </a>
                </div>
              </div>
              <div className="col-6 col-lg-2 offset-lg-1 sr d1">
                <div className="f-col-title">Platform</div>
                <a href="#features" className="f-link">
                  Fitur
                </a>
                <a href="#how" className="f-link">
                  Cara Kerja
                </a>
                <a href="#testi" className="f-link">
                  Testimoni
                </a>
                <Link href="/register" className="f-link">
                  Daftar Gratis
                </Link>
                <Link href="/login" className="f-link">
                  Masuk
                </Link>
              </div>
              <div className="col-6 col-lg-2 sr d2">
                <div className="f-col-title">Perusahaan</div>
                <a href="#" className="f-link">
                  Tentang Kami
                </a>
                <a href="#" className="f-link">
                  Blog
                </a>
                <a href="#" className="f-link">
                  Karir
                </a>
                <a href="#" className="f-link">
                  Press Kit
                </a>
                <a href="#contact" className="f-link">
                  Hubungi Kami
                </a>
              </div>
              <div className="col-lg-3 f-nl sr d3">
                <div className="f-col-title">Newsletter</div>
                <p>Dapatkan update lapangan baru dan promo spesial langsung ke emailmu.</p>
                <form
                  className="f-nl-wrap"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (newsletterEmail) {
                      alert('Terima kasih telah berlangganan!');
                      setNewsletterEmail('');
                    }
                  }}
                >
                  <input
                    type="email"
                    className="f-nl-inp"
                    placeholder="Email kamu..."
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                  />
                  <button type="submit" className="f-nl-btn" aria-label="Subscribe">
                    <i className="bi bi-send-fill" />
                  </button>
                </form>
                <div
                  style={{
                    marginTop: 12,
                    fontSize: 12,
                    color: 'rgba(255,255,255,.22)',
                  }}
                >
                  <i className="bi bi-lock me-1" />
                  Tidak ada spam.
                </div>
              </div>
            </div>
          </div>
        </div>
        <hr className="f-div" />
        <div className="container">
          <div className="f-bottom">
            <div className="f-copy">
              © 2026 Narasa Badminton. Dibuat dengan ❤️ untuk pecinta bulutangkis
              Indonesia.
            </div>
            <div className="f-legal">
              <a href="#">Privasi</a>
              <a href="#">Syarat</a>
              <a href="#">Cookie</a>
            </div>
            <div className="f-status">
              <div className="f-dot" />
              Semua sistem normal
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
