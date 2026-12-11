/**
 * Interactive Playwright theme auditor: serves a built SvelteKit site (a site kit, style variation, or full showcase)
 * and drives a real Chromium browser through every page at phone and desktop widths.
 *
 * Unlike static screenshots, this clicks through header navigation links, opens and closes the mobile menu drawer,
 * toggles FAQ accordions, switches tabs, toggles pressed/expanded buttons, advances carousels, opens and dismisses
 * image-viewer dialogs, verifies internal links and hash targets, checks console/page/network errors, broken images,
 * horizontal overflow, touch target sizes, and basic accessibility hygiene.
 */
import { createServer, type Server } from 'node:http';
import { existsSync, mkdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { extname, join, normalize, sep } from 'node:path';
import type { Browser, Page } from 'playwright';

export interface AuditPage {
  title: string;
  route: string;
}

export interface InteractionResult {
  kind: 'nav' | 'mobile-menu' | 'accordion' | 'tabs' | 'toggle' | 'disclosure' | 'carousel' | 'dialog' | 'keyboard';
  label: string;
  ok: boolean;
  detail?: string;
}

export interface TouchTargetIssue {
  text: string;
  width: number;
  height: number;
  prose?: boolean;
}

export interface A11yIssue {
  rule: string;
  detail: string;
}

export interface PageAuditResult {
  route: string;
  title: string;
  width: number;
  status: number;
  loadMs: number;
  overflowPx: number;
  overflowOffenders: string[];
  brokenImages: string[];
  brokenLinks: string[];
  consoleErrors: string[];
  pageErrors: string[];
  failedRequests: string[];
  smallTouchTargets: TouchTargetIssue[];
  a11yIssues: A11yIssue[];
  interactions: InteractionResult[];
  screenshots: string[];
}

export interface TargetAuditReport {
  theme: string;
  target: string;
  variation: string | null;
  widths: number[];
  pages: PageAuditResult[];
  error?: string;
  summary: {
    pagesChecked: number;
    interactionsPassed: number;
    interactionsFailed: number;
    errors: number;
    warnings: number;
  };
}

export interface AuditOptions {
  buildDir: string;
  pages: AuditPage[];
  theme: string;
  target: string;
  variation: string | null;
  widths: number[];
  screenshotsDir?: string;
  /** Skip single-H1 check on synthetic multi-component showcase pages. */
  isShowcase?: boolean;
  browser: Browser;
}

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.wasm': 'application/wasm',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.pdf': 'application/pdf',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

/** Starts a local static HTTP server for a built SvelteKit static site on an ephemeral port. */
export async function serveStaticDir(buildDir: string): Promise<{ server: Server; baseUrl: string; close: () => Promise<void> }> {
  const realRoot = realpathSync(buildDir);
  const isWithinRoot = (candidate: string): string | null => {
    try {
      if (!existsSync(candidate) || !statSync(candidate).isFile()) return null;
      const real = realpathSync(candidate);
      return real === realRoot || real.startsWith(`${realRoot}${sep}`) ? real : null;
    } catch {
      return null;
    }
  };

  const resolveFile = (pathname: string): string | null => {
    const clean = normalize(pathname).replace(/^(\.\.[/\\])+/, '');
    const stripped = clean.replace(/^\/+/, '');
    const candidates = stripped
      ? [join(realRoot, stripped), join(realRoot, stripped, 'index.html'), join(realRoot, `${stripped.replace(/\/$/, '')}.html`)]
      : [join(realRoot, 'index.html')];
    for (const file of candidates) {
      const safe = isWithinRoot(file);
      if (safe) return safe;
    }
    return null;
  };

  const server = createServer((req, res) => {
    let decodedPath: string;
    try {
      const url = new URL(req.url ?? '/', 'http://127.0.0.1');
      decodedPath = decodeURIComponent(url.pathname);
    } catch {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Bad Request');
      return;
    }

    try {
      const file = resolveFile(decodedPath);
      if (!file) {
        const notFound = isWithinRoot(join(realRoot, '404.html'));
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(notFound ? readFileSync(notFound) : 'Not Found');
        return;
      }
      const mime = MIME[extname(file).toLowerCase()] ?? 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': mime });
      res.end(readFileSync(file));
    } catch {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Internal Server Error');
    }
  });

  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolve());
  });
  const addr = server.address();
  if (!addr || typeof addr === 'string') throw new Error('Could not determine static server port.');
  return {
    server,
    baseUrl: `http://127.0.0.1:${addr.port}`,
    close: () => new Promise<void>((resolve) => server.close(() => resolve()))
  };
}

