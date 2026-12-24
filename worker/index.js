// Permanent (301) redirects so search engines consolidate on one URL:
//   http -> https, www.zinnote.kr and *.workers.dev -> zinnote.kr, /slug/ -> /slug
// Everything else is served from the static assets in dist/.
// Posts removed on 2026-12-07 (template how-to posts with no own story or photos).
// One has a close replacement and moves there (301). The rest answer 410 Gone,
// so search engines drop them instead of reading a redirect to an unrelated
// (noindex) category page as a soft 404.
const MOVED_POSTS = {
  '/galaxy-fast-charging-not-working': '/galaxy-moisture-detected-charging-port',
};
const GONE_POSTS = new Set([
  '/galaxy-screen-not-rotating',
  '/galaxy-wifi-turns-off-by-itself',
  '/chrome-connection-not-private',
  '/chrome-download-failed',
  '/galaxy-app-notifications-not-coming',
  '/chrome-password-not-saving',
  '/windows-11-brightness-not-working',
  '/windows-11-c-drive-full',
  '/windows-11-dual-monitor',
  '/windows-11-microphone-not-working',
  '/windows-11-screen-off-sleep-time',
]);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    let changed = false;
    // www and the workers.dev copy both move to the one canonical host.
    if (url.hostname === 'www.zinnote.kr' || url.hostname.endsWith('.workers.dev')) {
      url.hostname = 'zinnote.kr';
      url.protocol = 'https:';
      changed = true;
    }
    if (url.protocol === 'http:' && url.hostname.endsWith('zinnote.kr')) {
      url.protocol = 'https:';
      changed = true;
    }
    if (url.pathname.length > 1 && url.pathname.endsWith('/')) {
      url.pathname = url.pathname.replace(/\/+$/, '') || '/';
      changed = true;
    }
    if (changed) return Response.redirect(url.toString(), 301);
    const moved = MOVED_POSTS[url.pathname];
    if (moved) return Response.redirect(new URL(moved, url).toString(), 301);
    if (GONE_POSTS.has(url.pathname)) {
      const page = await env.ASSETS.fetch(new Request(new URL('/404', url), request));
      return new Response(page.body, { status: 410, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    }
    // Many tools (and Naver) look for /sitemap.xml; serve the generated sitemap there.
    if (url.pathname === '/sitemap.xml') {
      url.pathname = '/sitemap-0.xml';
      return env.ASSETS.fetch(new Request(url, request));
    }
    const res = await env.ASSETS.fetch(request);
    // The assets layer answers /foo/index.html with a 307; make it permanent too.
    if (res.status === 307 || res.status === 308) {
      const loc = res.headers.get('Location');
      if (loc) return Response.redirect(new URL(loc, url).toString(), 301);
    }
    return res;
  },
};
