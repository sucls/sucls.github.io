/**
 * ============================================================
 *  主应用逻辑 —— 渲染各模块、动画、交互
 * ============================================================
 */
(function App() {
  const cfg = window.CONFIG;
  const state = {
    projects: [],
    ideas: [],
    knowledge: [],
    tools: [],
    bookmarks: [],
    searchIndex: []
  };

  // ---------- 工具函数 ----------
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  const escapeHtml = (str) => {
    if (!str) return '';
    return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  };

  // ---------- 加载数据 ----------
  async function loadData() {
    // ideas / knowledge / tools 为静态 JSON
    try {
      const [ideas, knowledge, tools, bookmarks] = await Promise.all([
        fetch('data/ideas.json').then(r => r.json()),
        fetch('data/knowledge.json').then(r => r.json()),
        fetch('data/tools.json').then(r => r.json()),
        fetch('data/bookmarks.json').then(r => r.json())
      ]);
      state.ideas = ideas.items || [];
      state.knowledge = knowledge.categories || [];
      state.tools = tools.tools || [];
      state.bookmarks = bookmarks.categories || [];
    } catch (e) {
      console.warn('静态数据加载失败，使用空数据', e);
    }

    // projects：优先从 GitHub Actions 生成的 projects.json 读取
    try {
      const res = await fetch(cfg.GITHUB.projectsData + '?t=' + Date.now());
      if (!res.ok) throw new Error('no projects.json');
      const data = await res.json();
      if (data.projects && data.projects.length) {
        state.projects = data.projects.filter(p => !cfg.GITHUB.exclude.includes(p.name));
      }
    } catch (e) {
      console.warn('projects.json 未找到，示例数据已在文件中', e);
    }
  }

  // ---------- 渲染：导航 ----------
  function renderNav() {
    $('#nav-links').innerHTML = cfg.NAV.map(item =>
      `<a href="${item.href}" data-nav class="nav-item" title="${escapeHtml(item.label)}">
        <span class="nav-icon">${escapeHtml(item.icon || '✦')}</span>
        <span class="nav-label">${escapeHtml(item.label)}</span>
        <span class="nav-num">${escapeHtml(item.num || '')}</span>
      </a>`
    ).join('');
    $('#hero-greeting').textContent = cfg.HERO.greeting;
    $('#hero-name').textContent = cfg.HERO.name;
    $('#hero-intro').textContent = cfg.HERO.intro;
    $('#footer-text').textContent = cfg.SITE.footer;
    $('#footer-copy').textContent = cfg.SITE.copyright;

    $('#hero-cta').innerHTML = `
      <a class="btn btn-primary" href="${cfg.HERO.ctaPrimary.href}">${escapeHtml(cfg.HERO.ctaPrimary.text)} <span>→</span></a>
      <a class="btn btn-secondary" href="${cfg.HERO.ctaSecondary.href}">${escapeHtml(cfg.HERO.ctaSecondary.text)}</a>
    `;

    const socialIcons = {
      github: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.1.68-.22.68-.49v-1.9c-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.34 1.12 2.91.85.09-.66.35-1.12.64-1.38-2.22-.26-4.55-1.14-4.55-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.4 9.4 0 0 1 12 6.99c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9v2.82c0 .27.18.59.69.49A10.26 10.26 0 0 0 22 12.25C22 6.58 17.52 2 12 2Z"/></svg>',
      blog: '✦', gitee: '◈', email: '✉'
    };
    $('#hero-social').innerHTML = cfg.SOCIAL.map(s =>
      `<a href="${s.url}" target="_blank" rel="noopener" title="${escapeHtml(s.label)}">${socialIcons[s.icon] || s.label}</a>`
    ).join('');

    $('#hero-stats').innerHTML = cfg.HERO.stats.map(s =>
      `<div class="stat-item"><span class="stat-value">${escapeHtml(s.value)}<span style="font-size:0.6em">${escapeHtml(s.suffix)}</span></span><span class="stat-label">${escapeHtml(s.label)}</span></div>`
    ).join('');

    $('#about-links').innerHTML = cfg.SOCIAL.map(s =>
      `<a class="about-link" href="${s.url}" target="_blank" rel="noopener">${escapeHtml(s.label)} →</a>`
    ).join('');
  }

  // ---------- 渲染：项目 ----------
  function renderProjects() {
    const grid = $('#project-grid');
    if (!state.projects.length) {
      grid.innerHTML = '<p style="color:var(--text-muted)">项目数据加载中，请稍候或刷新页面。</p>';
      return;
    }
    const langs = [...new Set(state.projects.map(p => p.language).filter(Boolean))];
    $('#project-filters').innerHTML =
      `<button class="filter-chip active" data-filter="all">全部 ${state.projects.length}</button>` +
      langs.map(l => `<button class="filter-chip" data-filter="${escapeHtml(l)}">${escapeHtml(l)}</button>`).join('');

    grid.innerHTML = state.projects.map((p, i) => `
      <article class="project-card reveal" data-lang="${escapeHtml(p.language || '')}" data-index="${i}" style="transition-delay:${(i % 6) * 0.05}s">
        <div class="project-cover ${p.screenshot ? 'has-image' : ''}">
          ${p.screenshot
            ? `<img src="${escapeHtml(p.screenshot)}" alt="${escapeHtml(p.name)} 预览图" loading="lazy" onerror="this.style.display='none';this.nextElementSibling&&this.nextElementSibling.style.display='flex'"><div class="project-cover-fallback" style="display:none"><span>${escapeHtml((p.language || '◇').slice(0, 2).toUpperCase())}</span><small>${escapeHtml(p.category || 'PROJECT')}</small></div>`
            : `<div class="project-cover-fallback"><span>${escapeHtml((p.language || '◇').slice(0, 2).toUpperCase())}</span><small>${escapeHtml(p.category || 'PROJECT')}</small></div>`}
          ${p.category ? `<span class="project-category">${escapeHtml(p.category)}</span>` : ''}
        </div>
        <div class="project-card-body">
          <div class="project-card-head">
            <div class="project-stars">
              <svg viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
              ${p.stars || 0}
            </div>
          </div>
          <h3 class="project-name">${escapeHtml(p.name)}</h3>
          <p class="project-tagline">${escapeHtml(p.tagline || p.description || '暂无描述')}</p>
          <div class="project-stack">
            ${(p.stack || []).slice(0, 4).map(s => `<span>${escapeHtml(s)}</span>`).join('') ||
              (p.language ? `<span>${escapeHtml(p.language)}</span>` : '')}
          </div>
          <div class="project-meta">
            ${p.language ? `<span class="project-lang"><span class="lang-dot" style="background:${p.languageColor || '#888'}"></span>${escapeHtml(p.language)}</span>` : ''}
            ${(p.topics || []).slice(0, 2).map(t => `<span class="project-topic">${escapeHtml(t)}</span>`).join('')}
          </div>
          <div class="project-actions">
            <button class="project-detail-btn" data-project-detail>查看详情 →</button>
            <a class="project-link" href="${p.url}" target="_blank" rel="noopener" data-project-link>GitHub ↗</a>
          </div>
        </div>
      </article>
    `).join('');

    // 筛选
    $$('.filter-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        $$('.filter-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        const filter = chip.dataset.filter;
        $$('.project-card').forEach(card => {
          card.style.display = (filter === 'all' || card.dataset.lang === filter) ? '' : 'none';
        });
      });
    });

    // 点击卡片查看详情（排除链接）
    $$('.project-card').forEach(card => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-project-link]')) return;
        openProjectDetail(state.projects[card.dataset.index]);
      });
    });
  }

  function openProjectDetail(project) {
    if (!project) return;
    const md = (text) => typeof marked !== 'undefined' ? marked.parse(text || '') : `<pre>${escapeHtml(text || '')}</pre>`;

    $('#project-detail-head').innerHTML = `
      <div class="detail-hero">
        <div class="detail-icon">${escapeHtml((project.language || '◇').slice(0, 2).toUpperCase())}</div>
        <div class="detail-heading">
          <div class="detail-eyebrow">${escapeHtml(project.category || 'PROJECT')} · ${escapeHtml(project.language || '—')}</div>
          <h2>${escapeHtml(project.name)}</h2>
          <p>${escapeHtml(project.tagline || project.description || '')}</p>
          <div class="detail-actions">
            <a class="btn btn-primary" href="${project.url}" target="_blank" rel="noopener">GitHub 仓库 ↗</a>
            ${(project.links || []).map(l => `<a class="btn btn-secondary" href="${l.url}" target="_blank" rel="noopener">${escapeHtml(l.label)} ↗</a>`).join('')}
          </div>
        </div>
      </div>
    `;

    const gallery = project.gallery || (project.screenshot ? [project.screenshot] : []);
    const highlightHtml = (project.highlights || []).length
      ? `<section class="detail-section"><h3>✦ 核心亮点</h3><ul class="detail-highlights">${project.highlights.map(h => `<li>${escapeHtml(h)}</li>`).join('')}</ul></section>`
      : '';
    const stackHtml = (project.stack || []).length
      ? `<section class="detail-section"><h3>◈ 技术栈</h3><div class="detail-stack">${project.stack.map(s => `<span>${escapeHtml(s)}</span>`).join('')}</div></section>`
      : '';
    const quickHtml = project.quickStart
      ? `<section class="detail-section"><h3>⚡ 快速开始</h3><div class="markdown-body">${md(project.quickStart)}</div></section>`
      : '';
    const galleryHtml = gallery.length
      ? `<section class="detail-section"><h3>▣ 项目截图</h3><div class="detail-gallery">${gallery.map((src, i) => `<figure><img src="${escapeHtml(src)}" alt="${escapeHtml(project.name)} 截图 ${i + 1}" loading="lazy" onerror="this.parentElement.style.display='none'"><figcaption>${escapeHtml((project.screenshots && project.screenshots[i] && project.screenshots[i].caption) || '界面预览')}</figcaption></figure>`).join('')}</div></section>`
      : '';
    const readme = project.readme || '# 暂无 README\n\n该仓库尚未提供 README 内容。';

    $('#project-detail-body').innerHTML = `
      ${galleryHtml}
      ${highlightHtml}
      ${stackHtml}
      ${quickHtml}
      <section class="detail-section"><h3>◈ README</h3><div class="markdown-body">${md(readme)}</div></section>
    `;
    $('#project-modal').classList.add('open');
  }

  // ---------- 渲染：灵感 ----------
  function renderIdeas() {
    const statusMap = { done: '已实现', doing: '进行中', idea: '构思中' };
    const statusClass = { done: 'status-done', doing: 'status-doing', idea: 'status-idea' };
    $('#ideas-grid').innerHTML = state.ideas.map((idea, i) => `
      <div class="idea-card reveal" data-index="${i}" style="transition-delay:${(i % 6) * 0.05}s">
        <div class="idea-inner">
          <div class="idea-face idea-front">
            <span class="idea-status ${statusClass[idea.status] || 'status-idea'}">${statusMap[idea.status] || '灵感'}</span>
            <div class="idea-icon">${escapeHtml(idea.icon || '✦')}</div>
            <div class="idea-title">${escapeHtml(idea.title)}</div>
            <div class="idea-summary">${escapeHtml(idea.summary)}</div>
            <div class="idea-tag"># ${escapeHtml(idea.tag || 'idea')}</div>
          </div>
          <div class="idea-face idea-back">
            <div class="idea-icon">${escapeHtml(idea.icon || '✦')}</div>
            <div class="idea-title">${escapeHtml(idea.title)}</div>
            <div class="idea-detail-text">${escapeHtml(idea.detail || idea.summary)}</div>
            <div class="idea-flip-hint">↻ 点击翻回</div>
          </div>
        </div>
      </div>
    `).join('');

    $$('.idea-card').forEach(card => {
      card.addEventListener('click', () => card.classList.toggle('flipped'));
    });
  }

  // ---------- 渲染：知识导航 ----------
  function renderKnowledge() {
    $('#knowledge-grid').innerHTML = state.knowledge.map((cat, i) => `
      <div class="knowledge-card reveal" style="transition-delay:${(i % 6) * 0.05}s">
        <div class="knowledge-head">
          <div class="knowledge-icon ${escapeHtml(cat.color || 'cyan')}">${escapeHtml(cat.icon || '◈')}</div>
          <div class="knowledge-name">${escapeHtml(cat.name)}</div>
        </div>
        ${(cat.links || []).map(link => `
          <a class="knowledge-link" href="${link.url}" target="_blank" rel="noopener">
            <div>
              <div class="knowledge-link-title">${escapeHtml(link.title)}</div>
              <div class="knowledge-link-desc">${escapeHtml(link.desc || '')}</div>
            </div>
            <span class="knowledge-link-arrow">↗</span>
          </a>
        `).join('')}
      </div>
    `).join('');
  }

  // ---------- 渲染：书签导航 ----------
  const bookmarkState = { category: 'all', showAll: false, query: '' };

  function renderBookmarks() {
    const filters = $('#bookmark-filters');
    if (!state.bookmarks.length) {
      $('#bookmark-grid').innerHTML = '<p style="color:var(--text-muted)">书签数据加载中，请稍候或刷新页面。</p>';
      return;
    }
    const total = state.bookmarks.reduce((n, c) => n + c.count, 0);
    const featured = state.bookmarks.reduce((n, c) => n + c.links.filter(l => l.featured).length, 0);
    $('#bookmark-stats').innerHTML = `
      <span>◈ 共 <strong>${total}</strong> 条公开书签</span>
      <span>✦ 精选 <strong>${featured}</strong> 条</span>
      <span>⚑ ${state.bookmarks.length} 个主题分类</span>
      <span class="bookmark-source">源自本机 Chrome，已过滤私有地址</span>
    `;
    filters.innerHTML =
      `<button class="filter-chip active" data-bookmark-cat="all">全部 ${total}</button>` +
      state.bookmarks.map(c =>
        `<button class="filter-chip" data-bookmark-cat="${escapeHtml(c.name)}">${escapeHtml(c.icon)} ${escapeHtml(c.name)} ${c.count}</button>`
      ).join('');

    $$('[data-bookmark-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        $$('[data-bookmark-cat]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        bookmarkState.category = btn.dataset.bookmarkCat;
        bookmarkState.showAll = false;
        bookmarkState.query = '';
        $('#bookmark-search').value = '';
        renderBookmarkGrid();
      });
    });
    $('#bookmark-search').addEventListener('input', e => {
      bookmarkState.query = e.target.value.trim().toLowerCase();
      renderBookmarkGrid();
    });
    renderBookmarkGrid();
  }

  function renderBookmarkGrid() {
    const grid = $('#bookmark-grid');
    const cats = bookmarkState.category === 'all'
      ? state.bookmarks
      : state.bookmarks.filter(c => c.name === bookmarkState.category);
    let shown = 0;
    const blocks = cats.map(cat => {
      let links = cat.links.filter(l => bookmarkState.showAll || l.featured);
      if (bookmarkState.query) {
        links = links.filter(l =>
          (l.title + l.domain + l.source).toLowerCase().includes(bookmarkState.query)
        );
      }
      if (!links.length) return '';
      shown += links.length;
      return `
        <div class="bookmark-group">
          <div class="bookmark-group-head">
            <h3><span class="bookmark-group-icon ${escapeHtml(cat.color || 'cyan')}">${escapeHtml(cat.icon)}</span>${escapeHtml(cat.name)}</h3>
            <span class="bookmark-group-count">${links.length} / ${cat.count}</span>
          </div>
          <div class="bookmark-links">
            ${links.map(l => `
              <a class="bookmark-link" href="${escapeHtml(l.url)}" target="_blank" rel="noopener" title="${escapeHtml(l.title)}">
                <span class="bookmark-favicon">${escapeHtml((l.domain || '?').charAt(0).toUpperCase())}</span>
                <span class="bookmark-info">
                  <strong>${escapeHtml(l.title)}</strong>
                  <small>${escapeHtml(l.domain)} · ${escapeHtml(l.source || '')}</small>
                </span>
                ${l.featured ? '<span class="bookmark-star">✦</span>' : ''}
                <span class="bookmark-arrow">↗</span>
              </a>
            `).join('')}
          </div>
          ${!bookmarkState.showAll && !bookmarkState.query && cat.links.length > links.length
            ? `<button class="bookmark-more" data-bookmark-more="${escapeHtml(cat.name)}">展开该分类全部 ${cat.count} 条 ↓</button>` : ''}
        </div>
      `;
    }).join('');

    grid.innerHTML = blocks || '<p style="color:var(--text-muted)">没有匹配的书签。</p>';
    $$('[data-bookmark-more]').forEach(btn => {
      btn.addEventListener('click', () => {
        bookmarkState.showAll = true;
        renderBookmarkGrid();
      });
    });
    if (!bookmarkState.query && !bookmarkState.showAll) {
      grid.insertAdjacentHTML('beforeend',
        '<button class="bookmark-more bookmark-more-global" id="bookmark-show-all">展开所有分类的全部书签 ↓</button>');
      $('#bookmark-show-all').addEventListener('click', () => {
        bookmarkState.showAll = true;
        renderBookmarkGrid();
      });
    }
    if (window.refreshReveal) window.refreshReveal();
  }

  // ---------- 渲染：工具 ----------
  function renderTools() {
    $('#tools-grid').innerHTML = state.tools.map((tool, i) => `
      <div class="tool-card reveal" data-tool="${escapeHtml(tool.id)}" style="transition-delay:${(i % 6) * 0.05}s">
        <span class="tool-category">${escapeHtml(tool.category || '')}</span>
        <div class="tool-icon">${escapeHtml(tool.icon)}</div>
        <div class="tool-title">${escapeHtml(tool.title)}</div>
        <div class="tool-desc">${escapeHtml(tool.desc)}</div>
      </div>
    `).join('');

    $$('.tool-card').forEach(card => {
      card.addEventListener('click', () => {
        const tool = state.tools.find(t => t.id === card.dataset.tool);
        if (tool && window.Tools) window.Tools.open(tool);
      });
    });
  }

  // ---------- 搜索 ----------
  function buildSearchIndex() {
    state.searchIndex = [];
    state.projects.forEach(p => state.searchIndex.push({
      type: '项目', title: p.name, desc: p.description, icon: '◈', href: p.url, external: true
    }));
    state.ideas.forEach(i => state.searchIndex.push({
      type: '灵感', title: i.title, desc: i.summary, icon: '✦', href: '#ideas'
    }));
    state.knowledge.forEach(c => c.links.forEach(l => state.searchIndex.push({
      type: '知识', title: l.title, desc: l.desc, icon: '◉', href: l.url, external: true
    })));
    state.tools.forEach(t => state.searchIndex.push({
      type: '工具', title: t.title, desc: t.desc, icon: '⚙', href: '#tools'
    }));
    state.bookmarks.forEach(c => c.links.filter(l => l.featured).forEach(l => state.searchIndex.push({
      type: '书签', title: l.title, desc: `${c.name} · ${l.domain}`, icon: '⚑', href: l.url, external: true
    })));
  }

  function renderSearchResults(query) {
    const container = $('#search-results');
    if (!query.trim()) {
      container.innerHTML = '<div class="search-empty">输入关键词开始搜索...</div>';
      return;
    }
    let results;
    if (typeof Fuse !== 'undefined') {
      const fuse = new Fuse(state.searchIndex, { keys: ['title', 'desc', 'type'], threshold: 0.4 });
      results = fuse.search(query).slice(0, 12).map(r => r.item);
    } else {
      const q = query.toLowerCase();
      results = state.searchIndex.filter(x => (x.title + x.desc).toLowerCase().includes(q)).slice(0, 12);
    }
    if (!results.length) {
      container.innerHTML = '<div class="search-empty">没有找到匹配的内容 ✦</div>';
      return;
    }
    container.innerHTML = results.map((r, i) => `
      <a class="search-result ${i === 0 ? 'selected' : ''}" href="${r.href}" ${r.external ? 'target="_blank" rel="noopener"' : ''} data-search-result>
        <div class="search-result-icon">${r.icon}</div>
        <div>
          <div class="search-result-title">${escapeHtml(r.title)}</div>
          <div class="search-result-type">${escapeHtml(r.type)} · ${escapeHtml(r.desc || '')}</div>
        </div>
      </a>
    `).join('');

    $$('.search-result').forEach(el => {
      el.addEventListener('mouseenter', () => {
        $$('.search-result').forEach(x => x.classList.remove('selected'));
        el.classList.add('selected');
      });
    });
  }

  // ---------- 交互绑定 ----------
  function bindEvents() {
    // 移动端菜单
    $('#menu-toggle').addEventListener('click', () => $('#nav-links').classList.toggle('open'));
    $$('[data-nav]').forEach(a => a.addEventListener('click', () => $('#nav-links').classList.remove('open')));

    // 滚动：导航样式 + 进度条 + 高亮当前 section
    const navbar = $('#navbar');
    const progress = $('#scroll-progress');
    window.addEventListener('scroll', () => {
      const scrolled = window.scrollY > 50;
      navbar.classList.toggle('scrolled', scrolled);
      const total = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (total > 0 ? (window.scrollY / total) * 100 : 0) + '%';
      updateActiveNav();
    });

    // 主题切换（兼容旧版 localStorage 键，切换时同步粒子背景）
    const themeToggle = $('#theme-toggle');
    const themeParam = new URLSearchParams(window.location.search).get('theme');
    const themeOverride = themeParam === 'light' || themeParam === 'dark' ? themeParam : null;
    const savedTheme = themeOverride || localStorage.getItem('liora-theme') || localStorage.getItem('cycads-theme');
    const applyTheme = (isLight) => {
      // 切换瞬间禁用过渡，强制浏览器立即用新主题变量重绘，避免背景卡在旧主题深色态
      document.body.classList.add('theme-switching');
      document.body.classList.toggle('light-mode', isLight);
      localStorage.setItem('liora-theme', isLight ? 'light' : 'dark');
      if (window.updateThemeColors) window.updateThemeColors(isLight);
      // 双 rAF 后恢复过渡：确保样式已按新主题计算完成
      requestAnimationFrame(() => requestAnimationFrame(() => {
        document.body.classList.remove('theme-switching');
      }));
      // 兜底：某些环境 rAF 不推进时，用定时器确保过渡最终恢复
      setTimeout(() => document.body.classList.remove('theme-switching'), 120);
    };
    applyTheme(savedTheme === 'light');
    themeToggle.addEventListener('click', () => {
      applyTheme(!document.body.classList.contains('light-mode'));
    });

    // 鼠标光晕
    if (cfg.ANIMATION.cursorGlow) {
      const glow = $('#cursor-glow');
      document.addEventListener('mousemove', e => {
        glow.style.left = e.clientX + 'px';
        glow.style.top = e.clientY + 'px';
      });
    }

    // 搜索弹窗
    const searchModal = $('#search-modal');
    const searchInput = $('#search-input');
    const openSearch = () => {
      searchModal.classList.add('open');
      searchInput.value = '';
      renderSearchResults('');
      setTimeout(() => searchInput.focus(), 50);
    };
    const closeSearch = () => searchModal.classList.remove('open');
    $('#search-trigger').addEventListener('click', openSearch);
    searchInput.addEventListener('input', e => renderSearchResults(e.target.value));
    searchModal.addEventListener('click', e => { if (e.target === searchModal) closeSearch(); });

    document.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
      if (e.key === '/' && !['INPUT','TEXTAREA'].includes(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
      if (e.key === 'Escape') { closeSearch(); $('#project-modal').classList.remove('open'); $('#tool-modal').classList.remove('open'); }
      if (e.key === 'ArrowDown' && searchModal.classList.contains('open')) moveSearchSelection(1);
      if (e.key === 'ArrowUp' && searchModal.classList.contains('open')) moveSearchSelection(-1);
      if (e.key === 'Enter' && searchModal.classList.contains('open')) {
        const sel = $('.search-result.selected');
        if (sel) { e.preventDefault(); window.open(sel.href, sel.target === '_blank' ? '_blank' : '_self'); }
      }
      if (cfg.ANIMATION.konami) checkKonami(e.key);
    });

    // 弹窗关闭
    $('#project-modal-close').addEventListener('click', () => $('#project-modal').classList.remove('open'));
    $('#project-modal').addEventListener('click', e => { if (e.target.id === 'project-modal') $('#project-modal').classList.remove('open'); });
    $('#tool-modal-close').addEventListener('click', () => $('#tool-modal').classList.remove('open'));
    $('#tool-modal').addEventListener('click', e => { if (e.target.id === 'tool-modal') $('#tool-modal').classList.remove('open'); });
  }

  function moveSearchSelection(dir) {
    const items = $$('.search-result');
    if (!items.length) return;
    let idx = items.findIndex(x => x.classList.contains('selected'));
    items[idx]?.classList.remove('selected');
    idx = (idx + dir + items.length) % items.length;
    items[idx].classList.add('selected');
    items[idx].scrollIntoView({ block: 'nearest' });
  }

  function updateActiveNav() {
    const sections = $$('section.section');
    let current = '';
    sections.forEach(sec => {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= window.innerHeight / 2 && rect.bottom > window.innerHeight / 2) current = sec.id;
    });
    $$('.nav-links a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + current));
  }

  // ---------- 打字机 ----------
  function initTypewriter() {
    if (!cfg.ANIMATION.typewriter || typeof Typed === 'undefined') {
      $('#typing-text').textContent = cfg.HERO.typing[0];
      return;
    }
    new Typed('#typing-text', {
      strings: cfg.HERO.typing,
      typeSpeed: 50,
      backSpeed: 30,
      backDelay: 2000,
      loop: true,
      showCursor: true,
      cursorChar: '|'
    });
  }

  // ---------- 滚动动画 ----------
  function initAnimations() {
    // Intersection Observer 通用 reveal
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
    $$('.reveal').forEach(el => observer.observe(el));
    window.refreshReveal = () => $$('.reveal:not(.visible)').forEach(el => observer.observe(el));

    // GSAP ScrollTrigger 视差
    if (cfg.ANIMATION.gsapScroll && typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
      gsap.utils.toArray('.section-header').forEach(header => {
        gsap.from(header, {
          scrollTrigger: { trigger: header, start: 'top 85%' },
          opacity: 0, y: 40, duration: 0.8, ease: 'power3.out'
        });
      });
    }

    // AOS（作为补充）
    if (typeof AOS !== 'undefined') AOS.init({ duration: 700, once: true, offset: 50 });
  }

  // ---------- Konami 彩蛋 ----------
  let konamiCode = ['arrowup','arrowup','arrowdown','arrowdown','arrowleft','arrowright','arrowleft','arrowright','b','a'];
  let konamiIndex = 0;
  function checkKonami(key) {
    const k = key.toLowerCase();
    if (k === konamiCode[konamiIndex]) {
      konamiIndex++;
      if (konamiIndex === konamiCode.length) { triggerKonami(); konamiIndex = 0; }
    } else {
      konamiIndex = k === konamiCode[0] ? 1 : 0;
    }
  }
  function triggerKonami() {
    const overlay = $('#konami-overlay');
    overlay.classList.add('active');
    overlay.innerHTML = '<div class="konami-text">✦ 宇宙已解锁 ✦</div>';
    // 粒子爆发
    const colors = [cfg.THEME.accent, cfg.THEME.accent2, cfg.THEME.accent3];
    for (let i = 0; i < 60; i++) {
      const p = document.createElement('div');
      const size = 4 + Math.random() * 8;
      p.style.cssText = `position:absolute;left:50%;top:50%;width:${size}px;height:${size}px;border-radius:50%;background:${colors[i % 3]};box-shadow:0 0 10px ${colors[i % 3]};`;
      overlay.appendChild(p);
      const angle = Math.random() * Math.PI * 2;
      const dist = 150 + Math.random() * 400;
      const dur = 0.8 + Math.random() * 0.8;
      if (typeof gsap !== 'undefined') {
        gsap.fromTo(p, { x: 0, y: 0, opacity: 1 }, {
          x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, opacity: 0,
          duration: dur, ease: 'power2.out', delay: Math.random() * 0.2
        });
      }
    }
    setTimeout(() => { overlay.classList.remove('active'); overlay.innerHTML = ''; }, 2500);
  }

  // ---------- 主题颜色同步给背景 ----------
  window.updateThemeColors = function(isLight) {
    // Three.js 背景在明亮模式下降低粒子透明度
    // 通过 CSS 遮罩实现，简单可靠
    document.getElementById('bg-canvas').style.opacity = isLight ? '0.35' : '1';
  };

  // ---------- 启动 ----------
  async function init() {
    await loadData();
    renderNav();
    renderProjects();
    renderIdeas();
    renderKnowledge();
    renderBookmarks();
    renderTools();
    buildSearchIndex();
    bindEvents();
    initTypewriter();
    // 等 DOM 稳定后再初始化滚动动画
    setTimeout(initAnimations, 100);
    // 隐藏加载动画
    setTimeout(() => $('#loader').classList.add('hidden'), 600);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
