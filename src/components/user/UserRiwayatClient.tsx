'use client';

import { useState } from 'react';

export interface RiwayatBookingItem {
  id: number;
  kodeBooking: string;
  lapanganNama: string;
  tanggal: string;
  jamMulai: string;
  jamSelesai: string;
  totalHarga: number;
  status: string;
  pembayaranStatus: string | null;
}

export function UserRiwayatClient({
  bookings,
  userName,
  bookedSuccess,
}: {
  bookings: RiwayatBookingItem[];
  userName: string;
  bookedSuccess: boolean;
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const perPage = 10;

  const filtered = bookings.filter((b) => {
    const matchesSearch =
      b.kodeBooking.toLowerCase().includes(search.toLowerCase()) ||
      b.lapanganNama.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter ? b.status === statusFilter : true;
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * perPage, currentPage * perPage);

  const formatRupiah = (v: number) => new Intl.NumberFormat('id-ID').format(v);

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h3 className="fw-bold mb-1">Riwayat Booking</h3>
          <p className="mb-0 text-muted">Lihat semua booking yang pernah Anda lakukan</p>
        </div>

        <div className="bg-white px-3 py-2 rounded-pill shadow-sm">
          <i className="bi bi-person-circle text-success me-1" />
          {userName}
        </div>
      </div>

      {bookedSuccess && (
        <div className="alert alert-success rounded-4 border-0 shadow-sm mb-4">
          Booking berhasil dikirim, menunggu verifikasi admin.
        </div>
      )}

      <div className="card card-custom border-0 rounded-4 shadow-sm p-4">
        <div className="row mb-4 g-3">
          <div className="col-md-6">
            <div className="position-relative">
              <i
                className="bi bi-search position-absolute"
                style={{ top: 12, left: 14, color: '#999' }}
              />
              <input
                type="text"
                className="form-control rounded-3 ps-5"
                placeholder="Cari kode booking / lapangan..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>
          </div>

          <div className="col-md-3">
            <select
              className="form-select rounded-3"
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
              <option value="Dibatalkan">Ditolak</option>
            </select>
          </div>

          <div className="col-md-3">
            <div className="bg-light rounded-3 px-3 py-2 text-center">
              <small className="text-muted">Total Booking</small>
              <h5 className="fw-bold mb-0 text-success">{filtered.length}</h5>
            </div>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Kode</th>
                <th>Lapangan</th>
                <th>Tanggal</th>
                <th>Waktu</th>
                <th>Harga</th>
                <th>Status</th>
                <th>Pembayaran</th>
                <th style={{ width: 220 }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center text-muted py-4">
                    Belum ada riwayat booking.
                  </td>
                </tr>
              ) : (
                paginated.map((booking) => (
                  <tr key={booking.id}>
                    <td>
                      <strong>{booking.kodeBooking}</strong>
                    </td>
                    <td>{booking.lapanganNama}</td>
                    <td>{booking.tanggal}</td>
                    <td>
                      {booking.jamMulai} - {booking.jamSelesai}
                    </td>
                    <td>Rp {formatRupiah(booking.totalHarga)}</td>
                    <td>
                      {booking.status === 'Terkonfirmasi' ? (
                        <span className="badge bg-success px-3 py-2 rounded-pill">
                          Terkonfirmasi
                        </span>
                      ) : booking.status === 'Selesai' ? (
                        <span className="badge bg-primary px-3 py-2 rounded-pill">Selesai</span>
                      ) : booking.status === 'Ditolak' || booking.status === 'Dibatalkan' ? (
                        <span className="badge bg-danger px-3 py-2 rounded-pill">
                          {booking.status}
                        </span>
                      ) : (
                        <span className="badge bg-warning text-dark px-3 py-2 rounded-pill">
                          Pending
                        </span>
                      )}
                    </td>
                    <td>
                      {booking.pembayaranStatus === 'Verified' ? (
                        <span className="badge bg-success-subtle text-success rounded-pill px-3 py-1">
                          Lunas
                        </span>
                      ) : booking.pembayaranStatus === 'Rejected' ? (
                        <span className="badge bg-danger-subtle text-danger rounded-pill px-3 py-1">
                          Ditolak
                        </span>
                      ) : (
                        <span className="badge bg-warning-subtle text-warning rounded-pill px-3 py-1">
                          Pending
                        </span>
                      )}
                    </td>
                    <td>
                      <a
                        href={`/api/user/booking/${booking.id}/pdf`}
                        className="btn btn-sm btn-outline-success rounded-pill px-3"
                      >
                        <i className="bi bi-file-earmark-pdf me-1" /> Kartu Booking
                      </a>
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
              Halaman {currentPage} dari {totalPages}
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
    </div>
  );
}
