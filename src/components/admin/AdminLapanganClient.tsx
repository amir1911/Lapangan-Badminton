'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';

export interface AdminLapanganItem {
  id: number;
  namaLapangan: string;
  tipe: string | null;
  hargaPerJam: number;
  kapasitas: number | null;
  fasilitas: string | null;
  status: string;
  gambarUrl: string | null;
}

export function AdminLapanganClient({ lapangans }: { lapangans: AdminLapanganItem[] }) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [namaLapangan, setNamaLapangan] = useState('');
  const [tipe, setTipe] = useState('Premium');
  const [hargaPerJam, setHargaPerJam] = useState('');
  const [kapasitas, setKapasitas] = useState('4');
  const [fasilitas, setFasilitas] = useState('');
  const [status, setStatus] = useState('Aktif');
  const [gambarFile, setGambarFile] = useState<File | null>(null);

  const filtered = lapangans.filter(
    (l) =>
      l.namaLapangan.toLowerCase().includes(search.toLowerCase()) ||
      (l.tipe || '').toLowerCase().includes(search.toLowerCase())
  );

  const formatRupiah = (v: number) => new Intl.NumberFormat('id-ID').format(v);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setMessage('');

    try {
      const fd = new FormData();
      fd.append('nama_lapangan', namaLapangan);
      fd.append('tipe', tipe);
      fd.append('harga_per_jam', hargaPerJam);
      fd.append('kapasitas', kapasitas);
      fd.append('fasilitas', fasilitas);
      fd.append('status', status);
      if (gambarFile) fd.append('gambar', gambarFile);

      const res = await fetch('/api/admin/lapangan', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal menambah lapangan');
        setSubmitting(false);
        return;
      }

      setShowModal(false);
      setNamaLapangan('');
      setHargaPerJam('');
      setFasilitas('');
      setGambarFile(null);
      setMessage('Data lapangan berhasil ditambahkan');
      setSubmitting(false);
      router.refresh();
    } catch {
      setError('Terjadi kesalahan jaringan.');
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin hapus?')) return;
    const res = await fetch(`/api/admin/lapangan/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setMessage('Data lapangan berhasil dihapus');
      router.refresh();
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <div>
          <h4 className="fw-bold mb-0">Manajemen Lapangan</h4>
          <small className="text-dark">Kelola semua lapangan badminton</small>
        </div>

        <button
          type="button"
          className="btn text-white px-4"
          style={{ background: '#475569', borderRadius: 10 }}
          onClick={() => setShowModal(true)}
        >
          <i className="bi bi-plus-lg me-1" /> Tambah Lapangan
        </button>
      </div>

      {message && <div className="alert alert-success rounded-4">{message}</div>}
      {error && <div className="alert alert-danger rounded-4">{error}</div>}

      <div className="card card-custom p-4">
        <div className="mb-4">
          <input
            type="text"
            className="form-control"
            placeholder="Cari lapangan..."
            style={{ height: 46, borderRadius: 12 }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead style={{ background: '#eafff4' }}>
              <tr>
                <th>Foto</th>
                <th>Nama Lapangan</th>
                <th>Tipe</th>
                <th>Harga/Jam</th>
                <th>Kapasitas</th>
                <th>Status</th>
                <th style={{ width: 110 }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center text-muted py-4">
                    Belum ada data lapangan
                  </td>
                </tr>
              ) : (
                filtered.map((lap) => (
                  <tr key={lap.id}>
                    <td>
                      {lap.gambarUrl ? (
                        <img
                          src={lap.gambarUrl}
                          alt={lap.namaLapangan}
                          style={{ width: 60, height: 45, objectFit: 'cover', borderRadius: 8 }}
                        />
                      ) : (
                        <span className="text-muted">-</span>
                      )}
                    </td>
                    <td>
                      <strong>{lap.namaLapangan}</strong>
                    </td>
                    <td>{lap.tipe ?? '-'}</td>
                    <td>Rp {formatRupiah(lap.hargaPerJam)}</td>
                    <td>{lap.kapasitas ?? '-'} pemain</td>
                    <td>
                      {lap.status === 'Aktif' ? (
                        <span className="badge bg-success">Aktif</span>
                      ) : (
                        <span className="badge bg-warning text-dark">Maintenance</span>
                      )}
                    </td>
                    <td>
                      <Link
                        href={`/admin/lapangan/${lap.id}/edit`}
                        className="btn btn-sm btn-link text-primary"
                      >
                        <i className="bi bi-pencil-square" />
                      </Link>
                      <button
                        type="button"
                        className="btn btn-sm btn-link text-danger"
                        onClick={() => handleDelete(lap.id)}
                      >
                        <i className="bi bi-trash" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content border-0 rounded-4">
              <div className="modal-header">
                <h5 className="fw-bold mb-0">Tambah Lapangan</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowModal(false)}
                />
              </div>

              <form onSubmit={handleCreate}>
                <div className="modal-body">
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Nama Lapangan</label>
                      <input
                        type="text"
                        className="form-control"
                        value={namaLapangan}
                        onChange={(e) => setNamaLapangan(e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Tipe</label>
                      <select
                        className="form-control"
                        value={tipe}
                        onChange={(e) => setTipe(e.target.value)}
                      >
                        <option value="Premium">Premium</option>
                        <option value="Standard">Standard</option>
                        <option value="VIP">VIP</option>
                        <option value="Economy">Economy</option>
                      </select>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Harga per Jam</label>
                      <input
                        type="number"
                        className="form-control"
                        value={hargaPerJam}
                        onChange={(e) => setHargaPerJam(e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Kapasitas</label>
                      <input
                        type="number"
                        className="form-control"
                        value={kapasitas}
                        onChange={(e) => setKapasitas(e.target.value)}
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Fasilitas</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="AC, Karpet BWF, Lampu LED"
                        value={fasilitas}
                        onChange={(e) => setFasilitas(e.target.value)}
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Status</label>
                      <select
                        className="form-control"
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                      >
                        <option value="Aktif">Aktif</option>
                        <option value="Maintenance">Maintenance</option>
                      </select>
                    </div>
                    <div className="col-12 mb-2">
                      <label className="form-label">Foto Lapangan</label>
                      <input
                        type="file"
                        accept="image/*"
                        className="form-control"
                        onChange={(e) => setGambarFile(e.target.files?.[0] || null)}
                      />
                    </div>
                  </div>
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-light"
                    onClick={() => setShowModal(false)}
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
