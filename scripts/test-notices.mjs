import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildFeed, validateFeed } from './generate-notices.mjs';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const originalHtml = readFileSync(path.join(rootDir, 'index.html'), 'utf8');

const initialFeed = buildFeed({
  rootDir,
  indexHtml: originalHtml,
  previousFeed: null,
  now: '2026-10-28T10:00:00.000Z'
});

assert.equal(initialFeed.notices.length, 36, '應轉換 36 篇目前公告');
assert.equal(initialFeed.notices.filter(notice => notice.category === 'sea_event').length, 21);
assert.equal(initialFeed.notices.filter(notice => notice.category === 'kr_update').length, 13);
assert.equal(initialFeed.notices.filter(notice => notice.category === 'sea_maintenance').length, 2);
const melita = initialFeed.notices.find(notice => notice.id === 'kr-2026-12-17-melita');
assert.equal(melita.category, 'kr_update');
assert.equal(melita.status, 'published');
assert.equal(melita.url, 'https://aaroncsic-bit.github.io/xiaki-ge-mirror/melita/');
assert.equal(melita.server_scope, 'KR');
assert.equal(melita.sea_release_status, 'unconfirmed');
assert.ok(initialFeed.notices.every(notice => notice.category !== 'sea_known_issue'));
const officialIssue = initialFeed.notices.find(notice => notice.id === 'sea-known-issue-2026-12-14-anniversary-token');
assert.equal(officialIssue.category, 'sea_event');
assert.equal(officialIssue.category_label, 'SEA 活動');
assert.equal(officialIssue.url, 'https://aaroncsic-bit.github.io/xiaki-ge-mirror/sea-known-issue-20261214/');
assert.equal(officialIssue.server_scope, 'SEA');
assert.equal(officialIssue.sea_release_status, 'confirmed');
assert.ok(!('maintenance_windows' in officialIssue), '已知問題不得捏造維修時段');
assert.equal(officialIssue.source_url, 'https://www.granadoespada.com/page/newsview.php?n=878');
assert.ok(officialIssue.content_text.includes('1：1'));
assert.equal(officialIssue.expires_at, '2026-12-17T00:00:00+08:00');
const ongoingIssue = initialFeed.notices.find(notice => notice.id === 'sea-known-issue-2026-12-16-non-english-names');
assert.equal(ongoingIssue.category, 'sea_maintenance');
assert.equal(ongoingIssue.status, 'published');
assert.equal(ongoingIssue.published_date, '2026-12-16');
assert.equal(ongoingIssue.expires_at, '2026-12-18T00:00:00+08:00', '12/17 臨時維修應在隔天台灣時間 00:00 隱藏');
assert.equal(ongoingIssue.source_url, 'https://www.granadoespada.com/page/newsview.php?n=885');
assert.equal(ongoingIssue.url, 'https://aaroncsic-bit.github.io/xiaki-ge-mirror/sea-known-issue-20261216/');
assert.ok(ongoingIssue.content_text.includes('黨派及角色名稱'));
assert.ok(ongoingIssue.content_text.includes('13:00～13:30'));
assert.ok(ongoingIssue.content_text.includes('使用時間延長 10 小時'));
assert.ok(!('maintenance_windows' in ongoingIssue));
const battleUpdate = initialFeed.notices.find(notice => notice.id === 'kr-2026-12-11-battle-experience-update');
assert.equal(battleUpdate.category, 'kr_update');
assert.equal(battleUpdate.status, 'published');
assert.equal(battleUpdate.url, 'https://aaroncsic-bit.github.io/xiaki-ge-mirror/december-2026-battle-update/');
assert.ok(originalHtml.indexOf('id="maintenance"') < originalHtml.indexOf('id="official-issues"'));
assert.ok(originalHtml.indexOf('id="official-issues"') < originalHtml.indexOf('id="feedback"'));
assert.ok(originalHtml.includes('<a href="#official-issues">官方已知問題</a>'));
assert.ok(initialFeed.notices.every(notice => notice.revision === 1));
assert.ok(initialFeed.notices.every(notice => notice.published_at === null));
assert.ok(initialFeed.notices.filter(notice => notice.server_scope === 'KR').every(notice => notice.sea_release_status === 'unconfirmed'));
const pingGuide = initialFeed.notices.find(notice => notice.id === 'sea-event-2026-12-31-ping-test');
assert.ok(pingGuide, '應收錄 SEA 890 延遲測試指南');
assert.equal(pingGuide.source_url, 'https://www.granadoespada.com/page/newsview.php?n=890');
assert.equal(pingGuide.category, 'sea_event');
assert.equal(pingGuide.published_date, '2026-12-31');
assert.equal(pingGuide.expires_at, null);
assert.ok(pingGuide.url.endsWith('/sea-ping-test-guide/'));
for (const phrase of ['Ferruccio', 'Jilberto', 'Espada', '10 毫秒或 10%', '重新測試', '複製結果']) {
  assert.ok(pingGuide.content_text.includes(phrase), '公告缺少：' + phrase);
}
assert.ok(initialFeed.notices.some(notice => notice.source_url === 'https://www.granadoespada.com/page/newsview.php?n=888' && notice.category === 'sea_event' && notice.content_text.includes('活動用伊奈克斯空靈武器召喚石')));
assert.ok(initialFeed.notices.some(notice => notice.source_url === 'https://www.granadoespada.com/page/newsview.php?n=887' && notice.category === 'sea_event' && notice.content_text.includes('活動用玫瑰之刺')));
const maintenanceId = 'sea-maintenance-2026-12-30';
const initialMaintenance = initialFeed.notices.find(notice => notice.id === maintenanceId);
assert.equal(initialMaintenance.source_url, 'https://www.granadoespada.com/page/newsview.php?n=889');
assert.equal(initialMaintenance.important, false);
assert.equal(initialMaintenance.expires_at, '2026-12-30T16:00:00+08:00');
assert.equal(initialMaintenance.published_date, '2026-12-30');
assert.ok(initialMaintenance.content_text.includes('終末引路人'));
assert.ok(initialMaintenance.content_text.includes('露西亞的冬季抽獎券'));
assert.ok(initialMaintenance.content_text.includes('夏希漢化繁中活動頁'));
const lorchEvent = initialFeed.notices.find(notice => notice.id === 'sea-event-2026-11-10-meister-lorch-demanding-customers');
assert.equal(lorchEvent.category, 'sea_event');
assert.ok(lorchEvent.content_text.includes('卓越 B 經驗值卡片'));
assert.ok(lorchEvent.content_text.includes('活動用法蘭諾武器召喚石'));
const luciaEvent = initialFeed.notices.find(notice => notice.id === 'sea-event-2026-12-01-lucia-appreciation');
assert.equal(luciaEvent.category, 'sea_event');
assert.ok(luciaEvent.content_text.includes('卓越 A 經驗值卡片'));
const heartEvent = initialFeed.notices.find(notice => notice.id === 'sea-event-2026-12-08-can-this-heart-be-translated');
assert.equal(heartEvent.category, 'sea_event');
assert.ok(heartEvent.content_text.includes('卓越 B 經驗值卡片'));
assert.ok(!initialMaintenance.content_text.includes('卓越 A 經驗值卡片'));
assert.ok(!initialMaintenance.content_text.includes('EVENT GUIDE 01'), '維修公告不得誤用活動頁正文');
assert.deepEqual(initialMaintenance.maintenance_windows, [
  {
    timezone_code: 'SGT',
    timezone_label: '台灣時間',
    date: '2026-12-30',
    start_time: '13:00',
    end_time: '16:00',
    display_text: '2026年12月30日 13:00～16:00'
  },
  {
    timezone_code: 'EST',
    timezone_label: '美國東部時間',
    date: '2026-12-30',
    start_time: '00:00',
    end_time: '03:00',
    display_text: '2026年12月30日 00:00～03:00'
  },
  {
    timezone_code: 'CET',
    timezone_label: '歐洲中部時間',
    date: '2026-12-30',
    start_time: '06:00',
    end_time: '09:00',
    display_text: '2026年12月30日 06:00～09:00'
  }
]);
assert.ok(initialFeed.notices.filter(notice => notice.category !== 'sea_maintenance').every(notice => !('maintenance_windows' in notice)));
validateFeed(initialFeed);

