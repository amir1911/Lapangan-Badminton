'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';

export function AdminLapanganEditClient({
  lapangan,
}: {
  lapangan: {
    id: number;
    namaLapangan: string;
    tipe: string;
    hargaPerJam: number;
    kapasitas: string;
    fasilitas: string;
    status: string;
    gambarUrl: string | null;
  };
}) {
  const router = useRouter();
  const [namaLapangan, setNamaLapangan] = useState(lapangan.namaLapangan);
  const [tipe, setTipe] = useState(lapangan.tipe || 'Standard');
  const [hargaPerJam, setHargaPerJam] = useState(String(lapangan.hargaPerJam));
  const [kapasitas, setKapasitas] = useState(lapangan.kapasitas);
  const [fasilitas, setFasilitas] = useState(lapangan.fasilitas);
  const [status, setStatus] = useState(lapangan.status);
  const [gambarFile, setGambarFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const fd = new FormData();
      fd.append('nama_lapangan', namaLapangan);
      fd.append('tipe', tipe);
      fd.append('harga_per_jam', hargaPerJam);
      fd.append('kapasitas', kapasitas);
      fd.append('fasilitas', fasilitas);
      fd.append('status', status);
      if (gambarFile) fd.append('gambar', gambarFile);

      const res = await fetch(`/api/admin/lapangan/${lapangan.id}`, {
        method: 'PUT',
        body: fd,
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal mengupdate lapangan.');
        setSubmitting(false);
        return;
      }

      router.push('/admin/lapangan');
      router.refresh();
    } catch {
      setError('Terjadi kesalahan jaringan.');
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="mb-3">
        <Link href="/admin/lapangan" className="text-white text-decoration-none small fw-semibold">
          <i className="bi bi-arrow-left me-1" /> Kembali
        </Link>
        <h4 className="fw-bold text-white mt-1 mb-0">Edit Lapangan</h4>
      </div>

      {error && <div className="alert alert-danger rounded-4">{error}</div>}

      <div className="card card-custom p-4">
        <form onSubmit={handleSubmit}>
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

            <div className="col-12 mb-3">
              <label className="form-label">Ganti Foto Lapangan (opsional)</label>
              <input
                type="file"
                accept="image/*"
                className="form-control"
                onChange={(e) => setGambarFile(e.target.files?.[0] || null)}
              />
              {lapangan.gambarUrl && (
                <img
                  src={lapangan.gambarUrl}
                  alt={namaLapangan}
                  className="mt-2 rounded-3"
                  style={{ height: 90, objectFit: 'cover' }}
                />
              )}
            </div>
          </div>

          <div className="d-flex gap-2">
            <Link href="/admin/lapangan" className="btn btn-light">
              Batal
            </Link>
            <button type="submit" className="btn btn-success" disabled={submitting}>
              {submitting ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