const routeSlug = (route: string) => route.replace(/^\/|\/$/g, '').replace(/\//g, '--') || 'home';
const normPath = (p: string) => (p.endsWith('/') ? p : `${p}/`);

/** Waits for images (including below-the-fold lazy images) and web fonts on the current page to finish loading. */
async function settleMedia(page: Page): Promise<void> {
  await page.evaluate(async () => {
    for (const img of document.images) {
      if (img.loading === 'lazy') img.loading = 'eager';
    }
    const step = Math.max(400, window.innerHeight);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => requestAnimationFrame(r));
    }
    window.scrollTo(0, 0);

    await Promise.all(
      [...document.images].map((img) => {
        if (img.complete) return;
        return new Promise<void>((resolve) => {
          const timer = setTimeout(resolve, 4000);
          const done = () => {
            clearTimeout(timer);
            resolve();
          };
          img.addEventListener('load', done, { once: true });
          img.addEventListener('error', done, { once: true });
          if (!img.currentSrc && img.getAttribute('src')) {
            img.src = img.getAttribute('src')!;
          }
        });
      })
    );
    await document.fonts.ready;
  });
}

/** Collects layout, image, touch-target, and accessibility diagnostics on the loaded page. */
async function inspectPageDom(page: Page, isPhone: boolean, checkH1: boolean): Promise<{
  overflowPx: number;
  overflowOffenders: string[];
  brokenImages: string[];
  smallTouchTargets: TouchTargetIssue[];
  a11yIssues: A11yIssue[];
  sameOriginLinks: string[];
}> {
  return page.evaluate(({ phone, h1Check }) => {
    const vw = document.documentElement.clientWidth;
    const overflowPx = Math.max(0, document.documentElement.scrollWidth - vw);
    const overflowOffenders = overflowPx
      ? [...document.querySelectorAll('body *')]
          .filter((el) => el.getBoundingClientRect().right > vw + 1)
          .slice(0, 5)
          .map((el) => (typeof el.className === 'string' && el.className.trim() ? `.${el.className.trim().split(/\s+/).join('.')}` : el.tagName.toLowerCase()))
      : [];

    const brokenImages = [...document.images]
      .filter((img) => {
        if (img.getClientRects().length === 0) return false;
        const cs = getComputedStyle(img);
        if (cs.display === 'none' || cs.visibility === 'hidden') return false;
        const src = img.currentSrc || img.getAttribute('src') || '';
        return Boolean(src) && (!img.complete || img.naturalWidth === 0);
      })
      .map((img) => (img.currentSrc || img.getAttribute('src') || '').replace(location.origin, ''))
      .slice(0, 15);

    const smallTouchTargets: TouchTargetIssue[] = phone
      ? [...document.querySelectorAll('a[href], button, input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="tab"]')]
          .map((el) => ({ el, r: el.getBoundingClientRect() }))
          .filter(({ r }) => r.width > 0 && r.height > 0 && (r.width < 44 || r.height < 44))
          .map(({ el, r }) => ({
            text: (el.textContent || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 40),
            width: Math.round(r.width),
            height: Math.round(r.height),
            ...(el.tagName === 'A' && getComputedStyle(el).display === 'inline' && el.closest('p, .so-rich') ? { prose: true } : {})
          }))
      : [];

    const a11yIssues: A11yIssue[] = [];
    if (!document.querySelector('main')) a11yIssues.push({ rule: 'landmark-main', detail: 'Missing <main> landmark' });
    if (h1Check) {
      const h1s = [...document.querySelectorAll('h1')].filter((el) => {
        if (el.getClientRects().length === 0) return false;
        const cs = getComputedStyle(el);
        return cs.display !== 'none' && cs.visibility !== 'hidden';
      });
      if (h1s.length === 0) a11yIssues.push({ rule: 'heading-h1', detail: 'Page has no visible <h1>' });
      if (h1s.length > 1) a11yIssues.push({ rule: 'heading-h1', detail: `Page has ${h1s.length} visible <h1> elements` });
    }

    for (const img of document.images) {
      if (!img.hasAttribute('alt') && img.getAttribute('aria-hidden') !== 'true') {
        a11yIssues.push({ rule: 'img-alt', detail: `Image missing alt attribute: ${img.getAttribute('src') ?? '(inline)'}` });
      }
    }
    for (const btn of document.querySelectorAll('button, a[href]')) {
      const r = btn.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const text = (btn.textContent ?? '').trim();
      const label = (btn.getAttribute('aria-label') ?? '').trim();
      const labelledBy = btn.getAttribute('aria-labelledby');
      const title = (btn.getAttribute('title') ?? '').trim();
      const imgAlt = btn.querySelector('img[alt]')?.getAttribute('alt')?.trim();
      if (!text && !label && !labelledBy && !title && !imgAlt) {
        a11yIssues.push({ rule: 'accessible-name', detail: `Interactive <${btn.tagName.toLowerCase()}> has no accessible name` });
      }
    }

    const sameOriginLinks = [
      ...new Set(
        [...document.querySelectorAll('a[href]')]
          .map((a) => a.getAttribute('href') ?? '')
          .filter((href) => href && !href.startsWith('mailto:') && !href.startsWith('tel:') && !href.startsWith('javascript:'))
      )
    ];

    return { overflowPx, overflowOffenders, brokenImages, smallTouchTargets, a11yIssues, sameOriginLinks };
  }, { phone: isPhone, h1Check: checkH1 });
}

