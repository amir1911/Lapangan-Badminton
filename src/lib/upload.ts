import crypto from 'crypto';
import { getSupabaseAdmin, STORAGE_BUCKETS } from './supabase';

export type UploadFolder = 'lapangan' | 'bukti_pembayaran' | 'profile';

const IMAGE_MIME_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const PAYMENT_PROOF_MIME_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'application/pdf': 'pdf',
};

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

function getBucketForFolder(folder: UploadFolder): string {
  switch (folder) {
    case 'bukti_pembayaran':
      return STORAGE_BUCKETS.PAYMENT_PROOFS;
    case 'lapangan':
      return STORAGE_BUCKETS.COURT_IMAGES;
    case 'profile':
      return STORAGE_BUCKETS.PROFILE_PHOTOS;
  }
}

export async function saveUploadedFile(
  file: File,
  folder: UploadFolder
): Promise<string> {
  const allowedMap =
    folder === 'bukti_pembayaran' ? PAYMENT_PROOF_MIME_TYPES : IMAGE_MIME_TYPES;

  const safeExt = allowedMap[file.type];
  if (!safeExt) {
    throw new Error(
      folder === 'bukti_pembayaran'
        ? 'Format bukti pembayaran harus JPG, JPEG, PNG, atau PDF.'
        : 'Format gambar harus JPG, JPEG, PNG, atau WEBP.'
    );
  }

  if (file.size <= 0) {
    throw new Error('File yang diunggah kosong.');
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error('Ukuran file maksimal 5 MB.');
  }

  const uniqueName = `${Date.now()}-${crypto.randomUUID()}.${safeExt}`;
  const objectPath = `${folder}/${uniqueName}`;
  const bucket = getBucketForFolder(folder);

  const supabase = getSupabaseAdmin();
  const bytes = await file.arrayBuffer();

  const { error } = await supabase.storage
    .from(bucket)
    .upload(objectPath, Buffer.from(bytes), {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    throw new Error(`Gagal mengunggah file ke penyimpanan: ${error.message}`);
  }

  return objectPath;
}

export async function saveUploadedImage(
  file: File,
  folder: UploadFolder
): Promise<string> {
  return saveUploadedFile(file, folder);
}

export async function deleteUploadedImage(
  storedPath: string | null | undefined,
  folder: UploadFolder = 'lapangan'
) {
  if (!storedPath || storedPath.startsWith('http') || storedPath.startsWith('/')) {
    return;
  }
  try {
    const bucket = getBucketForFolder(folder);
    const supabase = getSupabaseAdmin();
    await supabase.storage.from(bucket).remove([storedPath]);
  } catch {
    // Ignore cleanup failures
  }
}

export function getUploadUrl(
  storedPath: string | null | undefined,
  folder: 'lapangan' | 'profile' = 'lapangan'
): string | null {
  if (!storedPath) return null;
  if (storedPath.startsWith('http') || storedPath.startsWith('/')) {
    return storedPath;
  }

  const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/$/, '');
  if (!supabaseUrl) {
    return null;
  }

  const bucket = getBucketForFolder(folder);
  return `${supabaseUrl}/storage/v1/object/public/${bucket}/${storedPath}`;
}

export async function createPaymentProofSignedUrl(
  storedPath: string,
  expiresInSeconds = 180
): Promise<string> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKETS.PAYMENT_PROOFS)
    .createSignedUrl(storedPath, expiresInSeconds);

  if (error || !data?.signedUrl) {
    throw new Error('Gagal membuat tautan akses bukti pembayaran.');
  }

  return data.signedUrl;
}
