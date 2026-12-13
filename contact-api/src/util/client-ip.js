// Behind Cloudflare Tunnel every request reaches us from cloudflared, so the
// visitor's real address is in the CF-Connecting-IP header. This is only safe
// because the API port is never exposed directly to the internet.
export function clientIp(req) {
  return req.get('cf-connecting-ip') || req.socket.remoteAddress || 'unknown';
}
