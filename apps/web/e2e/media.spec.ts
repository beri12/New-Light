import { expect, test } from '@playwright/test';

/**
 * Every picture and film on the main pages must load. Catches a renamed or
 * moved file that the content or a page still points at.
 */
const PAGES = [
  '/en',
  '/en/destinations',
  '/en/destinations/lalibela',
  '/en/tours',
  '/en/gallery',
  '/en/hotels',
  '/en/flights',
  '/en/about',
  '/en/contact',
  '/en/blog',
  '/en/faq',
];

test('every image and film on the main pages loads', async ({ page, request, isMobile }) => {
  test.skip(isMobile, 'one viewport is enough');
  test.setTimeout(120_000);
  const sources = new Set<string>();
  for (const path of PAGES) {
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    const found = await page.evaluate(() => {
      const urls: string[] = [];
      document.querySelectorAll('img').forEach((img) => {
        // next/image: the original file is in the url= parameter
        const src = img.getAttribute('src') ?? '';
        const inner = src.startsWith('/_next/image') ? new URL(src, location.origin).searchParams.get('url') : src;
        if (inner) urls.push(inner);
      });
      document.querySelectorAll('video').forEach((video) => {
        const src = video.getAttribute('src');
        const poster = video.getAttribute('poster');
        if (src) urls.push(src);
        if (poster) urls.push(poster);
      });
      return urls;
    });
    for (const url of found) if (url.startsWith('/media/')) sources.add(url);
  }

  expect(sources.size).toBeGreaterThan(10);
  // The hero film is chosen after hydration, so check the configured ones too.
  sources.add('/media/film/ilkee.mp4');
  sources.add('/media/film/ilkee-mobile.mp4');
  sources.add('/media/og-new-light.jpg');

  const missing: string[] = [];
  for (const url of sources) {
    const response = await request.head(url);
    if (response.status() !== 200) missing.push(`${url} → ${response.status()}`);
  }
  expect(missing).toEqual([]);
});
