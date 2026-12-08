const configuredApiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';
const fallbackOrigin = 'http://localhost:8000';

/** Resolve the backend origin without relying on the API path suffix. */
export function getApiOrigin() {
  try {
    return new URL(configuredApiUrl, window.location.origin).origin;
  } catch {
    return fallbackOrigin;
  }
}

/** Build a URL for a file shipped inside frontend/public. */
export function assetUrl(path) {
  const base = import.meta.env.BASE_URL || '/';
  return `${base.replace(/\/$/, '')}/${String(path).replace(/^\//, '')}`;
}

/**
 * The backend stores profile image filenames only. This helper turns the
 * real user.profileImg value into the static URL served by the API origin.
 */
export function profileImageUrl(profileImg) {
  if (!profileImg || typeof profileImg !== 'string') return null;

  const value = profileImg.trim();
  if (!value) return null;
  if (
    value.startsWith('http://') ||
    value.startsWith('https://') ||
    value.startsWith('data:') ||
    value.startsWith('blob:') ||
    value.startsWith('/')
  ) {
    return value;
  }

  const fileName = value.split('/').filter(Boolean).pop();
  return `${getApiOrigin()}/uploads/users/${encodeURIComponent(fileName)}`;
}

/** Normalize image fields that may arrive as a filename or a full URL. */
export function uploadImageUrl(value, folder) {
  if (!value || typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('/')
  ) {
    return trimmed;
  }
  const fileName = trimmed.split('/').filter(Boolean).pop();
  return `${getApiOrigin()}/uploads/${folder}/${encodeURIComponent(fileName)}`;
}
