/**
 * Cloudflare Pages Function: /go/{slug}/
 * Strict static whitelist 302 affiliate redirect.
 * Prevents open redirects, preserves exact hash/case/double-slash,
 * sets X-Robots-Tag: noindex, nofollow, and never blocks redirect on optional D1 error.
 */

const AFFILIATE_WHITELIST = Object.freeze({
  guangnianti: 'https://gnt001.gntvipaff.cc/#/?code=FRrxGbbY',
  jilianyun: 'https://haozevpn02.jlyvipaff.com/#/?code=6aTAi9bW',
  kuaili: 'https://aolaiyun01.kuailiaff.com/#/?code=AFR8PsiY',
  sujie: 'https://pygllc.speedworldaff.cc/#/?code=7s0EsI7w',
  edgenova: 'https://wep.edgenovaaff.com/#/?code=4wmwcLDL',
  kexinyun: 'https://everett7623.kosingaff.com//#/?code=4PQnpXx6',
});

export async function onRequestGet(context) {
  const rawSlug = String(context.params.slug || '').trim().toLowerCase();
  const target = AFFILIATE_WHITELIST[rawSlug];

  if (!target) {
    return new Response('Unknown affiliate route', {
      status: 404,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'X-Robots-Tag': 'noindex, nofollow',
        'Cache-Control': 'no-store',
      },
    });
  }

  // Optional non-blocking anonymous click logging if D1 binding exists
  if (context.env && context.env.CLICK_DB) {
    try {
      context.waitUntil(
        context.env.CLICK_DB.prepare(
          'INSERT INTO affiliate_clicks (slug, clicked_at) VALUES (?, ?)'
        )
          .bind(rawSlug, new Date().toISOString())
          .run()
          .catch(() => {})
      );
    } catch {
      // Never block redirect
    }
  }

  return new Response(null, {
    status: 302,
    headers: {
      Location: target,
      'X-Robots-Tag': 'noindex, nofollow',
      'Cache-Control': 'no-store, max-age=0',
      'Referrer-Policy': 'no-referrer-when-downgrade',
    },
  });
}
