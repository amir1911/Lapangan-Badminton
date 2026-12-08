'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';

interface BookingTodayItem {
  jam_mulai: string;
  jam_selesai: string;
  status: string;
}

interface UserBookingClientProps {
  lapangan: {
    id: number;
    namaLapangan: string;
    tipe: string | null;
    hargaPerJam: number;
    kapasitas: number | null;
    fasilitas: string | null;
    gambarUrl: string;
  };
  promo: {
    namaPromo: string;
    diskon: number;
  } | null;
  bookingsToday: BookingTodayItem[];
}

const JAM_BUKA = 6;
const JAM_TUTUP = 22;
const NAMA_BULAN = [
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
const NAMA_HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

function getJakartaDate() {
  return new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Jakarta' }));
}

function pad(n: number) {
  return String(n).padStart(2, '0');
}

export function UserBookingClient({
  lapangan,
  promo,
  bookingsToday,
}: UserBookingClientProps) {
  const router = useRouter();
  const [now, setNow] = useState<Date>(() => getJakartaDate());
  const [selectedDurasi, setSelectedDurasi] = useState<number>(0);
  const [metodePembayaran, setMetodePembayaran] = useState('Transfer Bank - BCA');
  const [buktiFile, setBuktiFile] = useState<File | null>(null);
  const [showStruk, setShowStruk] = useState(false);
  const [showPembayaran, setShowPembayaran] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const id = setInterval(() => setNow(getJakartaDate()), 1000);
    return () => clearInterval(id);
  }, []);

  const totalMinutes = now.getHours() * 60 + now.getMinutes();
  const isOpen = totalMinutes >= JAM_BUKA * 60 && totalMinutes < JAM_TUTUP * 60;

  const endTime = new Date(now.getTime() + selectedDurasi * 60 * 60 * 1000);
  const startMin = now.getHours() * 60 + now.getMinutes();
  const endMin = endTime.getHours() * 60 + endTime.getMinutes();

  const timeToMin = (t: string) => {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
  };

  const isBentrok =
    selectedDurasi > 0 &&
    bookingsToday.some((b) => {
      const bStart = timeToMin(b.jam_mulai);
      const bEnd = timeToMin(b.jam_selesai);
      return startMin < bEnd && endMin > bStart;
    });

  const isWeekend = now.getDay() === 0 || now.getDay() === 6;
  const diskonPersen = promo ? promo.diskon : 0;
  const subtotal = lapangan.hargaPerJam * selectedDurasi;
  const potongan = isWeekend && diskonPersen > 0 ? (subtotal * diskonPersen) / 100 : 0;
  const totalHarga = Math.round(subtotal - potongan);

  const formatRupiah = (v: number) => new Intl.NumberFormat('id-ID').format(v);
  const clockStr = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  const dateIndo = `${now.getDate()} ${NAMA_BULAN[now.getMonth()]} ${now.getFullYear()}`;
  const dateLengkap = `${NAMA_HARI[now.getDay()]}, ${dateIndo}`;
  const startShort = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  const endShort = `${pad(endTime.getHours())}:${pad(endTime.getMinutes())}`;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!buktiFile) {
      setErrorMsg('Silakan upload bukti pembayaran terlebih dahulu.');
      return;
    }

    setErrorMsg('');
    setSubmitting(true);

    try {
      const fd = new FormData();
      fd.append('lapangan_id', String(lapangan.id));
      fd.append('durasi', String(selectedDurasi));
      fd.append('total_harga', String(totalHarga));
      fd.append('metode_pembayaran', metodePembayaran);
      fd.append('bukti_pembayaran', buktiFile);

      const res = await fetch('/api/user/booking', {
        method: 'POST',
        body: fd,
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Booking gagal diproses.');
        setShowPembayaran(false);
        setSubmitting(false);
        return;
      }

      router.push('/user/riwayat?booked=1');
      router.refresh();
    } catch {
      setErrorMsg('Terjadi kesalahan jaringan.');
      setShowPembayaran(false);
      setSubmitting(false);
    }
  };

  return (
    <div>
      {errorMsg && (
        <div className="alert alert-danger rounded-4 border-0 shadow-sm mb-4">
          <div className="d-flex align-items-center gap-2">
            <i className="bi bi-exclamation-triangle-fill fs-5" />
            <div>
              <strong>Booking Gagal!</strong>
              <br />
              {errorMsg}
            </div>
          </div>
        </div>
      )}

      <div className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-2">
        <div>
          <Link href="/user/lapangan" className="text-white text-decoration-none small fw-semibold">
            <i className="bi bi-arrow-left me-1" /> Kembali ke Daftar Lapangan
          </Link>
          <h3 className="fw-bold text-white mt-1 mb-0">Booking Lapangan</h3>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          {/* Info Lapangan */}
          <div className="card card-custom p-4 mb-4">
            <div className="row g-4 align-items-center">
              <div className="col-md-5">
                <img
                  src={lapangan.gambarUrl}
                  alt={lapangan.namaLapangan}
                  className="w-100 rounded-4"
                  style={{ height: 180, objectFit: 'cover' }}
                />
              </div>
              <div className="col-md-7">
                <span className="badge bg-success-subtle text-success rounded-pill px-3 py-1 mb-2">
                  {lapangan.tipe || 'Standard'}
                </span>
                <h4 className="fw-bold mb-2">{lapangan.namaLapangan}</h4>
                <p className="text-muted small mb-2">
                  <i className="bi bi-people me-1" /> Kapasitas {lapangan.kapasitas || 4} pemain
                  {lapangan.fasilitas ? ` · ${lapangan.fasilitas}` : ''}
                </p>
                <h5 className="fw-bold text-success mb-0">
                  Rp {formatRupiah(lapangan.hargaPerJam)} <small className="text-muted fw-normal">/ jam</small>
                </h5>
              </div>
            </div>
          </div>

          {/* Live Clock & Operational Warning */}
          <div className="card card-custom p-4 mb-4">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
              <div>
                <small className="text-muted text-uppercase fw-bold">Waktu Server (WIB)</small>
                <div
                  className="fw-bold"
                  style={{ fontSize: '2.5rem', color: '#12bd7a', lineHeight: 1.1 }}
                >
                  {clockStr}
                </div>
                <small className="text-muted">{dateLengkap}</small>
              </div>
              <div className="text-end">
                <span className={`badge rounded-pill px-3 py-2 ${isOpen ? 'bg-success' : 'bg-danger'}`}>
                  {isOpen ? 'Jam Operasional (06:00 - 22:00)' : 'Tutup (06:00 - 22:00)'}
                </span>
              </div>
            </div>

            {!isOpen && (
              <div className="alert alert-warning rounded-4 mt-3 mb-0">
                <i className="bi bi-clock-history me-2" />
                Diluar jam operasional (06:00 - 22:00). Booking tidak dapat dilakukan saat ini.
              </div>
            )}

            {isBentrok && (
              <div className="alert alert-danger rounded-4 mt-3 mb-0">
                <i className="bi bi-exclamation-circle me-2" />
                Jadwal bentrok dengan booking yang sudah ada hari ini. Silakan pilih durasi lain atau coba nanti.
              </div>
            )}
          </div>

          {/* Pilih Durasi */}
          <div className="card card-custom p-4 mb-4">
            <h5 className="fw-bold mb-3">Pilih Durasi Bermain</h5>
            <div className="row g-3">
              {[1, 2, 3].map((dur) => {
                const active = selectedDurasi === dur;
                const price = lapangan.hargaPerJam * dur;
                return (
                  <div className="col-md-4" key={dur}>
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => isOpen && setSelectedDurasi(dur)}
                      onKeyDown={(e) => e.key === 'Enter' && isOpen && setSelectedDurasi(dur)}
                      className="p-4 rounded-4 text-center h-100 position-relative"
                      style={{
                        border: active ? '2px solid #12bd7a' : '2px solid #e9ecef',
                        background: active ? '#f0fdf7' : '#fff',
                        opacity: isOpen ? 1 : 0.45,
                        cursor: isOpen ? 'pointer' : 'not-allowed',
                      }}
                    >
                      <div className="fw-bold" style={{ fontSize: '2.2rem', color: '#0a1f12' }}>
                        {dur}
                      </div>
                      <div className="text-muted mb-2">Jam</div>
                      <div className="fw-bold text-success">Rp {formatRupiah(price)}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            {selectedDurasi > 0 && (
              <div className="mt-4 p-3 rounded-4" style={{ background: '#f0fdf7', border: '1px solid #bbf7d0' }}>
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                  <div>
                    <small className="text-muted d-block">Estimasi Waktu Main</small>
                    <strong className="text-success">
                      {startShort} - {endShort} WIB ({selectedDurasi} Jam)
                    </strong>
                  </div>
                  <span className="badge bg-success rounded-pill px-3 py-2">{dateIndo}</span>
                </div>
              </div>
            )}
          </div>

          {/* Jadwal Hari Ini */}
          <div className="card card-custom p-4">
            <h6 className="fw-bold mb-3">
              <i className="bi bi-calendar-event text-success me-2" />
              Jadwal Terisi Hari Ini
            </h6>
            {bookingsToday.length === 0 ? (
              <p className="text-muted mb-0 small">Belum ada booking hari ini — lapangan kosong.</p>
            ) : (
              <div className="d-flex flex-wrap gap-2">
                {bookingsToday.map((b, i) => (
                  <span key={i} className="badge bg-warning-subtle text-dark px-3 py-2 rounded-pill">
                    {b.jam_mulai.slice(0, 5)} - {b.jam_selesai.slice(0, 5)} ({b.status})
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Summary Sidebar */}
        <div className="col-lg-4">
          <div className="card card-custom p-4 sticky-top" style={{ top: 24 }}>
            <h5 className="fw-bold mb-3">Ringkasan Booking</h5>

            <div className="d-flex justify-content-between mb-2">
              <span className="text-muted">Lapangan</span>
              <strong>{lapangan.namaLapangan}</strong>
            </div>
            <div className="d-flex justify-content-between mb-2">
              <span className="text-muted">Tanggal</span>
              <strong>{selectedDurasi > 0 ? dateIndo : '-'}</strong>
            </div>
            <div className="d-flex justify-content-between mb-2">
              <span className="text-muted">Waktu</span>
              <strong>{selectedDurasi > 0 ? `${startShort} - ${endShort}` : 'Belum dipilih durasi'}</strong>
            </div>
            <div className="d-flex justify-content-between mb-2">
              <span className="text-muted">Durasi</span>
              <strong>{selectedDurasi > 0 ? `${selectedDurasi} jam` : '- jam'}</strong>
            </div>
            <div className="d-flex justify-content-between mb-2">
              <span className="text-muted">Subtotal</span>
              <strong>Rp {formatRupiah(subtotal)}</strong>
            </div>

            {potongan > 0 && (
              <div className="d-flex justify-content-between mb-2 text-danger">
                <span>Diskon Weekend ({diskonPersen}%)</span>
                <strong>-Rp {formatRupiah(potongan)}</strong>
              </div>
            )}

            <hr />

            <div className="d-flex justify-content-between align-items-center mb-4">
              <h6 className="fw-bold mb-0">Total Bayar</h6>
              <h4 className="fw-bold text-success mb-0">Rp {formatRupiah(totalHarga)}</h4>
            </div>

            <button
              type="button"
              className="btn btn-success w-100 rounded-3 py-2 fw-bold"
              disabled={!isOpen || selectedDurasi === 0 || isBentrok}
              onClick={() => setShowStruk(true)}
            >
              Booking Sekarang
            </button>
          </div>
        </div>
      </div>

      {/* Modal Struk */}
      {showStruk && (
        <div className="modal d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 rounded-4">
              <div className="modal-body p-4">
                <h5 className="fw-bold mb-3 text-center">Konfirmasi Struk Booking</h5>
                <div className="p-3 rounded-4 mb-3" style={{ background: '#f8f9fa' }}>
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted">Lapangan</span>
                    <strong>{lapangan.namaLapangan}</strong>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted">Tanggal</span>
                    <strong>{dateIndo}</strong>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted">Waktu</span>
                    <strong>
                      {startShort} - {endShort}
                    </strong>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted">Durasi</span>
                    <strong>{selectedDurasi} Jam</strong>
                  </div>
                  {potongan > 0 && (
                    <div className="d-flex justify-content-between mb-2 text-danger">
                      <span>Diskon ({diskonPersen}%)</span>
                      <strong>-Rp {formatRupiah(potongan)}</strong>
                    </div>
                  )}
                  <hr />
                  <div className="d-flex justify-content-between">
                    <h6>Total Bayar</h6>
                    <h5 className="text-success fw-bold">Rp {formatRupiah(totalHarga)}</h5>
                  </div>
                </div>

                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-light w-50 rounded-3"
                    onClick={() => setShowStruk(false)}
                  >
                    Tutup
                  </button>
                  <button
                    type="button"
                    className="btn btn-success w-50 rounded-3"
                    onClick={() => {
                      setShowStruk(false);
                      setShowPembayaran(true);
                    }}
                  >
                    Bayar Sekarang
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Pembayaran */}
      {showPembayaran && (
        <div className="modal d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 rounded-4">
              <form onSubmit={handleSubmit}>
                <div className="modal-body p-4">
                  <div className="text-center mb-4">
                    <div
                      className="bg-success text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                      style={{ width: 60, height: 60 }}
                    >
                      <i className="bi bi-credit-card fs-3" />
                    </div>
                    <h4 className="fw-bold mb-1">Pembayaran Booking</h4>
                    <small className="text-muted">
                      Upload bukti pembayaran untuk verifikasi admin
                    </small>
                  </div>

                  <div className="p-3 rounded-4 mb-3" style={{ background: '#f4fff9' }}>
                    <small className="text-muted">Total Pembayaran</small>
                    <h3 className="text-success fw-bold mb-0">Rp {formatRupiah(totalHarga)}</h3>
                    {potongan > 0 && (
                      <small className="text-danger">
                        Sudah termasuk diskon {diskonPersen}%
                      </small>
                    )}
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Metode Pembayaran</label>
                    <select
                      className="form-control"
                      value={metodePembayaran}
                      onChange={(e) => setMetodePembayaran(e.target.value)}
                    >
                      <option value="Transfer Bank - BCA">Transfer Bank - BCA</option>
                      <option value="Transfer Bank - Mandiri">Transfer Bank - Mandiri</option>
                      <option value="QRIS">QRIS</option>
                      <option value="E-Wallet">E-Wallet</option>
                    </select>
                  </div>

                  <div className="p-3 rounded-4 mb-3" style={{ background: '#f8f9fa' }}>
                    <small className="text-muted">Nomor Rekening</small>
                    <h5 className="fw-bold mb-0">1234567890</h5>
                    <small>a.n Narasa Badminton</small>
                  </div>

                  <div className="mb-4">
                    <label className="form-label">Upload Bukti Pembayaran</label>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/jpg,application/pdf"
                      className="form-control"
                      required
                      onChange={(e) => setBuktiFile(e.target.files?.[0] || null)}
                    />
                  </div>

                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      className="btn btn-light w-50 rounded-3"
                      onClick={() => setShowPembayaran(false)}
                      disabled={submitting}
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="btn btn-success w-50 rounded-3"
                      disabled={submitting}
                    >
                      {submitting ? 'Mengirim...' : 'Kirim Bukti Pembayaran'}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
