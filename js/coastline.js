// 小鎮海線書頁（Coastline）互動腳本：
// 1) 晨間／黃昏／夜燈三態切換（localStorage 記憶）
// 2) 首頁近期文章快速分類篩選
// 3) 文章頁「本頁行程」目錄即時高亮與閱讀進度條
// 4) 程式碼區塊一鍵複製
// 5) 站內即時搜尋（/search.json）與點選載入 Disqus
(function () {
  'use strict';

  var STORAGE_KEY = 'coastline-theme';
  var VALID_THEMES = { morning: true, dusk: true, night: true };

  function applyTheme(mode) {
    if (!VALID_THEMES[mode]) mode = 'morning';
    document.documentElement.setAttribute('data-theme', mode);
    document.querySelectorAll('[data-set-theme]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-set-theme') === mode ? 'true' : 'false');
    });
    try { localStorage.setItem(STORAGE_KEY, mode); } catch (e) { /* ignore storage restrictions */ }
  }

  var currentTheme = document.documentElement.getAttribute('data-theme') || 'morning';
  applyTheme(currentTheme);

  document.querySelectorAll('[data-set-theme]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyTheme(btn.getAttribute('data-set-theme'));
    });
  });

  // Homepage quick category filters
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll('[data-filter-cat]'));
  if (filterBtns.length) {
    var rows = Array.prototype.slice.call(document.querySelectorAll('[data-post-cats]'));
    var emptyMsg = document.getElementById('filter-empty');
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.getAttribute('data-filter-cat');
        filterBtns.forEach(function (b) { b.classList.toggle('on', b === btn); });
        var visible = 0;
        rows.forEach(function (row) {
          var cats = (row.getAttribute('data-post-cats') || '').split('|');
          var show = target === 'all' || cats.indexOf(target) !== -1;
          row.hidden = !show;
          if (show) visible++;
        });
        if (emptyMsg) emptyMsg.hidden = visible > 0;
      });
    });
  }

  // Reading schedule TOC highlight & progress bar
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll('[data-toc]'));
  var progressFill = document.querySelector('[data-read-progress-fill]');
  var progressText = document.querySelector('[data-read-progress-text]');
  var articleEl = document.querySelector('.art');

  if (tocLinks.length || progressFill) {
    var heads = tocLinks
      .map(function (a) { return document.getElementById(a.getAttribute('data-toc')); })
      .filter(Boolean);
    var queued = false;

    var updateReadingState = function () {
      queued = false;
      if (heads.length) {
        var active = heads[0];
        heads.forEach(function (h) {
          if (h.getBoundingClientRect().top < 120) active = h;
        });
        tocLinks.forEach(function (a) {
          a.classList.toggle('on', !!active && a.getAttribute('data-toc') === active.id);
        });
      }
      if (progressFill && articleEl) {
        var rect = articleEl.getBoundingClientRect();
        var total = Math.max(1, articleEl.offsetHeight - window.innerHeight * 0.65);
        var scrolled = Math.min(total, Math.max(0, -rect.top + 80));
        var pct = Math.round((scrolled / total) * 100);
        progressFill.style.width = pct + '%';
        if (progressText) progressText.textContent = pct + '%';
      }
    };

    window.addEventListener('scroll', function () {
      if (!queued) {
        queued = true;
        requestAnimationFrame(updateReadingState);
      }
    }, { passive: true });
    updateReadingState();
  }

  // One-click Copy button on code blocks
  if (navigator.clipboard) {
    document.querySelectorAll('.art figure.highlight, .art > pre').forEach(function (block) {
      if (!block.querySelector('figcaption')) block.classList.add('has-copy-bar');
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'code-copy';
      btn.textContent = '複製';
      btn.addEventListener('click', function () {
        var codeNode = block.querySelector('.code pre') || block.querySelector('code') || block;
        navigator.clipboard.writeText(codeNode.innerText).then(function () {
          btn.textContent = '已複製';
          setTimeout(function () { btn.textContent = '複製'; }, 1600);
        });
      });
      block.appendChild(btn);
    });
  }

  // Client-side instant search page (/search/)
  var searchInput = document.getElementById('coast-search-input');
  var searchResults = document.getElementById('coast-search-results');
  var searchStatus = document.getElementById('coast-search-status');

  if (searchInput && searchResults) {
    var indexUrl = searchInput.getAttribute('data-index-url') || '/search.json';
    var postsData = null;

    var escHtml = function (s) {
      return String(s).replace(/[&<>"]/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
      });
    };

    var highlightText = function (text, terms) {
      var safe = escHtml(text);
      terms.forEach(function (term) {
        if (!term) return;
        var re = new RegExp('(' + term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
        safe = safe.replace(re, '<mark>$1</mark>');
      });
      return safe;
    };

    var renderSearch = function (query) {
      if (!postsData) return;
      var q = String(query || '').trim();
      var terms = q ? q.toLowerCase().split(/\s+/).filter(Boolean) : [];
      var matches = !terms.length
        ? postsData.slice(0, 12)
        : postsData.filter(function (p) {
            var hay = (p.title + ' ' + p.excerpt + ' ' + p.categories.join(' ') + ' ' + p.tags.join(' ') + ' ' + p.date).toLowerCase();
            return terms.every(function (t) { return hay.indexOf(t) !== -1; });
          });

      if (searchStatus) {
        searchStatus.textContent = q
          ? '關鍵字「' + q + '」找到 ' + matches.length + ' 篇文章'
          : '全部共 ' + postsData.length + ' 篇文章，輸入關鍵字即可即時篩選';
      }

      if (!matches.length) {
        searchResults.innerHTML = '<li class="filter-empty">找不到符合的文章，試試其他關鍵字或年份。</li>';
        return;
      }

      searchResults.innerHTML = matches.map(function (p) {
        var cat = p.categories[0] || '文章';
        var isFin = /理財|報稅|稅務/.test(cat);
        return (
          '<li class="post-row search-hit">' +
            '<div class="cat-tile ' + (isFin ? 'kind-finance' : 'kind-tech') + '" aria-hidden="true">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
                '<path d="M5 4h14v16H5z"/><path d="M9 9h6M9 13h6M9 17h4"/>' +
              '</svg>' +
            '</div>' +
            '<div>' +
              '<div class="post-row-meta">' +
                '<time class="num">' + escHtml(p.date) + '</time>' +
                '<span class="cat-badge ' + (isFin ? 'kind-finance' : '') + '">' + escHtml(cat) + '</span>' +
                '<span class="num">約 ' + p.minutes + ' 分鐘</span>' +
              '</div>' +
              '<h3 class="post-row-title"><a href="' + escHtml(p.path) + '">' + highlightText(p.title, terms) + '</a></h3>' +
              '<p class="post-row-excerpt">' + highlightText(p.excerpt, terms) + '</p>' +
            '</div>' +
          '</li>'
        );
      }).join('');
    };

    var params = new URLSearchParams(window.location.search);
    var initialQ = params.get('q') || '';
    if (initialQ) searchInput.value = initialQ;

    fetch(indexUrl)
      .then(function (r) { return r.json(); })
      .then(function (data) {
        postsData = data;
        renderSearch(searchInput.value);
      })
      .catch(function () {
        if (searchStatus) searchStatus.textContent = '無法載入搜尋索引。';
      });

    searchInput.addEventListener('input', function () {
      renderSearch(searchInput.value);
    });
  }

  // Click-to-load Disqus
  var thread = document.getElementById('disqus_thread');
  var loadBtn = thread && thread.querySelector('.load-comments');
  if (loadBtn) {
    loadBtn.addEventListener('click', function () {
      window.disqus_config = function () {
        this.page.url = thread.getAttribute('data-url');
        this.page.identifier = thread.getAttribute('data-id');
      };
      loadBtn.remove();
      var s = document.createElement('script');
      s.src = 'https://' + thread.getAttribute('data-shortname') + '.disqus.com/embed.js';
      s.setAttribute('data-timestamp', String(+new Date()));
      document.body.appendChild(s);
    });
  }
})();
