export interface ResolvedVideoSources {
  webmUrl: string | null;
  mp4Url: string;
  posterUrl: string | null;
  isStudioDual: boolean;
}

const DEFAULT_MEDIA_CDN = 'https://codearish-lms.pages.dev';

export function resolveVideoSources(rawSrc: string | null | undefined): ResolvedVideoSources {
  const cdnBase = (process.env.NEXT_PUBLIC_MEDIA_CDN_URL || DEFAULT_MEDIA_CDN).replace(/\/+$/, '');
  const clean = String(rawSrc || '').trim();
  const studioMatch = clean.match(/^\/?(assets\/videos\/[a-zA-Z0-9_-]+)\.mp4(?:\?.*)?$/);

  if (studioMatch) {
    const base = `${cdnBase}/${studioMatch[1]}`;
    return {
      webmUrl: `${base}.webm?v=7`,
      mp4Url: `${base}.mp4?v=7`,
      posterUrl: `${base}.jpg?v=7`,
      isStudioDual: true,
    };
  }

  return {
    webmUrl: /\.webm(\?|$)/i.test(clean) ? clean : null,
    mp4Url: clean,
    posterUrl: null,
    isStudioDual: false,
  };
}
