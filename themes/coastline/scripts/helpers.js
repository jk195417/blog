/* global hexo */
'use strict';

const crypto = require('crypto');

// Helpers & static generators for the coastline theme:
// - Reading time & minute:second stamped TOC ("本頁行程")
// - Clean plain-text excerpt fallback
// - Category 2D line micro-icon classification
// - Static /search.json index + /categories/, /tags/, /search/ pages

const HTML_ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  '#39': "'",
  '#x27': "'",
  apos: "'",
  nbsp: ' ',
};

function plain(html) {
  return String(html || '')
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(amp|lt|gt|quot|#39|#x27|apos|nbsp);/gi, (_, name) => HTML_ENTITIES[name.toLowerCase()] || ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// About 400 CJK characters or 200 English words per minute.
function minutesOf(html) {
  const text = plain(html);
  const cjk = (text.match(/[㐀-鿿豈-﫿]/g) || []).length;
  const words = (text.replace(/[㐀-鿿豈-﫿]/g, ' ').match(/[A-Za-z0-9]+/g) || []).length;
  return cjk / 400 + words / 200;
}

function formatMMSS(totalMinutes) {
  const sec = Math.max(0, Math.round(totalMinutes * 60));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

hexo.extend.helper.register('coast_read_minutes', function (post) {
  return Math.max(1, Math.round(minutesOf(post.content)));
});

hexo.extend.helper.register('coast_pad', function (n) {
  return String(n).padStart(2, '0');
});

hexo.extend.helper.register('coast_avatar_url', function (authorCfg, size = 128) {
  if (!authorCfg) return '';
  if (authorCfg.avatar) return this.url_for(authorCfg.avatar);
  if (authorCfg.gravatar) {
    const hash = crypto
      .createHash('sha256')
      .update(String(authorCfg.gravatar).trim().toLowerCase())
      .digest('hex');
    return `https://www.gravatar.com/avatar/${hash}?s=${size}&d=mp`;
  }
  return '';
});

hexo.extend.helper.register('coast_excerpt', function (post, maxLen = 115) {
  const raw = post.description || post.excerpt || post.content || '';
  const text = plain(raw);
  if (text.length <= maxLen) return text;
  return text.slice(0, maxLen).trimEnd() + '…';
});

// Check whether `updated:` was explicitly written in front-matter (ignoring file mtime).
hexo.extend.helper.register('coast_explicit_updated', function (post) {
  const raw = String(post.raw || '').trimStart();
  const hasUpdated = raw.startsWith('---') && /^updated:\s*\S/m.test(raw.split(/^---\s*$/m)[1] || '');
  if (!hasUpdated || !post.updated) return null;
  if (post.updated.format('YYYY-MM-DD') === post.date.format('YYYY-MM-DD')) return null;
  return post.updated;
});

// Headings of the post (h2, fallback to h3), each with MM:SS start timestamp.
hexo.extend.helper.register('coast_schedule', function (post) {
  const html = String(post.content || '');
  const level = /<h2[\s>]/i.test(html) ? 2 : 3;
  const re = new RegExp(`<h${level}[^>]*id="([^"]+)"[^>]*>([\\s\\S]*?)<\\/h${level}>`, 'gi');
  const items = [];
  let match;
  while ((match = re.exec(html))) {
    const startMin = minutesOf(html.slice(0, match.index));
    items.push({
      id: match[1],
      text: plain(match[2]),
      time: formatMMSS(startMin),
      minute: Math.floor(startMin),
    });
  }
  return items;
});

// Primary category name + visual kind ('finance', 'software', 'thesis', 'life', 'tech').
hexo.extend.helper.register('coast_cat_info', function (post) {
  const cats = post.categories ? post.categories.map((c) => c.name) : [];
  const name = cats[0] || '文章';
  let kind = 'tech';
  if (/理財|報稅|稅務|投資/.test(name)) kind = 'finance';
  else if (/軟體|工具|繪圖/.test(name)) kind = 'software';
  else if (/碩論|研究/.test(name)) kind = 'thesis';
  else if (/生活|隨筆/.test(name)) kind = 'life';
  return { name, kind, all: cats };
});

// Years with post counts, sorted newest first.
hexo.extend.helper.register('coast_years', function () {
  const map = new Map();
  this.site.posts.sort('-date').each((post) => {
    const y = post.date.format('YYYY');
    map.set(y, (map.get(y) || 0) + 1);
  });
  return Array.from(map.entries()).map(([year, count]) => ({ year, count }));
});

// Same-category related posts (excluding current post).
hexo.extend.helper.register('coast_related', function (post, limit = 4) {
  const cats = new Set(post.categories ? post.categories.map((c) => c.name) : []);
  if (!cats.size) return [];
  return this.site.posts
    .sort('-date')
    .filter((p) => p._id !== post._id && p.categories.some((c) => cats.has(c.name)))
    .toArray()
    .slice(0, limit);
});

// Static generators: /categories/, /tags/, /search/, and /search.json
hexo.extend.generator.register('coastline_pages', function (locals) {
  const searchData = locals.posts
    .sort('-date')
    .map((post) => {
      const cats = post.categories.map((c) => c.name);
      const tags = post.tags.map((t) => t.name);
      return {
        title: post.title,
        path: hexo.config.root + post.path.replace(/^\/+/, ''),
        date: post.date.format('YYYY-MM-DD'),
        categories: cats,
        tags,
        minutes: Math.max(1, Math.round(minutesOf(post.content))),
        excerpt: plain(post.description || post.excerpt || post.content).slice(0, 140),
      };
    });

  return [
    { path: 'categories/index.html', layout: ['categories'], data: { title: '分類' } },
    { path: 'tags/index.html', layout: ['tags'], data: { title: '標籤' } },
    { path: 'search/index.html', layout: ['search'], data: { title: '站內搜尋' } },
    { path: 'search.json', data: JSON.stringify(searchData) },
  ];
});
