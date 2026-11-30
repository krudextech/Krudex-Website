#!/usr/bin/env node
/**
 * Read-only check of the live site: GET requests only, so it never submits an
 * inquiry or uses up the contact form's rate limit. Each check retries, because
 * a new deployment can take a moment to reach every edge location.
 *
 *   PRODUCTION_URL=https://krudex.in node scripts/smoke-production.mjs
 */
const base = (process.env.PRODUCTION_URL || 'https://krudex.in').replace(/\/+$/, '');
const ATTEMPTS = 4;
const RETRY_DELAY_MS = 10_000;

const get = (path) =>
  fetch(base + path, {
    headers: { 'user-agent': 'production-smoke-check' },
    signal: AbortSignal.timeout(15_000),
  });

function assert(ok, message) {
  if (!ok) throw new Error(message);
}

async function getOk(path) {
  const res = await get(path);
  assert(res.status === 200, `expected 200, got ${res.status}`);
  return res;
}

const PAGES = ['/', '/services', '/training', '/about', '/our-team', '/contact', '/privacy', '/terms'];

const checks = PAGES.map((path) => [
  path,
  async () => {
    const html = await (await getOk(path)).text();
    assert(/<title>[^<]*Krudex Global/.test(html), 'title does not contain "Krudex Global"');
    assert(/<h1[\s>]/.test(html), 'no <h1> in the server-rendered HTML');
  },
]);

checks.push(
  ['canonical URL', async () => {
    const html = await (await getOk('/')).text();
    const href = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    assert(href?.replace(/\/+$/, '') === base, `expected ${base}, got ${href}. Check NEXT_PUBLIC_SITE_URL in Vercel.`);
  }],
  ['404 for unknown route', async () => {
    const { status } = await get('/does-not-exist');
    assert(status === 404, `expected 404, got ${status}`);
  }],
  ['sitemap.xml', async () => {
    const xml = await (await getOk('/sitemap.xml')).text();
    assert(xml.includes(`<loc>${base}/contact</loc>`), `does not list ${base}/contact`);
  }],
  ['robots.txt', async () => {
    const txt = await (await getOk('/robots.txt')).text();
    assert(txt.includes(`Sitemap: ${base}/sitemap.xml`), 'does not point at the production sitemap');
    assert(!/^Disallow: \/\s*$/m.test(txt), 'blocks the whole site');
  }],
  ['llms.txt', async () => {
    const res = await getOk('/llms.txt');
    assert(res.headers.get('content-type')?.includes('text/markdown'), 'not served as Markdown');
  }],
  ['security headers', async () => {
    const h = (await getOk('/')).headers;
    assert(h.get('x-frame-options') === 'DENY', 'x-frame-options is not DENY');
    assert(h.get('x-content-type-options') === 'nosniff', 'x-content-type-options is not nosniff');
    assert(h.get('strict-transport-security')?.includes('max-age='), 'strict-transport-security missing');
    assert(!h.get('x-powered-by'), 'x-powered-by is exposed');
    assert(!h.get('x-robots-tag')?.includes('noindex'), 'site is marked noindex');
  }],
);

async function run([name, check]) {
  for (let attempt = 1; ; attempt++) {
    try {
      await check();
      console.log(`✓ ${name}`);
      return true;
    } catch (err) {
      if (attempt === ATTEMPTS) {
        console.error(`✖ ${name}: ${err.cause?.message ?? err.message}`);
        return false;
      }
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
  }
}

console.log(`Checking ${base}\n`);
const results = await Promise.all(checks.map(run));
const failed = results.filter((ok) => !ok).length;
if (failed) {
  console.error(`\n${failed} of ${results.length} checks failed.`);
  process.exit(1);
}
console.log(`\nAll ${results.length} checks passed.`);
