// Permanent (301) redirects so search engines consolidate on one URL:
//   http -> https, www.zinnote.kr -> zinnote.kr, /slug/ -> /slug
// Everything else is served from the static assets in dist/.
// Posts removed on 2026-12-07 (template how-to posts with no own story or photos).
// Send their old URLs to the matching category page.
const REMOVED_POSTS = {
  '/galaxy-fast-charging-not-working': '/category/스마트폰',
  '/galaxy-screen-not-rotating': '/category/스마트폰',
  '/galaxy-wifi-turns-off-by-itself': '/category/스마트폰',
  '/chrome-connection-not-private': '/category/오류-해결',
  '/chrome-download-failed': '/category/오류-해결',
  '/galaxy-app-notifications-not-coming': '/category/오류-해결',
  '/chrome-password-not-saving': '/category/웹-블로그',
  '/windows-11-brightness-not-working': '/category/윈도우-pc',
  '/windows-11-c-drive-full': '/category/윈도우-pc',
  '/windows-11-dual-monitor': '/category/윈도우-pc',
  '/windows-11-microphone-not-working': '/category/윈도우-pc',
  '/windows-11-screen-off-sleep-time': '/category/윈도우-pc',
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    let changed = false;
    if (url.hostname === 'www.zinnote.kr') {
      url.hostname = 'zinnote.kr';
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
    const moved = REMOVED_POSTS[url.pathname];
    if (moved) return Response.redirect(new URL(moved, url).toString(), 301);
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
