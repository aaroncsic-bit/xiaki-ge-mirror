import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const expectedPaths = [
  '/',
  '/favicon.ico',
  '/assets/hero-red.jpg',
  '/assets/hero-castle.jpg',
  '/melita/',
  '/melita/styles.css',
  '/melita/script.js',
  '/data/notices.json',
  '/data/notices.schema.json',
  '/sea-known-issue-20261214/',
  '/sea-known-issue-20261216/',
  '/december-2026-battle-update/',
  '/december-2026-battle-update/styles.css',
  ...['01-zh', '02-zh', '03-zh', '04-zh', '05-zh', '06-zh'].map(name => `/december-2026-battle-update/assets/${name}.webp`),
  '/december-2026-battle-update/assets/07.jpg',
  '/december-2026-battle-update/assets/08.jpg',
  '/baselrane-family-renewal/',
  '/baselrane-family-renewal/styles.css',
  ...['family', 'sisters', 'joshua', 'issac', 'card'].map(name => `/baselrane-family-renewal/assets/${name}.webp`),
  '/winter-2026-character-preview/',
  '/senapati-camiel/',
  '/senapati-camiel/styles.css',
  '/client-64bit-update/',
  '/client-64bit-update/styles.css',
  ...['hero', 'card', 'improvements', 'roadmap', 'rollout', 'zone-poster', 'battle-poster', 'launcher', 'system-info'].map(name => `/client-64bit-update/assets/${name}.webp`),
  '/winter-2026-character-preview/styles.css',
  '/winter-2026-character-preview/assets/hero.png',
  '/winter-2026-character-preview/assets/card.png',
  '/winter-2026-character-preview/assets/camiel-banner.png',
  '/winter-2026-character-preview/assets/camiel-portrait.png',
  '/winter-2026-character-preview/assets/melita-banner.png',
  '/winter-2026-character-preview/assets/melita-portrait.png',
  '/winter-2026-character-preview/assets/duo-banner.png',
  '/winter-2026-character-preview/assets/duo-portrait.png',
  '/meister-lorch-event/',
  '/meister-lorch-event/assets/hero.jpg',
  '/lucia-appreciation-event/',
  '/lucia-appreciation-event/assets/hero.jpg',
  '/lucia-appreciation-event/assets/medal.png',
  '/can-this-heart-be-translated-event/',
  '/can-this-heart-be-translated-event/assets/hero.jpg',
  '/limit-break-theia-event/',
  '/limit-break-theia-event/assets/hero.jpg',
  '/theia-observation-log-event/',
  '/theia-observation-log-event/assets/hero.jpg',
  '/santa-grabber-gift-event/',
  '/santa-grabber-gift-event/assets/hero.jpg',
  '/panfilo-turkey-dish-event/',
  '/panfilo-turkey-dish-event/assets/hero.jpg',
  '/christmas-tree-decoration-event/',
  '/christmas-tree-decoration-event/assets/hero-zh.png',
  '/assets/sea-maintenance-20261209-zh.png',
  '/autumn-double-treat-event/',
  '/assets/sea-event-rewards.css',
  '/autumn-double-treat-event/assets/hero.jpg',
  '/autumn-double-treat-event/assets/autumn-mid.jpg',
  '/i-wanna-be-a-grown-up-event/',
  '/i-wanna-be-a-grown-up-event/assets/hero.jpg',
  '/sea-ping-test-guide/',
  '/sea-ping-test-guide/styles.css',
  '/one-bowl-to-grow-on-event/',
  '/one-bowl-to-grow-on-event/assets/hero.jpg',
  '/december-2026-limit-break-event/',
  '/december-2026-limit-break-event/assets/hero.jpg',
  '/limit-break-event/',
  '/limit-break-event/assets/hero.jpg',
  '/blackout/',
  '/blackout-detail/',
  '/blackout-detail/assets/card.png',
  '/blackout-detail/assets/01-zh.png',
  '/blackout-detail/assets/24-zh.png',
  '/blackout-detail/assets/25-zh.png',
  '/assets/kr-blackout-card.png',
  '/blackout/images/screenshot-02-01.webp',
  '/blackout/images/screenshot-02-02.webp',
  '/blackout/images/screenshot-02-04.webp',
  '/world-kindness-day-event/',
  '/cafe-event/',
  '/risky-memory-test-event/',
  '/theia/',
  '/lisse-enhanced-bullet/',
  '/daily-mission-reward-update/',
  '/october-update/',
  '/pioneer-update/'
];
const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.gif': 'image/gif',
  '.html': 'text/html; charset=utf-8',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp'
};

const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname);
    let filePath = path.join(rootDir, pathname);
    if (pathname.endsWith('/')) filePath = path.join(filePath, 'index.html');
    if ((await stat(filePath)).isDirectory()) filePath = path.join(filePath, 'index.html');
    const body = await readFile(filePath);
    response.writeHead(200, { 'Content-Type': contentTypes[path.extname(filePath).toLowerCase()] || 'application/octet-stream' });
    response.end(body);
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Not found');
  }
});

await new Promise((resolve, reject) => {
  server.once('error', reject);
  server.listen(0, '127.0.0.1', resolve);
});

try {
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;
  for (const pathname of expectedPaths) {
    const response = await fetch(`${baseUrl}${pathname}`);
    if (!response.ok) throw new Error(`${pathname} 回應 ${response.status}`);
  }

  const feedResponse = await fetch(`${baseUrl}/data/notices.json`);
  if (!feedResponse.headers.get('content-type')?.startsWith('application/json')) {
    throw new Error('notices.json 的 Content-Type 不是 application/json。');
  }
  const feed = await feedResponse.json();
  if (feed.schema_version !== 1 || feed.notices.length !== 49) {
    throw new Error('HTTP 取得的公告 JSON 結構或數量錯誤。');
  }

  const schema = await (await fetch(`${baseUrl}/data/notices.schema.json`)).json();
  if (schema.title !== '夏希漢化公告 Feed') throw new Error('公告 schema 無法正確讀取。');

  console.log('本機 HTTP 測試成功：首頁、SEA 公告頁、韓版子頁、繁中配圖、BLACKOUT素材、49 篇公告 JSON 與 schema 均可正常讀取。');
} finally {
  await new Promise(resolve => server.close(resolve));
}
