const fs = require('fs/promises');
const path = require('path');
const ApiError = require('./apiError');

/**
 * Where uploaded images go.
 *
 * - Supabase Storage when SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are set
 *   (required on Vercel/serverless, whose filesystem is read-only). The DB
 *   then stores the full public URL.
 * - Otherwise the local `uploads/<folder>/` directory (development), and the
 *   DB stores just the filename, exactly as before.
 */
const BUCKET = () => process.env.SUPABASE_STORAGE_BUCKET || 'uploads';
const supabaseBase = () => (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
const serviceKey = () => (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

const usesSupabaseStorage = () => Boolean(supabaseBase() && serviceKey());

const saveImage = async (buffer, folder, filename, contentType = 'image/jpeg') => {
  if (usesSupabaseStorage()) {
    const objectPath = `${folder}/${filename}`;
    const res = await fetch(`${supabaseBase()}/storage/v1/object/${BUCKET()}/${objectPath}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${serviceKey()}`,
        apikey: serviceKey(),
        'Content-Type': contentType,
        'x-upsert': 'true',
      },
      body: buffer,
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      throw new ApiError(`Image upload failed (${res.status}): ${detail.slice(0, 200)}`, 502);
    }
    return `${supabaseBase()}/storage/v1/object/public/${BUCKET()}/${objectPath}`;
  }

  const dir = path.join(__dirname, '..', 'uploads', folder);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, filename), buffer);
  return filename;
};

module.exports = { saveImage, usesSupabaseStorage };