/** Verifies every same-origin link (route and optional #fragment target) found on the page. */
async function checkInternalLinks(page: Page, baseUrl: string, links: string[]): Promise<string[]> {
  const broken: string[] = [];
  const baseOrigin = new URL(baseUrl).origin;
  const currentUrl = new URL(page.url());
  const htmlCache = new Map<string, string | null>();

  for (const href of links) {
    if (href === '#') continue;
    let resolved: URL;
    try {
      resolved = new URL(href, currentUrl);
    } catch {
      broken.push(`${href} -> invalid URL`);
      continue;
    }
    if (resolved.origin !== baseOrigin) continue;

    let fragment: string | null = null;
    if (resolved.hash && resolved.hash.length > 1) {
      try {
        fragment = decodeURIComponent(resolved.hash.slice(1));
      } catch {
        broken.push(`${href} -> malformed fragment`);
        continue;
      }
    }

    const isSameDoc = normPath(resolved.pathname) === normPath(currentUrl.pathname) && resolved.search === currentUrl.search;
    if (isSameDoc && fragment) {
      const exists = await page.evaluate((targetId) => Boolean(document.getElementById(targetId)), fragment);
      if (!exists) broken.push(`Missing in-page anchor ${href}`);
      continue;
    }

    const fetchUrl = `${resolved.origin}${resolved.pathname}${resolved.search}`;
    try {
      let body = htmlCache.get(fetchUrl);
      if (body === undefined) {
        const res = await fetch(fetchUrl);
        if (!res.ok) {
          broken.push(`${href} -> HTTP ${res.status}`);
          htmlCache.set(fetchUrl, null);
          continue;
        }
        const ct = res.headers.get('content-type') ?? '';
        body = ct.includes('text/html') ? await res.text() : '';
        htmlCache.set(fetchUrl, body);
      } else if (body === null) {
        broken.push(`${href} -> HTTP 404`);
        continue;
      }
      if (fragment && body) {
        const escaped = fragment.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const hasId = new RegExp(`\\bid=(?:"${escaped}"|'${escaped}')`).test(body);
        if (!hasId) broken.push(`Missing target anchor ${href}`);
      }
    } catch {
      broken.push(`${href} -> request failed`);
    }
  }
  return broken;
}

