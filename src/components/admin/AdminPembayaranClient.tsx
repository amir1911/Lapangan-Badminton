'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export interface AdminPembayaranItem {
  id: number;
  namaPengirim: string;
  metodePembayaran: string;
  jumlahBayar: number;
  buktiUrl: string | null;
  status: string;
  kodeBooking: string;
  namaCustomer: string;
  lapanganNama: string;
  tanggal: string;
}

export function AdminPembayaranClient({
  pembayarans,
  totalPending,
  totalVerified,
  totalRejected,
}: {
  pembayarans: AdminPembayaranItem[];
  totalPending: number;
  totalVerified: number;
  totalRejected: number;
}) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [previewImg, setPreviewImg] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const perPage = 6;

  const filtered = pembayarans.filter((p) => {
    const q = search.toLowerCase();
    const matchesSearch =
      String(p.id).includes(q) ||
      p.namaCustomer.toLowerCase().includes(q) ||
      p.kodeBooking.toLowerCase().includes(q);
    const matchesStatus = statusFilter ? p.status === statusFilter : true;
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * perPage, currentPage * perPage);

  const formatRupiah = (v: number) => new Intl.NumberFormat('id-ID').format(v);

  const handleAction = async (id: number, action: 'verifikasi' | 'tolak') => {
    const res = await fetch(`/api/admin/pembayaran/${id}/${action}`, {
      method: 'PUT',
    });
    if (res.ok) {
      setMessage(
        action === 'verifikasi'
          ? 'Pembayaran berhasil diverifikasi'
          : 'Pembayaran berhasil ditolak'
      );
      router.refresh();
    }
  };

  return (
    <div>
      <div className="mb-4">
        <h4 className="fw-bold mb-0">Verifikasi Pembayaran</h4>
        <small className="text-dark">Verifikasi bukti pembayaran customer</small>
      </div>

      {message && <div className="alert alert-success rounded-4">{message}</div>}

      <div className="card card-custom border-0 rounded-4 p-4">
        <div className="row g-3 mb-4">
          <div className="col-md-8">
            <input
              type="text"
              className="form-control"
              placeholder="Cari payment ID atau nama customer..."
              style={{ height: 50, borderRadius: 16 }}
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
              style={{ height: 50, borderRadius: 16 }}
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Semua Status</option>
              <option value="Pending">Pending</option>
              <option value="Verified">Verified</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        <div className="mb-4 d-flex gap-2 flex-wrap">
          <span className="badge bg-warning-subtle text-warning px-3 py-2 rounded-pill">
            Pending: {totalPending}
          </span>
          <span className="badge bg-success-subtle text-success px-3 py-2 rounded-pill">
            Verified: {totalVerified}
          </span>
          <span className="badge bg-danger-subtle text-danger px-3 py-2 rounded-pill">
            Rejected: {totalRejected}
          </span>
        </div>

        <div className="row g-4">
          {paginated.length === 0 ? (
            <div className="col-12 text-center text-muted py-5">
              Belum ada data pembayaran
            </div>
          ) : (
            paginated.map((p) => (
              <div className="col-12 col-md-6 col-lg-4" key={p.id}>
                <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <div>
                      <small className="text-muted">{p.kodeBooking}</small>
                      <h6 className="fw-bold mb-0">{p.namaCustomer}</h6>
                    </div>
                    {p.status === 'Verified' ? (
                      <span className="badge bg-success rounded-pill">Verified</span>
                    ) : p.status === 'Rejected' ? (
                      <span className="badge bg-danger rounded-pill">Rejected</span>
                    ) : (
                      <span className="badge bg-warning text-dark rounded-pill">Pending</span>
                    )}
                  </div>

                  <p className="text-muted small mb-2">
                    {p.lapanganNama} · {p.tanggal}
                  </p>
                  <p className="small mb-2">
                    Metode: <strong>{p.metodePembayaran}</strong>
                  </p>
                  <h5 className="fw-bold text-success mb-3">
                    Rp {formatRupiah(p.jumlahBayar)}
                  </h5>

                  {p.buktiUrl && (
                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm rounded-3 mb-3"
                      onClick={() => setPreviewImg(p.buktiUrl)}
                    >
                      <i className="bi bi-image me-1" /> Lihat Bukti Bayar
                    </button>
                  )}

                  {p.status === 'Pending' && (
                    <div className="d-flex gap-2 mt-auto">
                      <button
                        type="button"
                        className="btn btn-success btn-sm w-50 rounded-3"
                        onClick={() => handleAction(p.id, 'verifikasi')}
                      >
                        <i className="bi bi-check-lg me-1" /> Verifikasi
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm w-50 rounded-3"
                        onClick={() => handleAction(p.id, 'tolak')}
                      >
                        <i className="bi bi-x-lg me-1" /> Tolak
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {totalPages > 1 && (
          <div className="d-flex justify-content-center gap-2 mt-4">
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

      {previewImg && (
        <div
          className="modal d-block"
          style={{ background: 'rgba(0,0,0,0.7)' }}
          onClick={() => setPreviewImg(null)}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 rounded-4 p-2">
              <img
                src={previewImg}
                alt="Bukti Pembayaran"
                className="w-100 rounded-3"
                style={{ maxHeight: '75vh', objectFit: 'contain' }}
              />
              <button
                type="button"
                className="btn btn-light mt-2"
                onClick={() => setPreviewImg(null)}
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
