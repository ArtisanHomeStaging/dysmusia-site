// The Dysmusia Project — research data loader
// Shared helpers for research.html, research-summaries.html,
// research-timeline.html and research-map.html. Reads research.json
// (admin.html writes draft edits to localStorage the same way
// content-loader.js does for content.json).

(function (global) {
  var scriptEl = document.currentScript;
  var dataUrl = new URL('../research.json', scriptEl.src);

  var ICONS = {
    note: '<path d="M9 17V5l10-2v12" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6.5" cy="17.5" r="2.5" stroke="currentColor" stroke-width="1.6" fill="none"/><circle cx="16.5" cy="15.5" r="2.5" stroke="currentColor" stroke-width="1.6" fill="none"/>',
    link: '<circle cx="8" cy="12" r="4.5" stroke="currentColor" stroke-width="1.6" fill="none"/><circle cx="15" cy="12" r="4.5" stroke="currentColor" stroke-width="1.6" fill="none"/>',
    brain: '<path d="M9 4.5c-2 0-3.5 1.5-3.5 3.3 0 .6.15 1.15.4 1.6C4.7 10 4 11.2 4 12.6c0 1.6 1 3 2.4 3.5-.05.25-.1.5-.1.8 0 2 1.7 3.6 3.7 3.6.7 0 1.35-.2 1.9-.55M9 4.5c.9 0 1.7.3 2.3.8M9 4.5v15.9M15 4.5c2 0 3.5 1.5 3.5 3.3 0 .6-.15 1.15-.4 1.6 1.2.6 1.9 1.8 1.9 3.2 0 1.6-1 3-2.4 3.5.05.25.1.5.1.8 0 2-1.7 3.6-3.7 3.6-.7 0-1.35-.2-1.9-.55" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    pulse: '<path d="M3 12h4l2 6 4-14 2 8h6" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    quote: '<path d="M7 9.5c-1.7 0-3 1.3-3 3v2.5c0 1.1.9 2 2 2h2.5v-4.5H6.2c0-1.4.9-2.2 2.3-2.4L8 9.5H7zm9 0c-1.7 0-3 1.3-3 3v2.5c0 1.1.9 2 2 2h2.5v-4.5h-2.3c0-1.4.9-2.2 2.3-2.4l-.5-1.1H16z" fill="currentColor"/>',
    book: '<path d="M4 5.5c2-1 5-1 8 .5 3-1.5 6-1.5 8-.5v13c-2-1-5-1-8 .5-3-1.5-6-1.5-8-.5v-13z" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linejoin="round"/><path d="M12 6v13" stroke="currentColor" stroke-width="1.6"/>',
    check: '<circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M8.3 11.2l1.8 1.8 3.3-3.6" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    stack: '<rect x="4" y="4" width="11" height="8" rx="1.2" stroke="currentColor" stroke-width="1.5" fill="none"/><rect x="8" y="12" width="11" height="8" rx="1.2" stroke="currentColor" stroke-width="1.5" fill="none"/>',
    pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linejoin="round"/><circle cx="12" cy="9.5" r="2.4" stroke="currentColor" stroke-width="1.6" fill="none"/>'
  };

  function iconSvg(name) {
    var inner = ICONS[name] || ICONS.stack;
    return '<svg class="topic-icon" viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">' + inner + '</svg>';
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function categoryById(data, id) {
    var found = null;
    (data.categories || []).forEach(function (c) { if (c.id === id) found = c; });
    return found;
  }

  function sortedCategories(data) {
    return (data.categories || []).slice().sort(function (a, b) {
      return (a.order || 0) - (b.order || 0);
    });
  }

  function articlesForTopic(data, topicId) {
    var all = data.articles || [];
    if (!topicId || topicId === 'all-research') return all;
    return all.filter(function (a) {
      return (a.categories || []).indexOf(topicId) !== -1;
    });
  }

  function yearSort(a, b) {
    var ya = parseInt(String(a.year || '').replace(/\D/g, ''), 10) || 0;
    var yb = parseInt(String(b.year || '').replace(/\D/g, ''), 10) || 0;
    return ya - yb;
  }

  function load() {
    var isPreview = new URLSearchParams(window.location.search).get('preview') === '1';
    if (isPreview) {
      var draft = localStorage.getItem('dysmusia_preview_research');
      if (draft) {
        try { return Promise.resolve(JSON.parse(draft)); }
        catch (e) { console.error('Could not parse preview research data, falling back to research.json', e); }
      }
    }
    return fetch(dataUrl).then(function (res) { return res.json(); });
  }

  global.DysmusiaResearch = {
    load: load,
    iconSvg: iconSvg,
    escapeHtml: escapeHtml,
    categoryById: categoryById,
    sortedCategories: sortedCategories,
    articlesForTopic: articlesForTopic,
    yearSort: yearSort
  };
})(window);