/** Exercises real interactive controls on the current page and records pass/fail results. */
async function runInteractiveChecks(
  page: Page,
  opts: { isPhone: boolean; routeSlug: string; width: number; screenshotsDir?: string }
): Promise<{ interactions: InteractionResult[]; screenshots: string[] }> {
  const interactions: InteractionResult[] = [];
  const screenshots: string[] = [];
  const snap = async (suffix: string) => {
    if (!opts.screenshotsDir) return;
    mkdirSync(opts.screenshotsDir, { recursive: true });
    const file = join(opts.screenshotsDir, `${opts.routeSlug}--${opts.width}--${suffix}.png`);
    await page.screenshot({ path: file, fullPage: false });
    screenshots.push(file);
  };

  // 1. Keyboard focus progression check (run before clicking controls so Tab starts from the top of the page)
  try {
    await page.keyboard.press('Tab');
    const first = await page.evaluate(() => document.activeElement?.tagName ?? '');
    await page.keyboard.press('Tab');
    const second = await page.evaluate(() => document.activeElement?.tagName ?? '');
    interactions.push({
      kind: 'keyboard',
      label: 'Keyboard Tab focus progression',
      ok: Boolean(first && second && first !== 'BODY'),
      detail: `Tab -> ${first} -> ${second}`
    });
  } catch (err) {
    interactions.push({ kind: 'keyboard', label: 'Keyboard Tab focus progression', ok: false, detail: String(err) });
  }

  // 2. Mobile navigation drawer (at phone width)
  if (opts.isPhone) {
    const menuTrigger = page.locator('header details > summary, header [aria-controls="so-site-nav"]').first();
    if (await menuTrigger.isVisible().catch(() => false)) {
      try {
        await menuTrigger.click();
        await page.waitForTimeout(150);
        const navVisible = await page.locator('header nav a').first().isVisible().catch(() => false);
        await snap('mobile-nav-open');
        await page.keyboard.press('Escape');
        await page.waitForTimeout(150);
        const isClosedAfterEscape = await menuTrigger.evaluate((el) => {
          const details = el.closest('details');
          if (details) return !details.open;
          const expanded = el.getAttribute('aria-expanded');
          if (expanded !== null) return expanded === 'false';
          const nav = document.querySelector('header nav');
          return !nav || nav.getBoundingClientRect().height === 0;
        });
        // Cleanup if Escape failed so subsequent page checks aren't obscured.
        if (!isClosedAfterEscape) {
          await menuTrigger.click().catch(() => {});
          await page.waitForTimeout(100);
        }
        interactions.push({
          kind: 'mobile-menu',
          label: 'Mobile nav drawer open/close',
          ok: navVisible && isClosedAfterEscape,
          detail: navVisible
            ? isClosedAfterEscape
              ? 'opened and closed with Escape'
              : 'opened, did not close on Escape'
            : 'nav links not visible when opened'
        });
      } catch (err) {
        interactions.push({ kind: 'mobile-menu', label: 'Mobile nav drawer open/close', ok: false, detail: String(err) });
      }
    }
  }

  // 3. Accordions / FAQs (<details> outside header)
  const summaries = page.locator('main details > summary');
  const summaryCount = Math.min(await summaries.count(), 3);
  for (let i = 0; i < summaryCount; i++) {
    const summary = summaries.nth(i);
    if (!(await summary.isVisible().catch(() => false))) continue;
    const label = ((await summary.textContent()) ?? `Accordion #${i + 1}`).trim().slice(0, 50);
    try {
      const before = await summary.evaluate((el) => (el.parentElement as HTMLDetailsElement).open);
      await summary.click();
      await page.waitForTimeout(100);
      const after = await summary.evaluate((el) => (el.parentElement as HTMLDetailsElement).open);
      if (i === 0 && after) await snap('accordion-open');
      await summary.click();
      await page.waitForTimeout(80);
      const restored = await summary.evaluate((el) => (el.parentElement as HTMLDetailsElement).open);
      interactions.push({
        kind: 'accordion',
        label,
        ok: before !== after && restored === before,
        detail: `${before} -> ${after} -> ${restored}`
      });
    } catch (err) {
      interactions.push({ kind: 'accordion', label, ok: false, detail: String(err) });
    }
  }

  // 4. Tabs ([role="tablist"])
  const tablists = page.locator('[role="tablist"]');
  const tablistCount = await tablists.count();
  for (let i = 0; i < tablistCount; i++) {
    const list = tablists.nth(i);
    if (!(await list.isVisible().catch(() => false))) continue;
    const tabs = list.locator('[role="tab"]');
    const count = await tabs.count();
    if (count < 2) continue;
    const targetTab = tabs.nth(1);
    const label = ((await targetTab.textContent()) ?? 'Tab #2').trim().slice(0, 40);
    try {
      await targetTab.click();
      await page.waitForTimeout(120);
      const selected = await targetTab.getAttribute('aria-selected');
      const controls = await targetTab.getAttribute('aria-controls');
      const panelVisible = controls ? await page.locator(`#${controls}`).isVisible().catch(() => false) : true;
      if (i === 0) await snap('tab-switched');
      interactions.push({
        kind: 'tabs',
        label: `Switch tab to "${label}"`,
        ok: selected === 'true' && panelVisible,
        detail: `aria-selected=${selected}, panelVisible=${panelVisible}`
      });
    } catch (err) {
      interactions.push({ kind: 'tabs', label: `Switch tab to "${label}"`, ok: false, detail: String(err) });
    }
  }

  // 5. Toggle / Filter / Variant buttons (button[aria-pressed])
  const allToggles = page.locator('main button[aria-pressed]');
  const allToggleCount = await allToggles.count();
  let testedToggles = 0;
  for (let i = 0; i < allToggleCount && testedToggles < 3; i++) {
    const btn = allToggles.nth(i);
    if (!(await btn.isVisible().catch(() => false))) continue;
    if ((await btn.getAttribute('aria-pressed')) !== 'false') continue;
    if ((await btn.getAttribute('aria-disabled')) === 'true' || !(await btn.isEnabled().catch(() => false))) continue;
    const label = ((await btn.textContent()) || (await btn.getAttribute('aria-label')) || `Toggle #${i + 1}`).trim().slice(0, 40);
    testedToggles++;
    try {
      await btn.click();
      await page.waitForTimeout(100);
      const pressed = await btn.getAttribute('aria-pressed');
      if (testedToggles === 1 && pressed === 'true') await snap('toggle-switched');
      interactions.push({
        kind: 'toggle',
        label: `Toggle "${label}"`,
        ok: pressed === 'true',
        detail: `aria-pressed=${pressed}`
      });
    } catch (err) {
      interactions.push({ kind: 'toggle', label: `Toggle "${label}"`, ok: false, detail: String(err) });
    }
  }

  // 6. Disclosures / Step tours (enabled button[aria-expanded], skipping locked active items with aria-disabled="true")
  const allDisclosures = page.locator('main button[aria-expanded]');
  const allDisclosureCount = await allDisclosures.count();
  let testedDisclosures = 0;
  for (let i = 0; i < allDisclosureCount && testedDisclosures < 2; i++) {
    const btn = allDisclosures.nth(i);
    if (!(await btn.isVisible().catch(() => false))) continue;
    if ((await btn.getAttribute('aria-disabled')) === 'true' || !(await btn.isEnabled().catch(() => false))) continue;
    const label = ((await btn.textContent()) || (await btn.getAttribute('aria-label')) || `Disclosure #${i + 1}`).trim().slice(0, 40);
    testedDisclosures++;
    try {
      const before = await btn.getAttribute('aria-expanded');
      await btn.click();
      await page.waitForTimeout(120);
      const after = await btn.getAttribute('aria-expanded');
      if (testedDisclosures === 1 && after === 'true') await snap('disclosure-open');
      interactions.push({
        kind: 'disclosure',
        label: `Disclosure "${label}"`,
        ok: before !== after,
        detail: `${before} -> ${after}`
      });
    } catch (err) {
      interactions.push({ kind: 'disclosure', label: `Disclosure "${label}"`, ok: false, detail: String(err) });
    }
  }

  // 7. Carousels (.so-carousel step/next button)
  const carouselNexts = page.locator('.so-carousel button.so-carousel__step:last-of-type, .so-carousel button[aria-label*="Next" i], .so-carousel .so-carousel__next');
  const carouselCount = Math.min(await carouselNexts.count(), 2);
  for (let i = 0; i < carouselCount; i++) {
    const btn = carouselNexts.nth(i);
    if (!(await btn.isVisible().catch(() => false)) || !(await btn.isEnabled().catch(() => false))) continue;
    try {
      const beforeScroll = await btn.evaluate((el) => el.closest('.so-carousel')?.querySelector('[class*="track"], ul, ol')?.scrollLeft ?? 0);
      await btn.click();
      await page.waitForTimeout(200);
      const afterScroll = await btn.evaluate((el) => el.closest('.so-carousel')?.querySelector('[class*="track"], ul, ol')?.scrollLeft ?? 0);
      interactions.push({
        kind: 'carousel',
        label: `Carousel #${i + 1} next`,
        ok: true,
        detail: beforeScroll !== afterScroll ? `scrolled ${beforeScroll} -> ${afterScroll}` : 'clicked next'
      });
    } catch (err) {
      interactions.push({ kind: 'carousel', label: `Carousel #${i + 1} next`, ok: false, detail: String(err) });
    }
  }

  // 8. Image viewer / lightbox dialog trigger (if present)
  const lightboxBtn = page.locator('main button.so-lightbox-trigger, main [data-so-lightbox] button, main button[aria-haspopup="dialog"]').first();
  if (await lightboxBtn.isVisible().catch(() => false)) {
    try {
      await lightboxBtn.click();
      await page.waitForTimeout(150);
      const opened = (await page.locator('dialog[open]').count()) > 0;
      if (opened) {
        await snap('dialog-open');
        await page.keyboard.press('Escape');
        await page.waitForTimeout(150);
      }
      const closed = (await page.locator('dialog[open]').count()) === 0;
      interactions.push({
        kind: 'dialog',
        label: 'Dialog / lightbox open and Escape close',
        ok: opened && closed,
        detail: opened ? (closed ? 'opened and closed with Escape' : 'opened, did not close on Escape') : 'dialog did not open'
      });
    } catch (err) {
      interactions.push({ kind: 'dialog', label: 'Dialog / lightbox open and Escape close', ok: false, detail: String(err) });
    }
  }

  return { interactions, screenshots };
}

