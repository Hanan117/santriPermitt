import { join } from 'path';

/**
 * Direktori upload yang dipakai semua controller + static server.
 * - Vercel: `/tmp/uploads` (filesystem proyek read-only), kecuali di-override UPLOAD_DIR.
 * - Lokal/dev default: `<cwd>/public/uploads` (perilaku lama, tidak berubah).
 * - Prod (VPS/Docker): set `UPLOAD_DIR=/data/uploads` + mount volume ke path itu.
 * - Supabase Storage (nanti): set `STORAGE_DRIVER=supabase` dan ganti implementasi
 *   di sini + controller upload tanpa mengubah kontrak URL yang dikembalikan.
 */
export function resolveUploadDir(): string {
  const override = process.env.UPLOAD_DIR?.trim();
  if (override) return override;
  if (process.env.VERCEL) return '/tmp/uploads';
  return join(process.cwd(), 'public', 'uploads');
}
