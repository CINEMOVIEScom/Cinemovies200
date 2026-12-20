export type CloudVideoSource =
  | {kind: 'video'; src: string; label: string}
  | {kind: 'iframe'; src: string; label: string}
  | {kind: 'external'; src: string; label: string};

export function isValidHttpUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  if (trimmed.length > 1000) return false;
  return /^https?:\/\/.+$/i.test(trimmed);
}

/**
 * Extracts a Google Drive file ID from common share/view/open links.
 */
function extractGoogleDriveId(url: string): string | null {
  const fileMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
  if (fileMatch?.[1]) return fileMatch[1];

  const openMatch = url.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/i);
  if (openMatch?.[1]) return openMatch[1];

  const ucMatch = url.match(/drive\.google\.com\/uc\?(?:.*&)?id=([a-zA-Z0-9_-]+)/i);
  if (ucMatch?.[1]) return ucMatch[1];

  return null;
}

/**
 * Resolves a user-supplied cloud video URL into an embeddable player source.
 */
export function resolveCloudVideo(rawUrl: string): CloudVideoSource | null {
  const url = rawUrl.trim();
  if (!url || !/^https?:\/\/.+$/i.test(url)) return null;

  // YouTube
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/i,
  );
  if (ytMatch?.[1]) {
    return {
      kind: 'iframe',
      src: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0`,
      label: 'YouTube',
    };
  }

  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vimeoMatch?.[1]) {
    return {
      kind: 'iframe',
      src: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
      label: 'Vimeo',
    };
  }

  // Google Drive
  const driveId = extractGoogleDriveId(url);
  if (driveId) {
    return {
      kind: 'iframe',
      src: `https://drive.google.com/file/d/${driveId}/preview`,
      label: 'Google Drive',
    };
  }

  // Dropbox direct streaming
  if (/dropbox\.com/i.test(url)) {
    let direct = url.replace('www.dropbox.com', 'dl.dropboxusercontent.com');
    direct = direct.replace(/[?&]dl=0/i, '');
    if (!/[?&]raw=1/i.test(direct)) {
      direct += direct.includes('?') ? '&raw=1' : '?raw=1';
    }
    return {
      kind: 'video',
      src: direct,
      label: 'Dropbox',
    };
  }

  // Direct HTML5 video files
  if (/\.(mp4|webm|ogg|ogv|mov|m4v)(\?.*)?$/i.test(url)) {
    return {
      kind: 'video',
      src: url,
      label: 'Direct Cloud Video',
    };
  }

  // OneDrive / SharePoint embed or other cloud hosts
  if (/1drv\.ms|onedrive\.live\.com|streamable\.com/i.test(url)) {
    return {
      kind: 'iframe',
      src: url,
      label: 'Cloud Embed',
    };
  }

  return {
    kind: 'external',
    src: url,
    label: 'Cloud Link',
  };
}

/**
 * Converts Google Drive share URLs into directly renderable thumbnail image URLs.
 */
export function resolveCloudImageUrl(rawUrl?: string): string | undefined {
  const url = rawUrl?.trim();
  if (!url || !/^https?:\/\/.+$/i.test(url)) return undefined;

  const driveId = extractGoogleDriveId(url);
  if (driveId) {
    return `https://drive.google.com/thumbnail?id=${driveId}&sz=w1200`;
  }

  if (/dropbox\.com/i.test(url)) {
    let direct = url.replace('www.dropbox.com', 'dl.dropboxusercontent.com');
    direct = direct.replace(/[?&]dl=0/i, '');
    if (!/[?&]raw=1/i.test(direct)) {
      direct += direct.includes('?') ? '&raw=1' : '?raw=1';
    }
    return direct;
  }

  return url;
}
