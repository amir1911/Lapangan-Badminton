'use client';

import Link from 'next/link';
import { useState } from 'react';

export interface UserLapanganItem {
  id: number;
  namaLapangan: string;
  tipe: string | null;
  hargaPerJam: number;
  kapasitas: number | null;
  fasilitas: string | null;
  status: string;
  gambarUrl: string;
}

export function UserLapanganClient({
  lapangans,
  userName,
}: {
  lapangans: UserLapanganItem[];
  userName: string;
}) {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'Aktif'>('all');

  const filtered = lapangans.filter((lap) => {
    const matchesSearch = lap.namaLapangan.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filterStatus === 'all' ? true : lap.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const formatRupiah = (v: number) => new Intl.NumberFormat('id-ID').format(v);

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h3 className="fw-bold mb-1">Daftar Lapangan</h3>
          <p className="mb-0">Pilih lapangan favorit Anda dan booking sekarang</p>
        </div>

        <div className="bg-white px-3 py-2 rounded-pill shadow-sm">
          <i className="bi bi-person-circle text-success me-1" />
          {userName}
        </div>
      </div>

      <div className="d-flex gap-3 mb-4 flex-wrap">
        <input
          type="text"
          className="form-control"
          placeholder="Cari lapangan..."
          style={{ height: 45, borderRadius: 12, maxWidth: 420 }}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button
          type="button"
          className={`btn px-4 rounded-3 ${filterStatus === 'all' ? 'btn-success' : 'btn-light'}`}
          onClick={() => setFilterStatus('all')}
        >
          Semua
        </button>
        <button
          type="button"
          className={`btn px-4 rounded-3 ${filterStatus === 'Aktif' ? 'btn-success' : 'btn-light'}`}
          onClick={() => setFilterStatus('Aktif')}
        >
          Tersedia
        </button>
      </div>

      <div className="row g-4">
        {filtered.length === 0 ? (
          <div className="col-12">
            <div className="card card-custom p-5 text-center text-muted">
              Belum ada lapangan yang sesuai.
            </div>
          </div>
        ) : (
          filtered.map((lapangan) => (
            <div className="col-12 col-md-6 col-lg-4" key={lapangan.id}>
              <div className="card border-0 shadow-sm rounded-4 overflow-hidden h-100">
                <div className="position-relative">
                  <img
                    src={lapangan.gambarUrl}
                    alt={lapangan.namaLapangan}
                    style={{ height: 180, width: '100%', objectFit: 'cover' }}
                  />

                  {lapangan.status === 'Aktif' ? (
                    <span className="badge bg-success position-absolute top-0 end-0 m-3 rounded-pill">
                      Tersedia
                    </span>
                  ) : (
                    <span className="badge bg-warning text-dark position-absolute top-0 end-0 m-3 rounded-pill">
                      Maintenance
                    </span>
                  )}
                </div>

                <div className="p-4">
                  <h6 className="fw-bold mb-2">{lapangan.namaLapangan}</h6>

                  <small className="text-muted d-block mb-2">
                    <i className="bi bi-people me-1" />
                    {lapangan.kapasitas ?? '2-4'} pemain
                  </small>

                  <small className="text-warning d-block mb-3">
                    <i className="bi bi-star-fill me-1" /> 4.8{' '}
                    <span className="text-muted">(124 review)</span>
                  </small>

                  <div className="mb-3">
                    {lapangan.fasilitas ? (
                      lapangan.fasilitas.split(',').map((f, i) => (
                        <span key={i} className="badge bg-success-subtle text-success me-1">
                          {f.trim()}
                        </span>
                      ))
                    ) : (
                      <span className="badge bg-light text-muted">Belum ada fasilitas</span>
                    )}
                  </div>

                  <hr />

                  <small className="text-muted">Harga per jam</small>

                  <div className="d-flex justify-content-between align-items-center">
                    <h5 className="fw-bold mb-0">Rp {formatRupiah(lapangan.hargaPerJam)}</h5>

                    <Link
                      href={`/user/booking/${lapangan.id}`}
                      className="btn btn-success rounded-pill px-4"
                    >
                      Booking
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