const previousKnownIssueFeed = structuredClone(initialFeed);
previousKnownIssueFeed.feed_revision = 40;
const previousKnownIssue = previousKnownIssueFeed.notices.find(notice => notice.id === officialIssue.id);
previousKnownIssue.category = 'sea_maintenance';
previousKnownIssue.category_label = 'SEA 維修';
previousKnownIssue.revision = 3;
const compatibleFeed = buildFeed({
  rootDir,
  indexHtml: originalHtml,
  previousFeed: previousKnownIssueFeed,
  now: '2026-12-14T05:30:00.000Z'
});
assert.equal(compatibleFeed.feed_revision, 41);
assert.equal(compatibleFeed.notices.find(notice => notice.id === officialIssue.id).revision, 4);
assert.ok(compatibleFeed.notices.filter(notice => notice.id !== officialIssue.id)
  .every(notice => notice.revision === 1), '其他已讀公告不得因分類相容修正而增加修訂版號');
assert.ok(compatibleFeed.notices.every(notice => notice.category !== 'sea_known_issue'));

const legacyFeed = structuredClone(initialFeed);
delete legacyFeed.notices.find(notice => notice.id === maintenanceId).maintenance_windows;
const migratedFeed = buildFeed({
  rootDir,
  indexHtml: originalHtml,
  previousFeed: legacyFeed,
  now: '2026-10-28T10:30:00.000Z'
});
assert.equal(migratedFeed.feed_revision, 2, '新增結構化維修時間時應增加 feed_revision');
assert.equal(migratedFeed.notices.find(notice => notice.id === maintenanceId).revision, 2, 'SEA 維修公告應增加修訂版號');
assert.ok(migratedFeed.notices.filter(notice => notice.id !== maintenanceId).every(notice => notice.revision === 1), '其他公告不得受到影響');

