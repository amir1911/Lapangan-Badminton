'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';

export interface LaporanBookingItem {
  id: number;
  tanggal: string;
  namaCustomer: string;
  lapanganNama: string;
  totalHarga: number;
  status: string;
  pembayaranStatus: string | null;
}

export function AdminLaporanClient({
  bookings,
  totalBooking,
  totalPendapatan,
  bookingSelesai,
  initialMulai,
  initialAkhir,
}: {
  bookings: LaporanBookingItem[];
  totalBooking: number;
  totalPendapatan: number;
  bookingSelesai: number;
  initialMulai: string;
  initialAkhir: string;
}) {
  const router = useRouter();
  const [tanggalMulai, setTanggalMulai] = useState(initialMulai);
  const [tanggalAkhir, setTanggalAkhir] = useState(initialAkhir);
  const [page, setPage] = useState(1);
  const perPage = 10;

  const totalPages = Math.max(1, Math.ceil(bookings.length / perPage));
  const currentPage = Math.min(page, totalPages);
  const paginated = bookings.slice((currentPage - 1) * perPage, currentPage * perPage);

  const formatRupiah = (v: number) => new Intl.NumberFormat('id-ID').format(v);

  const queryStr =
    initialMulai && initialAkhir
      ? `?tanggal_mulai=${encodeURIComponent(initialMulai)}&tanggal_akhir=${encodeURIComponent(
          initialAkhir
        )}`
      : '';

  const handleFilter = (e: FormEvent) => {
    e.preventDefault();
    if (tanggalMulai && tanggalAkhir) {
      router.push(
        `/admin/laporan?tanggal_mulai=${encodeURIComponent(
          tanggalMulai
        )}&tanggal_akhir=${encodeURIComponent(tanggalAkhir)}`
      );
    } else {
      router.push('/admin/laporan');
    }
  };

  return (
    <div>
      <div className="mb-4">
        <h4 className="fw-bold mb-0">Laporan</h4>
        <small className="text-dark">Export dan analisis data sistem</small>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-md-5">
          <div className="card card-custom p-4 h-100">
            <h6 className="fw-bold mb-3">Filter Laporan</h6>

            <form onSubmit={handleFilter}>
              <div className="mb-3">
                <label className="small-text text-muted mb-1">Tanggal Mulai</label>
                <input
                  type="date"
                  className="form-control"
                  style={{ height: 46, borderRadius: 12 }}
                  value={tanggalMulai}
                  onChange={(e) => setTanggalMulai(e.target.value)}
                />
              </div>

              <div className="mb-3">
                <label className="small-text text-muted mb-1">Tanggal Akhir</label>
                <input
                  type="date"
                  className="form-control"
                  style={{ height: 46, borderRadius: 12 }}
                  value={tanggalAkhir}
                  onChange={(e) => setTanggalAkhir(e.target.value)}
                />
              </div>

              <div className="mb-3">
                <label className="small-text text-muted mb-1">Jenis Laporan</label>
                <select className="form-control" style={{ height: 46, borderRadius: 12 }}>
                  <option value="pendapatan">Pendapatan</option>
                </select>
              </div>

              <button
                type="submit"
                className="btn btn-success w-100"
                style={{ height: 46, borderRadius: 12 }}
              >
                Tampilkan Laporan
              </button>

              {(initialMulai || initialAkhir) && (
                <Link
                  href="/admin/laporan"
                  className="btn btn-light w-100 mt-2 d-flex align-items-center justify-content-center"
                  style={{ height: 46, borderRadius: 12 }}
                >
                  Reset Filter
                </Link>
              )}
            </form>
          </div>
        </div>

        <div className="col-md-7">
          <div className="card card-custom p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
              <h6 className="fw-bold mb-0">Ringkasan Periode</h6>

              {initialMulai && initialAkhir ? (
                <span className="badge bg-success-subtle text-success px-3 py-2 rounded-pill">
                  {initialMulai} s/d {initialAkhir}
                </span>
              ) : (
                <span className="badge bg-light text-muted px-3 py-2 rounded-pill">
                  Semua Data
                </span>
              )}
            </div>

            <div className="p-3 rounded-4 mb-3" style={{ background: '#f3f4f6' }}>
              <small className="text-muted">Total Booking</small>
              <h5 className="fw-bold mb-0">{totalBooking}</h5>
            </div>

            <div className="p-3 rounded-4 mb-3" style={{ background: '#f3f4f6' }}>
              <small className="text-muted">Total Pendapatan</small>
              <h5 className="fw-bold mb-0 text-success">
                Rp {formatRupiah(totalPendapatan)}
              </h5>
            </div>

            <div className="p-3 rounded-4" style={{ background: '#f3f4f6' }}>
              <small className="text-muted">Booking Terkonfirmasi</small>
              <h5 className="fw-bold mb-0">{bookingSelesai}</h5>
            </div>
          </div>
        </div>
      </div>

      <div className="card card-custom p-4">
        <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
          <h6 className="fw-bold mb-0">Data Laporan</h6>

          <div className="d-flex gap-2">
            <a
              href={`/api/admin/laporan/excel${queryStr}`}
              className="btn btn-sm text-primary"
              style={{ background: '#dbeafe', borderRadius: 10 }}
            >
              <i className="bi bi-file-earmark-excel me-1" /> Export Excel
            </a>

            <a
              href={`/api/admin/laporan/pdf${queryStr}`}
              className="btn btn-sm text-danger"
              style={{ background: '#ffe4e6', borderRadius: 10 }}
            >
              <i className="bi bi-file-earmark-pdf me-1" /> Export PDF
            </a>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead style={{ background: '#f3f4f6' }}>
              <tr>
                <th>Tanggal</th>
                <th>Customer</th>
                <th>Lapangan</th>
                <th>Total Bayar</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center text-muted py-4">
                    Belum ada data laporan.
                  </td>
                </tr>
              ) : (
                paginated.map((b) => (
                  <tr key={b.id}>
                    <td>{b.tanggal}</td>
                    <td>{b.namaCustomer}</td>
                    <td>{b.lapanganNama}</td>
                    <td>Rp {formatRupiah(b.totalHarga)}</td>
                    <td>
                      <span
                        className={`badge rounded-pill ${
                          b.status === 'Terkonfirmasi'
                            ? 'bg-success-subtle text-success'
                            : b.status === 'Selesai'
                            ? 'bg-primary-subtle text-primary'
                            : 'bg-warning-subtle text-warning'
                        }`}
                      >
                        {b.status}
                      </span>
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
    </div>
  );
}
