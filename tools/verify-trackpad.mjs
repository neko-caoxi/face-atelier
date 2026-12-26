import puppeteer from 'puppeteer-core';

const url = process.argv[2] ?? 'http://127.0.0.1:5173/';

const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: 'new',
  args: ['--no-sandbox', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--window-size=1440,900', '--hide-scrollbars'],
  defaultViewport: { width: 1440, height: 900, deviceScaleFactor: 1 },
});
const page = await browser.newPage();
const logs = [];
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') logs.push(`[${m.type()}] ${m.text()}`); });
page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}`));
await page.goto(url, { waitUntil: 'networkidle2' });
await new Promise((r) => setTimeout(r, 4000));

const cx = 690, cy = 450;
await page.mouse.move(cx, cy);

await page.screenshot({ path: '/tmp/tp-0.png' });

// 1. 双指竖向轻扫（普通 wheel，多次小增量）→ 缩放
for (let i = 0; i < 12; i++) {
  await page.mouse.wheel({ deltaY: 20 });
  await new Promise((r) => setTimeout(r, 16));
}
await new Promise((r) => setTimeout(r, 700));
await page.screenshot({ path: '/tmp/tp-1-zoomout.png' });

// 2. pinch（ctrl+wheel）放大
await page.evaluate(() => {
  const c = document.querySelector('.viewport canvas');
  for (let i = 0; i < 20; i++) c.dispatchEvent(new WheelEvent('wheel', { deltaY: -2, ctrlKey: true, cancelable: true, bubbles: true }));
});
await new Promise((r) => setTimeout(r, 700));
await page.screenshot({ path: '/tmp/tp-2-pinchin.png' });

// 3. 双指横滑 → 水平平移
for (let i = 0; i < 10; i++) {
  await page.mouse.wheel({ deltaX: 25, deltaY: 0 });
  await new Promise((r) => setTimeout(r, 16));
}
await new Promise((r) => setTimeout(r, 700));
await page.screenshot({ path: '/tmp/tp-3-pan.png' });

// 4. 双击复位
await page.mouse.click(cx, cy, { count: 2, delay: 40 });
await new Promise((r) => setTimeout(r, 1200));
await page.screenshot({ path: '/tmp/tp-4-reset.png' });

console.log(logs.slice(0, 15).join('\n') || 'no errors');
await browser.close();
