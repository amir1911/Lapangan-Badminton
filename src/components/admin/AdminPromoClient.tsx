'use client';

import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';

export interface AdminPromoItem {
  id: number;
  namaPromo: string;
  diskon: number;
  status: string;
}

export function AdminPromoClient({ promos }: { promos: AdminPromoItem[] }) {
  const router = useRouter();
  const [showAdd, setShowAdd] = useState(false);
  const [editItem, setEditItem] = useState<AdminPromoItem | null>(null);

  const [namaPromo, setNamaPromo] = useState('');
  const [diskon, setDiskon] = useState('');
  const [status, setStatus] = useState('Aktif');
  const [message, setMessage] = useState('');

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/promo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nama_promo: namaPromo,
        diskon: Number(diskon),
        status,
      }),
    });
    if (res.ok) {
      setShowAdd(false);
      setNamaPromo('');
      setDiskon('');
      setStatus('Aktif');
      setMessage('Promo berhasil ditambahkan');
      router.refresh();
    }
  };

  const handleEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editItem) return;
    const res = await fetch(`/api/admin/promo/${editItem.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nama_promo: editItem.namaPromo,
        diskon: editItem.diskon,
        status: editItem.status,
      }),
    });
    if (res.ok) {
      setEditItem(null);
      setMessage('Promo berhasil diupdate');
      router.refresh();
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin hapus promo ini?')) return;
    const res = await fetch(`/api/admin/promo/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setMessage('Promo berhasil dihapus');
      router.refresh();
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h4 className="fw-bold mb-0">Promo &amp; Membership</h4>
          <small className="text-dark">Kelola promo dan paket membership</small>
        </div>

        <button
          type="button"
          className="btn text-white px-4"
          style={{ background: '#475569', borderRadius: 10 }}
          onClick={() => setShowAdd(true)}
        >
          <i className="bi bi-plus-lg me-1" /> Tambah Promo
        </button>
      </div>

      {message && <div className="alert alert-success rounded-4">{message}</div>}

      <div className="row g-4">
        {promos.length === 0 ? (
          <div className="col-12">
            <div className="card card-custom p-5 text-center">
              <h6 className="fw-bold">Belum ada promo</h6>
              <p className="text-muted mb-0">
                Klik tombol Tambah Promo untuk membuat data baru.
              </p>
            </div>
          </div>
        ) : (
          promos.map((promo) => (
            <div className="col-12 col-md-6 col-lg-4" key={promo.id}>
              <div className="card card-custom p-4 h-100">
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <h6 className="fw-bold mb-0">{promo.namaPromo}</h6>
                  {promo.status === 'Aktif' ? (
                    <small className="text-success fw-semibold">Aktif</small>
                  ) : (
                    <small className="text-muted fw-semibold">Dinonaktifkan</small>
                  )}
                </div>

                <h2 className="fw-bold text-success mb-0">{promo.diskon}%</h2>
                <small className="text-muted">Diskon</small>

                <div className="row g-2 mt-4">
                  <div className="col-6">
                    <button
                      type="button"
                      className="btn w-100 text-success"
                      style={{ background: '#e7fff3', borderRadius: 10 }}
                      onClick={() => setEditItem({ ...promo })}
                    >
                      Edit
                    </button>
                  </div>
                  <div className="col-6">
                    <button
                      type="button"
                      className="btn w-100 text-danger"
                      style={{ background: '#ffecec', borderRadius: 10 }}
                      onClick={() => handleDelete(promo.id)}
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {showAdd && (
        <div className="modal d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 rounded-4">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Tambah Promo</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowAdd(false)}
                />
              </div>
              <form onSubmit={handleAdd}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Nama Promo</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Contoh: Diskon Weekend"
                      value={namaPromo}
                      onChange={(e) => setNamaPromo(e.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Diskon (%)</label>
                    <input
                      type="number"
                      className="form-control"
                      placeholder="Contoh: 20"
                      value={diskon}
                      onChange={(e) => setDiskon(e.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Status</label>
                    <select
                      className="form-control"
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                    >
                      <option value="Aktif">Aktif</option>
                      <option value="Nonaktif">Nonaktif</option>
                    </select>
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
                  <button type="submit" className="btn btn-success">
                    Simpan Promo
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {editItem && (
        <div className="modal d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 rounded-4">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Edit Promo</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setEditItem(null)}
                />
              </div>
              <form onSubmit={handleEdit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Nama Promo</label>
                    <input
                      type="text"
                      className="form-control"
                      value={editItem.namaPromo}
                      onChange={(e) =>
                        setEditItem({ ...editItem, namaPromo: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Diskon (%)</label>
                    <input
                      type="number"
                      className="form-control"
                      value={editItem.diskon}
                      onChange={(e) =>
                        setEditItem({ ...editItem, diskon: Number(e.target.value) })
                      }
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Status</label>
                    <select
                      className="form-control"
                      value={editItem.status}
                      onChange={(e) =>
                        setEditItem({ ...editItem, status: e.target.value })
                      }
                    >
                      <option value="Aktif">Aktif</option>
                      <option value="Nonaktif">Nonaktif</option>
                    </select>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-light"
                    onClick={() => setEditItem(null)}
                  >
                    Batal
                  </button>
                  <button type="submit" className="btn btn-success">
                    Simpan Perubahan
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
