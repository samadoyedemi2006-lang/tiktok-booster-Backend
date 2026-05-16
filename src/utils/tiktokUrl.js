// Accepts: https://www.tiktok.com/@handle  |  https://tiktok.com/@handle  |  @handle
const RE = /^https?:\/\/(www\.)?tiktok\.com\/@([A-Za-z0-9._]{2,24})\/?(\?.*)?$/;

export const parseTikTok = (input) => {
  if (!input) return null;
  const trimmed = String(input).trim();
  if (trimmed.startsWith('@')) {
    const handle = trimmed.slice(1);
    if (/^[A-Za-z0-9._]{2,24}$/.test(handle)) {
      return { handle, url: `https://www.tiktok.com/@${handle}` };
    }
    return null;
  }
  const m = trimmed.match(RE);
  if (!m) return null;
  return { handle: m[2], url: `https://www.tiktok.com/@${m[2]}` };
};
