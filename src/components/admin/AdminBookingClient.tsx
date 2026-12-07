'use client';

import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';

export interface AdminBookingItem {
  id: number;
  kodeBooking: string;
  namaCustomer: string;
  email: string | null;
  lapanganNama: string;
  tanggal: string;
  jamMulai: string;
  jamSelesai: string;
  totalHarga: number;
  status: string;
  pembayaranStatus: string | null;
}

export interface LapanganOption {
  id: number;
  namaLapangan: string;
  hargaPerJam: number;
}

export function AdminBookingClient({
  bookings,
  lapangans,
  totalBookings,
  totalPending,
  totalConfirmed,
}: {
  bookings: AdminBookingItem[];
  lapangans: LapanganOption[];
  totalBookings: number;
  totalPending: number;
  totalConfirmed: number;
}) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const perPage = 10;

  const [showAdd, setShowAdd] = useState(false);
  const [namaCustomer, setNamaCustomer] = useState('');
  const [email, setEmail] = useState('');
  const [lapanganId, setLapanganId] = useState(lapangans[0]?.id ? String(lapangans[0].id) : '');
  const [tanggal, setTanggal] = useState('');
  const [jamMulai, setJamMulai] = useState('08:00');
  const [jamSelesai, setJamSelesai] = useState('09:00');
  const [totalHarga, setTotalHarga] = useState('');
  const [status, setStatus] = useState('Pending');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const filtered = bookings.filter((b) => {
    const matchesSearch =
      b.kodeBooking.toLowerCase().includes(search.toLowerCase()) ||
      b.namaCustomer.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter ? b.status === statusFilter : true;
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * perPage, currentPage * perPage);

  const formatRupiah = (v: number) => new Intl.NumberFormat('id-ID').format(v);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setMessage('');

    const res = await fetch('/api/admin/booking', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nama_customer: namaCustomer,
        email,
        lapangan_id: Number(lapanganId),
        tanggal,
        jam_mulai: jamMulai,
        jam_selesai: jamSelesai,
        total_harga: Number(totalHarga),
        status,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Gagal menambah booking.');
      setSubmitting(false);
      return;
    }

    setShowAdd(false);
    setNamaCustomer('');
    setEmail('');
    setTotalHarga('');
    setMessage('Booking berhasil ditambahkan');
    setSubmitting(false);
    router.refresh();
  };

  const handleStatusChange = async (id: number, nextStatus: string) => {
    const res = await fetch(`/api/admin/booking/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      setMessage('Status booking berhasil diubah');
      router.refresh();
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin hapus booking ini?')) return;
    const res = await fetch(`/api/admin/booking/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setMessage('Booking berhasil dihapus');
      router.refresh();
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h4 className="fw-bold mb-0">Manajemen Booking</h4>
          <small className="text-dark">Kelola semua booking lapangan</small>
        </div>

        <button
          type="button"
          className="btn text-white px-4"
          style={{ background: '#475569', borderRadius: 10 }}
          onClick={() => setShowAdd(true)}
        >
          <i className="bi bi-plus-lg me-1" /> Tambah Booking
        </button>
      </div>

      {message && <div className="alert alert-success rounded-4">{message}</div>}
      {error && <div className="alert alert-danger rounded-4">{error}</div>}

      <div className="card card-custom p-4">
        <div className="row g-3 mb-3">
          <div className="col-md-8">
            <input
              type="text"
              className="form-control"
              placeholder="Cari booking ID atau nama customer..."
              style={{ height: 46, borderRadius: 12 }}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="col-md-4">
            <select
              className="form-control"
              style={{ height: 46, borderRadius: 12 }}
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Semua Status</option>
              <option value="Pending">Pending</option>
              <option value="Terkonfirmasi">Terkonfirmasi</option>
              <option value="Selesai">Selesai</option>
              <option value="Dibatalkan">Dibatalkan</option>
            </select>
          </div>
        </div>

        <div className="mb-3 d-flex gap-2 flex-wrap">
          <span className="badge bg-success-subtle text-success px-3 py-2">
            Total: {totalBookings}
          </span>
          <span className="badge bg-primary-subtle text-primary px-3 py-2">
            Pending: {totalPending}
          </span>
          <span className="badge bg-warning-subtle text-warning px-3 py-2">
            Confirmed: {totalConfirmed}
          </span>
        </div>

        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead style={{ background: '#eafff4' }}>
              <tr>
                <th>Booking ID</th>
                <th>Customer</th>
                <th>Lapangan</th>
                <th>Tanggal &amp; Waktu</th>
                <th>Total</th>
                <th>Status</th>
                <th>Pembayaran</th>
                <th style={{ width: 160 }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center text-muted py-4">
                    Belum ada data booking
                  </td>
                </tr>
              ) : (
                paginated.map((booking) => (
                  <tr key={booking.id}>
                    <td className="fw-semibold">{booking.kodeBooking}</td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <span
                          className="bg-success text-white rounded-circle d-inline-flex align-items-center justify-content-center"
                          style={{ width: 36, height: 36 }}
                        >
                          {booking.namaCustomer.slice(0, 1).toUpperCase()}
                        </span>
                        <div>
                          <strong>{booking.namaCustomer}</strong>
                          <br />
                          <small className="text-muted">{booking.email ?? '-'}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <i className="bi bi-geo-alt text-muted me-1" />
                      {booking.lapanganNama}
                    </td>
                    <td>
                      <div>
                        <i className="bi bi-calendar text-muted me-1" />
                        {booking.tanggal}
                      </div>
                      <small className="text-muted">
                        <i className="bi bi-clock me-1" />
                        {booking.jamMulai} - {booking.jamSelesai}
                      </small>
                    </td>
                    <td className="fw-bold">Rp {formatRupiah(booking.totalHarga)}</td>
                    <td>
                      {booking.status === 'Terkonfirmasi' ? (
                        <span className="badge rounded-pill bg-success-subtle text-success">
                          Terkonfirmasi
                        </span>
                      ) : booking.status === 'Pending' ? (
                        <span className="badge rounded-pill bg-warning-subtle text-warning">
                          Pending
                        </span>
                      ) : booking.status === 'Selesai' ? (
                        <span className="badge rounded-pill bg-primary-subtle text-primary">
                          Selesai
                        </span>
                      ) : (
                        <span className="badge rounded-pill bg-danger-subtle text-danger">
                          Dibatalkan
                        </span>
                      )}
                    </td>
                    <td>
                      {booking.pembayaranStatus === 'Verified' ? (
                        <span className="badge rounded-pill bg-success-subtle text-success">
                          Lunas
                        </span>
                      ) : booking.pembayaranStatus === 'Rejected' ? (
                        <span className="badge rounded-pill bg-secondary-subtle text-secondary">
                          Refund
                        </span>
                      ) : (
                        <span className="badge rounded-pill bg-warning-subtle text-warning">
                          Pending
                        </span>
                      )}
                    </td>
                    <td>
                      <div className="d-flex align-items-center gap-1">
                        <select
                          className="form-select form-select-sm"
                          value={booking.status}
                          onChange={(e) => handleStatusChange(booking.id, e.target.value)}
                          style={{ width: 120 }}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Terkonfirmasi">Terkonfirmasi</option>
                          <option value="Selesai">Selesai</option>
                          <option value="Dibatalkan">Dibatalkan</option>
                        </select>
                        <button
                          type="button"
                          className="btn btn-sm btn-link text-danger"
                          onClick={() => handleDelete(booking.id)}
                        >
                          <i className="bi bi-trash" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="d-flex justify-content-end gap-2 mt-3">
            <button
              type="button"
              className="btn btn-sm btn-light"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Prev
            </button>
            <span className="align-self-center small text-muted">
              Halaman {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              className="btn btn-sm btn-light"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        )}
      </div>

      {showAdd && (
        <div className="modal d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content border-0 rounded-4">
              <div className="modal-header">
                <h5 className="fw-bold mb-0">Tambah Booking</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowAdd(false)}
                />
              </div>

              <form onSubmit={handleCreate}>
                <div className="modal-body">
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Nama Customer</label>
                      <input
                        type="text"
                        className="form-control"
                        value={namaCustomer}
                        onChange={(e) => setNamaCustomer(e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Email</label>
                      <input
                        type="email"
                        className="form-control"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Lapangan</label>
                      <select
                        className="form-control"
                        value={lapanganId}
                        onChange={(e) => setLapanganId(e.target.value)}
                        required
                      >
                        {lapangans.map((l) => (
                          <option key={l.id} value={l.id}>
                            {l.namaLapangan} (Rp {formatRupiah(l.hargaPerJam)}/jam)
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Tanggal</label>
                      <input
                        type="date"
                        className="form-control"
                        value={tanggal}
                        onChange={(e) => setTanggal(e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-md-4 mb-3">
                      <label className="form-label">Jam Mulai</label>
                      <input
                        type="time"
                        className="form-control"
                        value={jamMulai}
                        onChange={(e) => setJamMulai(e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-md-4 mb-3">
                      <label className="form-label">Jam Selesai</label>
                      <input
                        type="time"
                        className="form-control"
                        value={jamSelesai}
                        onChange={(e) => setJamSelesai(e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-md-4 mb-3">
                      <label className="form-label">Total Harga</label>
                      <input
                        type="number"
                        className="form-control"
                        value={totalHarga}
                        onChange={(e) => setTotalHarga(e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Status</label>
                      <select
                        className="form-control"
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Terkonfirmasi">Terkonfirmasi</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-light"
                    onClick={() => setShowAdd(false)}
                  >
                    Batal
                  </button>
                  <button type="submit" className="btn btn-success" disabled={submitting}>
                    {submitting ? 'Menyimpan...' : 'Simpan'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
