const puppeteer = require('puppeteer');
const { v4: uuidv4 } = require('uuid');
const { calculateScore } = require('../utils/scoring');
const { buildSuggestions } = require('../utils/suggestions');

async function runFullScan(url) {
  const startTime = Date.now();
  const tests = [];
  const consoleErrors = [];
  const networkFailures = [];
  const resourceTimings = [];

  let browser;
  try {
    browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
    });

    const page = await browser.newPage();

    // Capture console errors
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    // Capture failed network requests
    page.on('requestfailed', (req) => {
      networkFailures.push({ url: req.url(), reason: req.failure()?.errorText });
    });

    // Intercept responses for resource timing
    page.on('response', (res) => {
      resourceTimings.push({ url: res.url(), status: res.status() });
    });

    await page.setViewport({ width: 1280, height: 800 });

    // ── HTTP + Load Time ──────────────────────────────────────────────
    const t0 = Date.now();
    let httpStatus = 0;
    let httpError = null;
    try {
      const response = await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
      httpStatus = response.status();
    } catch (e) {
      httpError = e.message;
    }
    const loadTime = Date.now() - t0;

    tests.push(makeTest('HTTP Status', httpStatus >= 200 && httpStatus < 400 ? 'pass' : 'error',
      httpError ? `Request failed: ${httpError}` : `Returned HTTP ${httpStatus}`,
      'performance'));

    const loadStatus = loadTime < 3000 ? 'pass' : loadTime < 6000 ? 'warning' : 'error';
    tests.push(makeTest('Page Load Time', loadStatus,
      `${(loadTime / 1000).toFixed(2)}s ${loadStatus === 'pass' ? '(excellent)' : loadStatus === 'warning' ? '(acceptable)' : '(too slow)'}`,
      'performance'));

    // ── SSL ───────────────────────────────────────────────────────────
    const isHttps = url.startsWith('https://');
    tests.push(makeTest('SSL / HTTPS', isHttps ? 'pass' : 'error',
      isHttps ? 'Site uses HTTPS' : 'Site is not using HTTPS — insecure', 'performance'));

    // ── Console Errors ────────────────────────────────────────────────
    tests.push(makeTest('Console Errors', consoleErrors.length === 0 ? 'pass' : 'warning',
      consoleErrors.length === 0 ? 'No console errors detected' :
        `${consoleErrors.length} error(s): ${consoleErrors.slice(0, 2).join('; ')}`,
      'performance'));

    // ── Network Failures ──────────────────────────────────────────────
    tests.push(makeTest('Network Failures', networkFailures.length === 0 ? 'pass' : 'warning',
      networkFailures.length === 0 ? 'All network requests succeeded' :
        `${networkFailures.length} failed request(s)`,
      'performance'));

    // ── SEO ───────────────────────────────────────────────────────────
    const title = await page.title();
    const titleStatus = !title ? 'error' : title.length < 10 ? 'warning' : title.length > 70 ? 'warning' : 'pass';
    tests.push(makeTest('Page Title', titleStatus,
      title ? `"${title.substring(0, 80)}" (${title.length} chars)` : 'No <title> tag found', 'seo'));

    const metaDesc = await page.$eval('meta[name="description"]', el => el.getAttribute('content')).catch(() => null);
    const metaStatus = !metaDesc ? 'error' : metaDesc.length < 50 ? 'warning' : metaDesc.length > 160 ? 'warning' : 'pass';
    tests.push(makeTest('Meta Description', metaStatus,
      metaDesc ? `${metaDesc.length} chars` : 'Missing meta description', 'seo'));

    const ogTitle = await page.$eval('meta[property="og:title"]', el => el.getAttribute('content')).catch(() => null);
    const ogImage = await page.$eval('meta[property="og:image"]', el => el.getAttribute('content')).catch(() => null);
    const ogDesc = await page.$eval('meta[property="og:description"]', el => el.getAttribute('content')).catch(() => null);
    const ogCount = [ogTitle, ogImage, ogDesc].filter(Boolean).length;
    tests.push(makeTest('Open Graph Tags', ogCount === 3 ? 'pass' : ogCount > 0 ? 'warning' : 'error',
      ogCount === 3 ? 'og:title, og:image, og:description all present' :
        `Only ${ogCount}/3 OG tags found`, 'seo'));

    // ── Tracking ──────────────────────────────────────────────────────
    const pageSource = await page.content();
    const hasFBPixel = pageSource.includes('fbq(') || pageSource.includes('facebook.net/en_US/fbevents.js');
    tests.push(makeTest('Facebook Pixel', hasFBPixel ? 'pass' : 'warning',
      hasFBPixel ? 'Facebook Pixel detected' : 'No Facebook Pixel found', 'tracking'));

    const hasFBPageView = pageSource.includes("fbq('track', 'PageView")  || pageSource.includes('fbq("track","PageView') || pageSource.includes("fbq('track','PageView");
    tests.push(makeTest('FB PageView Event', hasFBPageView ? 'pass' : 'warning',
      hasFBPageView ? 'PageView event firing detected' : 'PageView event not detected', 'tracking'));

    const hasGTM = pageSource.includes('googletagmanager.com/gtm.js') || pageSource.includes('GTM-');
    const hasGA = pageSource.includes('gtag(') || pageSource.includes('google-analytics.com');
    tests.push(makeTest('Google Tag Manager / GA', (hasGTM || hasGA) ? 'pass' : 'warning',
      hasGTM ? 'Google Tag Manager detected' : hasGA ? 'Google Analytics detected' : 'No GTM or GA detected', 'tracking'));

    // ── Forms & UX ────────────────────────────────────────────────────
    const forms = await page.$$('form');
    tests.push(makeTest('Form Presence', forms.length > 0 ? 'pass' : 'warning',
      forms.length > 0 ? `${forms.length} form(s) found` : 'No forms detected on page', 'forms'));

    const hasNameField = await page.$('input[name*="name"], input[placeholder*="name" i], input[id*="name" i]').catch(() => null);
    const hasEmailField = await page.$('input[type="email"], input[name*="email" i], input[placeholder*="email" i]').catch(() => null);
    const hasPhoneField = await page.$('input[type="tel"], input[name*="phone" i], input[placeholder*="phone" i]').catch(() => null);
    const fieldCount = [hasNameField, hasEmailField, hasPhoneField].filter(Boolean).length;
    tests.push(makeTest('Form Fields (Name/Email/Phone)', fieldCount >= 2 ? 'pass' : fieldCount === 1 ? 'warning' : 'error',
      `Found: ${[hasNameField && 'Name', hasEmailField && 'Email', hasPhoneField && 'Phone'].filter(Boolean).join(', ') || 'none'}`,
      'forms'));

    const submitBtn = await page.$('button[type="submit"], input[type="submit"], button:not([type])').catch(() => null);
    tests.push(makeTest('Submit / CTA Button', submitBtn ? 'pass' : 'error',
      submitBtn ? 'Submit CTA button detected' : 'No submit button found', 'forms'));

    const hasRecaptcha = pageSource.includes('recaptcha') || pageSource.includes('g-recaptcha');
    tests.push(makeTest('reCAPTCHA', hasRecaptcha ? 'pass' : 'warning',
      hasRecaptcha ? 'reCAPTCHA detected' : 'No reCAPTCHA — consider adding spam protection', 'forms'));

    // ── Assets ────────────────────────────────────────────────────────
    const brokenImages = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll('img'));
      return imgs.filter(img => !img.complete || img.naturalWidth === 0).map(img => img.src);
    });
    tests.push(makeTest('Image Loading', brokenImages.length === 0 ? 'pass' : 'error',
      brokenImages.length === 0 ? 'All images loaded successfully' :
        `${brokenImages.length} broken image(s): ${brokenImages.slice(0, 2).join(', ')}`, 'assets'));

    // ── Legal ─────────────────────────────────────────────────────────
    const privacyLink = await page.$('a[href*="privacy"]').catch(() => null);
    tests.push(makeTest('Privacy Policy Link', privacyLink ? 'pass' : 'error',
      privacyLink ? 'Privacy Policy link found' : 'No Privacy Policy link detected', 'legal'));

    const tosLink = await page.$('a[href*="terms"], a[href*="tos"]').catch(() => null);
    tests.push(makeTest('Terms of Service Link', tosLink ? 'pass' : 'warning',
      tosLink ? 'Terms of Service link found' : 'No Terms of Service link detected', 'legal'));

    // ── Mobile ────────────────────────────────────────────────────────
    const viewportMeta = await page.$('meta[name="viewport"]').catch(() => null);
    tests.push(makeTest('Viewport Meta Tag', viewportMeta ? 'pass' : 'error',
      viewportMeta ? 'Viewport meta tag present' : 'Missing viewport meta — poor mobile experience', 'mobile'));

    await page.setViewport({ width: 375, height: 812 });
    await page.reload({ waitUntil: 'networkidle2' }).catch(() => {});
    const hasOverflow = await page.evaluate(() => document.body.scrollWidth > window.innerWidth);
    tests.push(makeTest('Mobile Layout Overflow', !hasOverflow ? 'pass' : 'warning',
      !hasOverflow ? 'No horizontal overflow on mobile' : 'Horizontal overflow detected on mobile viewport', 'mobile'));

    await browser.close();

    const scoring = calculateScore(tests);
    const suggestions = buildSuggestions(tests);

    return {
      id: uuidv4(),
      url,
      scannedAt: new Date().toISOString(),
      loadTimeMs: loadTime,
      httpStatus,
      tests,
      scoring,
      suggestions,
      summary: {
        passed: tests.filter(t => t.status === 'pass').length,
        warnings: tests.filter(t => t.status === 'warning').length,
        errors: tests.filter(t => t.status === 'error').length,
        total: tests.length,
      },
    };
  } catch (err) {
    if (browser) await browser.close().catch(() => {});
    throw err;
  }
}

function makeTest(name, status, details, category) {
  return { name, status, details, category, time: new Date().toISOString() };
}

module.exports = { runFullScan };