const unchangedFeed = buildFeed({
  rootDir,
  indexHtml: originalHtml,
  previousFeed: initialFeed,
  now: '2026-10-28T11:00:00.000Z'
});
assert.equal(unchangedFeed.feed_revision, 1, '未修改內容不得增加 feed_revision');
assert.equal(unchangedFeed.generated_at, initialFeed.generated_at, '未修改內容不得改寫 generated_at');
assert.ok(unchangedFeed.notices.every(notice => notice.revision === 1));

const crlfFeed = buildFeed({
  rootDir,
  indexHtml: originalHtml.replace(/\r?\n/g, '\r\n'),
  previousFeed: null,
  now: '2026-10-28T10:00:00.000Z'
});
const lfFeed = buildFeed({
  rootDir,
  indexHtml: originalHtml.replace(/\r?\n/g, '\n'),
  previousFeed: crlfFeed,
  now: '2026-10-28T11:00:00.000Z'
});
assert.equal(lfFeed.feed_revision, 1, '換行格式不同不得增加 feed_revision');
assert.ok(lfFeed.notices.every(notice => notice.revision === 1), '換行格式不同不得增加公告修訂版號');

const changedMaintenanceHtml = originalHtml.replace(
  '2026年12月30日 13:00～16:00',
  '2026年12月30日 13:05～16:00'
);
const changedMaintenanceFeed = buildFeed({
  rootDir,
  indexHtml: changedMaintenanceHtml,
  previousFeed: initialFeed,
  now: '2026-10-28T11:30:00.000Z'
});
const changedMaintenance = changedMaintenanceFeed.notices.find(notice => notice.id === maintenanceId);
assert.equal(changedMaintenance.revision, 2, '維修時間變更應增加公告修訂版號');
assert.equal(changedMaintenance.maintenance_windows[0].start_time, '13:05');
assert.ok(changedMaintenanceFeed.notices.filter(notice => notice.id !== maintenanceId).every(notice => notice.revision === 1));

