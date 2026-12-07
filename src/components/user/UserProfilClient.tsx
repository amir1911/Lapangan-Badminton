'use client';

import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';

interface UserProfilClientProps {
  user: {
    name: string;
    email: string;
    phone: string;
    alamat: string;
    photoUrl: string | null;
  };
  totalBooking: number;
  bookingBulanIni: number;
}

export function UserProfilClient({
  user,
  totalBooking,
  bookingBulanIni,
}: UserProfilClientProps) {
  const router = useRouter();
  const { update } = useSession();

  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [alamat, setAlamat] = useState(user.alamat);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(user.photoUrl);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess('');
    setError('');

    try {
      const fd = new FormData();
      fd.append('name', name);
      fd.append('phone', phone);
      fd.append('alamat', alamat);
      if (photoFile) {
        fd.append('photo', photoFile);
      }

      const res = await fetch('/api/user/profil', {
        method: 'POST',
        body: fd,
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal memperbarui profil.');
        setSaving(false);
        return;
      }

      await update({
        name: data.user.name,
        photo: data.user.photo,
      });

      setSuccess('Profil berhasil diupdate');
      setSaving(false);
      router.refresh();
    } catch {
      setError('Terjadi kesalahan saat memperbarui profil.');
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h3 className="fw-bold mb-1">Profil Saya</h3>
          <p className="text-muted mb-0">Kelola informasi akun dan foto profil Anda</p>
        </div>

        <div className="bg-white px-3 py-2 rounded-pill shadow-sm d-flex align-items-center gap-2">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt={name}
              style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover' }}
            />
          ) : (
            <i className="bi bi-person-circle text-success fs-5" />
          )}
          <span className="fw-semibold">{name}</span>
        </div>
      </div>

      {success && <div className="alert alert-success rounded-4">{success}</div>}
      {error && <div className="alert alert-danger rounded-4">{error}</div>}

      <div className="row g-4">
        <div className="col-lg-4">
          <div className="card card-custom p-4 text-center">
            <div className="mb-3">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt={name}
                  style={{
                    width: 110,
                    height: 110,
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '4px solid #dcfce7',
                  }}
                />
              ) : (
                <div
                  className="mx-auto d-flex align-items-center justify-content-center fw-bold text-white"
                  style={{
                    width: 110,
                    height: 110,
                    borderRadius: '50%',
                    background: '#12bd7a',
                    fontSize: 38,
                  }}
                >
                  {name.slice(0, 1).toUpperCase()}
                </div>
              )}
            </div>

            <h5 className="fw-bold mb-1">{name}</h5>
            <p className="text-muted small mb-4">{user.email}</p>

            <div className="row g-2">
              <div className="col-6">
                <div className="p-3 rounded-4" style={{ background: '#f0fdf5' }}>
                  <h4 className="fw-bold text-success mb-0">{totalBooking}</h4>
                  <small className="text-muted">Total Booking</small>
                </div>
              </div>
              <div className="col-6">
                <div className="p-3 rounded-4" style={{ background: '#f0fdf5' }}>
                  <h4 className="fw-bold text-success mb-0">{bookingBulanIni}</h4>
                  <small className="text-muted">Bulan Ini</small>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="card card-custom p-4">
            <h5 className="fw-bold mb-4">Edit Informasi Profil</h5>

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label fw-semibold">Nama Lengkap</label>
                <input
                  type="text"
                  className="form-control rounded-3"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">Email</label>
                <input
                  type="email"
                  className="form-control rounded-3 bg-light"
                  value={user.email}
                  disabled
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">Nomor Telepon</label>
                <input
                  type="text"
                  className="form-control rounded-3"
                  placeholder="08xxxxxxxxxx"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">Alamat</label>
                <textarea
                  rows={3}
                  className="form-control rounded-3"
                  placeholder="Masukkan alamat lengkap"
                  value={alamat}
                  onChange={(e) => setAlamat(e.target.value)}
                />
              </div>

              <div className="mb-4">
                <label className="form-label fw-semibold">Foto Profil</label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/jpg"
                  className="form-control rounded-3"
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    setPhotoFile(file);
                    if (file) {
                      setPreviewUrl(URL.createObjectURL(file));
                    }
                  }}
                />
              </div>

              <div className="d-flex gap-2">
                <Link href="/user/dashboard" className="btn btn-light rounded-3 px-4">
                  Batal
                </Link>
                <button type="submit" className="btn btn-success rounded-3 px-4" disabled={saving}>
                  {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
