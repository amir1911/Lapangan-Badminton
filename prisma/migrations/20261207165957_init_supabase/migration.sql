-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "email_verified_at" TIMESTAMP(3),
    "password" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'user',
    "photo" TEXT,
    "phone" TEXT,
    "alamat" TEXT,
    "remember_token" TEXT,
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lapangans" (
    "id" SERIAL NOT NULL,
    "nama_lapangan" TEXT NOT NULL,
    "tipe" TEXT,
    "harga_per_jam" INTEGER NOT NULL,
    "kapasitas" INTEGER,
    "fasilitas" TEXT,
    "status" TEXT NOT NULL DEFAULT 'Aktif',
    "gambar" TEXT,
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "lapangans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bookings" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER,
    "kode_booking" TEXT NOT NULL,
    "nama_customer" TEXT NOT NULL,
    "email" TEXT,
    "lapangan_id" INTEGER NOT NULL,
    "tanggal" TEXT NOT NULL,
    "jam_mulai" TEXT NOT NULL,
    "jam_selesai" TEXT NOT NULL,
    "total_harga" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Pending',
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "bookings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pembayarans" (
    "id" SERIAL NOT NULL,
    "booking_id" INTEGER NOT NULL,
    "nama_pengirim" TEXT NOT NULL,
    "metode_pembayaran" TEXT NOT NULL,
    "jumlah_bayar" INTEGER NOT NULL,
    "bukti_pembayaran" TEXT,
    "status" TEXT NOT NULL DEFAULT 'Pending',
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "pembayarans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "promos" (
    "id" SERIAL NOT NULL,
    "nama_promo" TEXT NOT NULL,
    "diskon" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Aktif',
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "promos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "bookings_kode_booking_key" ON "bookings"("kode_booking");

-- CreateIndex
CREATE UNIQUE INDEX "pembayarans_booking_id_key" ON "pembayarans"("booking_id");

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_lapangan_id_fkey" FOREIGN KEY ("lapangan_id") REFERENCES "lapangans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pembayarans" ADD CONSTRAINT "pembayarans_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE CASCADE ON UPDATE CASCADE;