const missingTimezoneHtml = originalHtml.replace(
  /\s*<p><strong>CET／歐洲中部時間<\/strong><time[^>]*>2026年12月30日 06:00～09:00<\/time><\/p>/,
  ''
);
assert.throws(
  () => buildFeed({ rootDir, indexHtml: missingTimezoneHtml, previousFeed: initialFeed, now: '2026-10-28T11:45:00.000Z' }),
  /必須包含 SGT、EST、CET 三組維修時間/,
  '缺少任一時區時必須停止產生公告 JSON'
);

const changedHtml = originalHtml.replace(
  '任務活動結束，目前剩下禮包內容。',
  '任務活動結束，測試修訂內容。'
);
assert.notEqual(changedHtml, originalHtml, '測試必須實際修改公告內容');

const revisedFeed = buildFeed({
  rootDir,
  indexHtml: changedHtml,
  previousFeed: initialFeed,
  now: '2026-10-14T12:00:00.000Z'
});
const revisedNotice = revisedFeed.notices.find(notice => notice.id === 'sea-event-2026-09-30-20th-anniversary-extension');
assert.equal(revisedFeed.feed_revision, 2);
assert.equal(revisedNotice.revision, 2, '修改後應保留 ID 並增加修訂版號');
assert.equal(revisedNotice.status, 'published');

const escapedId = 'sea-event-2026-09-30-20th-anniversary-extension';
const withdrawnHtml = changedHtml.replace(
  new RegExp(`<article\\b[^>]*data-notice-id="${escapedId}"[^>]*>[\\s\\S]*?<\\/article>`, 'i'),
  ''
);
const withdrawnFeed = buildFeed({
  rootDir,
  indexHtml: withdrawnHtml,
  previousFeed: revisedFeed,
  now: '2026-10-14T13:00:00.000Z'
});
const withdrawnNotice = withdrawnFeed.notices.find(notice => notice.id === escapedId);
assert.equal(withdrawnFeed.notices.length, 36, '撤回公告應保留墓碑紀錄');
assert.equal(withdrawnNotice.revision, 3, '撤回時應再次增加修訂版號');
assert.equal(withdrawnNotice.status, 'withdrawn');
assert.equal(withdrawnNotice.withdrawn_at, '2026-10-14T13:00:00.000Z');
validateFeed(withdrawnFeed);

const futureCategoryMarkup = `
  <article data-notice-id="xiaki-general-test" data-notice-category="xiaki_general" data-notice-published-date="2026-10-14" data-notice-published-at="2026-10-14T21:00:00+08:00" data-notice-important="true" data-notice-status="published">
    <a href="#feedback"><h3>夏希漢化一般公告測試</h3></a><p>一般公告分類測試內容。</p>
  </article>
  <article data-notice-id="xiaki-release-test" data-notice-category="xiaki_release" data-notice-published-date="2026-10-14" data-notice-published-at="2026-10-14T22:00:00+08:00" data-notice-important="true" data-notice-status="published">
    <a href="#top"><h3>夏希漢化正式發布測試</h3></a><p>正式發布分類測試內容。</p>
  </article>`;
const allCategoryHtml = originalHtml.replace('</main>', `${futureCategoryMarkup}\n</main>`);
const allCategoryFeed = buildFeed({
  rootDir,
  indexHtml: allCategoryHtml,
  previousFeed: initialFeed,
  now: '2026-10-14T14:00:00.000Z'
});
const generalNotice = allCategoryFeed.notices.find(notice => notice.id === 'xiaki-general-test');
const releaseNotice = allCategoryFeed.notices.find(notice => notice.id === 'xiaki-release-test');
assert.equal(generalNotice.category, 'xiaki_general');
assert.equal(releaseNotice.category, 'xiaki_release');
assert.equal(generalNotice.server_scope, 'XIAXI');
assert.equal(generalNotice.published_precision, 'datetime');
assert.equal(generalNotice.published_at, '2026-10-14T21:00:00+08:00');
validateFeed(allCategoryFeed);

console.log('公告接口測試成功：36 篇轉換、已知問題映射、例行維修時間、舊資料遷移、未變更、修改、撤回、五種管理器分類與日期精度規則均通過。');
