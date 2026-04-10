const SUGGESTIONS = {
  'HTTP Status': {
    warning: { why: 'Non-200 responses hurt SEO and trust.', fix: 'Check server config, DNS, and redirects. Ensure the URL resolves cleanly.' },
    error: { why: 'Page is unreachable — zero conversions possible.', fix: 'Verify the URL, check DNS propagation, and confirm hosting is active.' },
  },
  'Page Load Time': {
    warning: { why: 'Pages loading 3–6s lose 50%+ of mobile users.', fix: 'Compress images, enable CDN, minify JS/CSS, and defer non-critical scripts.' },
    error: { why: 'Pages over 6s have near-zero conversion rates.', fix: 'Audit with Lighthouse, switch to faster hosting, remove unused plugins, implement lazy loading.' },
  },
  'SSL / HTTPS': {
    error: { why: 'Browsers flag HTTP sites as "Not Secure". Chrome blocks them for forms.', fix: 'Install an SSL certificate (free via Let\'s Encrypt). GHL provides this automatically — check domain settings.' },
  },
  'Console Errors': {
    warning: { why: 'JS errors silently break form submissions, pixel firing, and tracking.', fix: 'Open DevTools → Console and fix each error. Common culprits: missing scripts, CORS issues, third-party conflicts.' },
  },
  'Network Failures': {
    warning: { why: 'Failed requests break pixels, fonts, and functionality.', fix: 'Check blocked resources in DevTools → Network. Ensure CDN links are valid and CORS headers are set.' },
  },
  'Page Title': {
    warning: { why: 'Titles <10 or >70 chars are cut off in SERPs, reducing click-through.', fix: 'Write a 50–65 char title including your main keyword and value proposition.' },
    error: { why: 'Missing title = invisible in search results and poor social shares.', fix: 'Add a <title> tag in your funnel builder\'s page settings. Include your main keyword.' },
  },
  'Meta Description': {
    warning: { why: 'Off-length descriptions get cut off or rewritten by Google.', fix: 'Write 120–160 char descriptions. Include a call-to-action and primary keyword.' },
    error: { why: 'Missing meta descriptions hurt click-through rates from search.', fix: 'Add meta description in GHL page settings → SEO Meta Data.' },
  },
  'Open Graph Tags': {
    warning: { why: 'Incomplete OG tags mean ugly shares on Facebook, LinkedIn, Slack.', fix: 'Add og:title, og:description, and og:image (minimum 1200×630px) in your page settings.' },
    error: { why: 'No OG tags = no preview image when shared — kills social campaign performance.', fix: 'Add all OG meta tags. In GHL: Settings → SEO → Social Sharing section.' },
  },
  'Facebook Pixel': {
    warning: { why: 'Without a pixel, you can\'t retarget visitors or optimize ad campaigns.', fix: 'Install your Facebook Pixel ID in GHL → Settings → Integrations → Facebook Pixel. Verify with Meta Pixel Helper Chrome extension.' },
  },
  'FB PageView Event': {
    warning: { why: 'PageView is required for all Facebook ad attribution and funnel analytics.', fix: 'Ensure fbq("track","PageView") fires on load. Check your pixel is placed in <head>, not just <body>.' },
  },
  'Google Tag Manager / GA': {
    warning: { why: 'No GA/GTM means zero visibility into traffic sources and conversion paths.', fix: 'Install GTM or GA4 via GHL integrations or the custom code/header injection field.' },
  },
  'Form Presence': {
    warning: { why: 'No form detected — your funnel can\'t capture leads.', fix: 'Add a lead capture form. In GHL: drag a Form element onto the page. Check if form is loaded via iframe or dynamic JS (may need manual verification).' },
  },
  'Form Fields (Name/Email/Phone)': {
    warning: { why: 'Missing key fields reduces lead quality and follow-up ability.', fix: 'Add name, email, and phone fields to your form. At minimum, name + email are required for any funnel.' },
    error: { why: 'No recognizable form fields — leads cannot be collected.', fix: 'Build your form in GHL with proper field types (First Name, Email, Phone). Avoid custom field names that aren\'t recognizable.' },
  },
  'Submit / CTA Button': {
    error: { why: 'No submit button = no conversions. Visitors can\'t complete the form.', fix: 'Ensure your form has a submit button with type="submit". Check GHL form builder → button settings.' },
  },
  'reCAPTCHA': {
    warning: { why: 'Without CAPTCHA, your forms are vulnerable to spam bots.', fix: 'Enable reCAPTCHA in GHL form settings → Spam Protection. Use v3 for invisible protection.' },
  },
  'Image Loading': {
    error: { why: 'Broken images destroy credibility and can cause layout shifts.', fix: 'Re-upload broken images. Check for typos in image URLs. Ensure your CDN or media storage is accessible.' },
  },
  'Privacy Policy Link': {
    error: { why: 'Required by GDPR, CCPA, and most ad platforms. Missing it can get your ad accounts banned.', fix: 'Add a Privacy Policy page and link it in your footer. GHL has a template — Settings → Privacy Policy.' },
  },
  'Terms of Service Link': {
    warning: { why: 'Missing ToS can create legal liability and is required by many payment processors.', fix: 'Add a Terms of Service page and link in your footer. Required if selling anything online.' },
  },
  'Viewport Meta Tag': {
    error: { why: 'Without viewport meta, your page renders full-desktop-width on mobile — unreadable.', fix: 'Add <meta name="viewport" content="width=device-width, initial-scale=1"> to your <head>. GHL adds this automatically — check if custom code is overriding it.' },
  },
  'Mobile Layout Overflow': {
    warning: { why: '67% of funnel traffic is mobile. Horizontal overflow kills UX and conversions.', fix: 'Check for elements with fixed pixel widths wider than 375px. Use max-width: 100% on images and containers. Test in GHL\'s mobile preview mode.' },
  },
};

function buildSuggestions(tests) {
  return tests
    .filter(t => t.status !== 'pass')
    .map(t => {
      const entry = SUGGESTIONS[t.name];
      if (!entry) return null;
      const suggestion = entry[t.status] || entry['warning'] || entry['error'];
      return suggestion ? { test: t.name, status: t.status, category: t.category, ...suggestion } : null;
    })
    .filter(Boolean);
}

module.exports = { buildSuggestions };