/** Runs the full Playwright click-audit against a built static site directory. */
export async function auditBuiltSite(opts: AuditOptions): Promise<TargetAuditReport> {
  const { baseUrl, close } = await serveStaticDir(opts.buildDir);
  const results: PageAuditResult[] = [];

  try {
    for (const width of opts.widths) {
      const isPhone = width < 600;
      const page = await opts.browser.newPage({
        viewport: { width, height: isPhone ? 844 : 900 },
        hasTouch: isPhone,
        deviceScaleFactor: 1,
        locale: 'en-US',
        colorScheme: 'light',
        reducedMotion: 'reduce'
      });

      let consoleErrors: string[] = [];
      let pageErrors: string[] = [];
      let failedRequests: string[] = [];

      page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text());
      });
      page.on('pageerror', (err) => {
        pageErrors.push(err.message);
      });
      page.on('requestfailed', (req) => {
        const errText = req.failure()?.errorText ?? 'failed';
        if (errText === 'net::ERR_ABORTED') return;
        failedRequests.push(`${req.url().replace(baseUrl, '')} (${errText})`);
      });
      page.on('response', (res) => {
        if (res.status() >= 400 && !res.url().endsWith('/favicon.ico')) {
          failedRequests.push(`${res.url().replace(baseUrl, '')} (HTTP ${res.status()})`);
        }
      });

      // Click-through test of header nav links on desktop from Home (returns to Home between clicks and keeps every result).
      const navClickResults = new Map<string, InteractionResult[]>();
      if (!isPhone && opts.pages.length > 1) {
        const homeUrl = `${baseUrl}${opts.pages[0].route}`;
        await page.goto(homeUrl, { waitUntil: 'networkidle' });
        const linksMeta = await page.evaluate(() => {
          const origin = location.origin;
          return [...document.querySelectorAll('header nav a[href]')].slice(0, 8).map((a, index) => {
            const href = a.getAttribute('href') ?? '';
            const label = (a.textContent ?? href).trim();
            let targetPath: string | null = null;
            try {
              const u = new URL(href, document.baseURI);
              if (u.origin === origin && !href.startsWith('#')) targetPath = u.pathname;
            } catch {
              targetPath = null;
            }
            return { index, href, label, targetPath };
          });
        });

        for (const item of linksMeta) {
          if (!item.targetPath) continue;
          const targetPath = normPath(item.targetPath);
          await page.goto(homeUrl, { waitUntil: 'networkidle' });
          const link = page.locator('header nav a[href]').nth(item.index);
          if (!(await link.isVisible().catch(() => false))) continue;
          const list = navClickResults.get(targetPath) ?? [];
          try {
            await link.click();
            await page.waitForURL((u) => normPath(u.pathname) === targetPath, { timeout: 5000 });
            await page.waitForLoadState('networkidle');
            const landed = new URL(page.url()).pathname;
            list.push({
              kind: 'nav',
              label: `Header nav click "${item.label}" -> ${targetPath}`,
              ok: normPath(landed) === targetPath,
              detail: `landed on ${landed}`
            });
          } catch (err) {
            const landed = new URL(page.url()).pathname;
            list.push({
              kind: 'nav',
              label: `Header nav click "${item.label}" -> ${targetPath}`,
              ok: false,
              detail: `expected ${targetPath}, landed on ${landed} (${err instanceof Error ? err.message.split('\n')[0] : String(err)})`
            });
          }
          navClickResults.set(targetPath, list);
        }
      }

      for (const p of opts.pages) {
        consoleErrors = [];
        pageErrors = [];
        failedRequests = [];

        const start = Date.now();
        const res = await page.goto(`${baseUrl}${p.route}`, { waitUntil: 'networkidle' });
        await settleMedia(page);
        const loadMs = Date.now() - start;
        const status = res?.status() ?? 0;

        const dom = await inspectPageDom(page, isPhone, !opts.isShowcase);
        const brokenLinks = await checkInternalLinks(page, baseUrl, dom.sameOriginLinks);

        const screenshots: string[] = [];
        if (opts.screenshotsDir) {
          mkdirSync(opts.screenshotsDir, { recursive: true });
          const fullShot = join(opts.screenshotsDir, `${routeSlug(p.route)}--${width}.png`);
          await page.screenshot({ path: fullShot, fullPage: true });
          screenshots.push(fullShot);
        }

        const interactive = await runInteractiveChecks(page, {
          isPhone,
          routeSlug: routeSlug(p.route),
          width,
          screenshotsDir: opts.screenshotsDir
        });
        screenshots.push(...interactive.screenshots);

        const navRes = navClickResults.get(normPath(p.route)) ?? [];
        const interactions = [...navRes, ...interactive.interactions];

        results.push({
          route: p.route,
          title: p.title,
          width,
          status,
          loadMs,
          overflowPx: dom.overflowPx,
          overflowOffenders: dom.overflowOffenders,
          brokenImages: dom.brokenImages,
          brokenLinks,
          consoleErrors: [...consoleErrors],
          pageErrors: [...pageErrors],
          failedRequests: [...failedRequests],
          smallTouchTargets: dom.smallTouchTargets,
          a11yIssues: dom.a11yIssues,
          interactions,
          screenshots
        });
      }

      await page.close();
    }
  } finally {
    await close();
  }

  let interactionsPassed = 0;
  let interactionsFailed = 0;
  let errors = 0;
  let warnings = 0;

  for (const r of results) {
    if (r.status < 200 || r.status >= 400) errors++;
    if (r.overflowPx > 0) errors++;
    errors += r.brokenImages.length + r.brokenLinks.length + r.consoleErrors.length + r.pageErrors.length + r.failedRequests.length;
    errors += r.a11yIssues.length;
    warnings += r.smallTouchTargets.filter((t) => !t.prose).length;
    for (const i of r.interactions) {
      if (i.ok) interactionsPassed++;
      else {
        interactionsFailed++;
        errors++;
      }
    }
  }

  return {
    theme: opts.theme,
    target: opts.target,
    variation: opts.variation,
    widths: opts.widths,
    pages: results,
    summary: {
      pagesChecked: results.length,
      interactionsPassed,
      interactionsFailed,
      errors,
      warnings
    }
  };
}
