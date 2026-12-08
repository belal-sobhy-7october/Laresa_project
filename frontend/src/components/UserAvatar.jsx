import { useState } from 'react';
import { assetUrl, profileImageUrl } from '../utils/imageUrls';

/**
 * Shows the authenticated user's real uploaded photo when the backend provides
 * profileImg. Falls back to a neutral local avatar instead of a fabricated face.
 */
export default function UserAvatar({ user, className = 'w-9 h-9', alt = 'صورة المستخدم' }) {
  const realSrc = profileImageUrl(user?.profileImg);
  const [failedSrc, setFailedSrc] = useState(null);
  const shouldShowReal = realSrc && failedSrc !== realSrc;
  const src = shouldShowReal ? realSrc : assetUrl('images/default-avatar.svg');

  return (
    <img
      src={src}
      alt={alt}
      className={`${className} rounded-full object-cover bg-secondary-container ring-2 ring-white/70 shadow-sm`}
      loading="lazy"
      onError={() => realSrc && setFailedSrc(realSrc)}
    />
  );
}
