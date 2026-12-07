import { mkdir, unlink, writeFile } from 'fs/promises';
import path from 'path';

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB

export async function saveUploadedImage(
  file: File,
  folder: 'lapangan' | 'bukti_pembayaran' | 'profile'
): Promise<string> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error('Format file harus berupa JPG, JPEG, atau PNG.');
  }
  if (file.size > MAX_FILE_SIZE) {
    throw new Error('Ukuran file maksimal 2MB.');
  }

  const ext = path.extname(file.name) || '.jpg';
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}${ext}`;
  const relativePath = `${folder}/${safeName}`;
  const uploadDir = path.join(process.cwd(), 'public', 'uploads', folder);

  await mkdir(uploadDir, { recursive: true });
  const bytes = await file.arrayBuffer();
  await writeFile(path.join(uploadDir, safeName), Buffer.from(bytes));

  return relativePath;
}

export async function deleteUploadedImage(relativePath: string | null | undefined) {
  if (!relativePath) return;
  try {
    const clean = relativePath.replace(/^\/?uploads\//, '');
    const fullPath = path.join(process.cwd(), 'public', 'uploads', clean);
    await unlink(fullPath);
  } catch {
    // Ignore if file already missing
  }
}

export function getUploadUrl(relativePath: string | null | undefined): string | null {
  if (!relativePath) return null;
  if (relativePath.startsWith('http') || relativePath.startsWith('/')) {
    return relativePath;
  }
  return `/uploads/${relativePath}`;
}
