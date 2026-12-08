-- CreateIndex
CREATE INDEX "bookings_user_id_idx" ON "bookings"("user_id");

-- CreateIndex
CREATE INDEX "bookings_lapangan_id_tanggal_status_idx" ON "bookings"("lapangan_id", "tanggal", "status");

-- CreateIndex
CREATE INDEX "bookings_status_idx" ON "bookings"("status");

-- CreateIndex
CREATE INDEX "bookings_tanggal_idx" ON "bookings"("tanggal");

-- CreateIndex
CREATE INDEX "lapangans_status_idx" ON "lapangans"("status");

-- CreateIndex
CREATE INDEX "pembayarans_status_idx" ON "pembayarans"("status");

-- CreateIndex
CREATE INDEX "promos_status_idx" ON "promos"("status");
