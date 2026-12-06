export interface ParsedYoutubeLink {
  valid: boolean;
  normalizedUrl: string;
  embedUrl: string | null;
  videoId?: string;
  kind: 'video' | 'playlist' | 'channel' | 'empty';
  error?: string;
}

const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtu.be',
  'www.youtu.be',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
]);

export function parseYoutubeUrl(raw?: string): ParsedYoutubeLink {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) {
    return {
      valid: true,
      normalizedUrl: '',
      embedUrl: null,
      kind: 'empty',
    };
  }

  let candidate = trimmed;
  if (!/^https?:\/\//i.test(candidate)) {
    if (/^(www\.|m\.|music\.)?(youtube\.com|youtu\.be)\//i.test(candidate)) {
      candidate = `https://${candidate}`;
    } else if (/^@[a-zA-Z0-9._-]+/.test(candidate)) {
      candidate = `https://www.youtube.com/${candidate}`;
    } else {
      return {
        valid: false,
        normalizedUrl: '',
        embedUrl: null,
        kind: 'empty',
        error: 'Masukkan tautan YouTube yang valid (contoh: https://youtu.be/... atau https://youtube.com/...).',
      };
    }
  }

  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    return {
      valid: false,
      normalizedUrl: '',
      embedUrl: null,
      kind: 'empty',
      error: 'Format tautan YouTube tidak valid.',
    };
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    return {
      valid: false,
      normalizedUrl: '',
      embedUrl: null,
      kind: 'empty',
      error: 'Tautan harus menggunakan http:// atau https://.',
    };
  }

  const host = url.hostname.toLowerCase();
  if (!YOUTUBE_HOSTS.has(host)) {
    return {
      valid: false,
      normalizedUrl: '',
      embedUrl: null,
      kind: 'empty',
      error: 'Gunakan tautan dari domain YouTube (youtube.com atau youtu.be).',
    };
  }

  const normalizedUrl = url.toString();
  const listId = url.searchParams.get('list');
  const pathParts = url.pathname.split('/').filter(Boolean);

  // Extract video ID for embeddable URLs
  let videoId = '';
  if (host === 'youtu.be' || host === 'www.youtu.be') {
    videoId = pathParts[0] || '';
  } else if (url.pathname === '/watch') {
    videoId = url.searchParams.get('v') || '';
  } else if (
    pathParts[0] === 'shorts' ||
    pathParts[0] === 'live' ||
    pathParts[0] === 'embed'
  ) {
    videoId = pathParts[1] || '';
  }

  if (videoId && /^[a-zA-Z0-9_-]{6,}$/.test(videoId)) {
    const embedParams = listId ? `?list=${encodeURIComponent(listId)}` : '';
    return {
      valid: true,
      normalizedUrl,
      embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(videoId)}${embedParams}`,
      videoId,
      kind: 'video',
    };
  }

  if (listId && /^[a-zA-Z0-9_-]{8,}$/.test(listId)) {
    return {
      valid: true,
      normalizedUrl,
      embedUrl: `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(listId)}`,
      kind: 'playlist',
    };
  }

  return {
    valid: true,
    normalizedUrl,
    embedUrl: null,
    kind: 'channel',
  };
}
