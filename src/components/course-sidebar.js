import { LESSONS, isCompleted, toggleCompleted, getProgressStats } from './progress.js';

const APPENDICES = [
  { id: 'app-a', label: 'A', title: '排錯指引', href: 'appendix/troubleshooting.html' },
  { id: 'app-b', label: 'B', title: 'Prompt 範本庫', href: 'appendix/prompts.html' },
  { id: 'app-c', label: 'C', title: '快捷鍵表', href: 'appendix/shortcuts.html' },
];

function getBasePrefix() {
  const brandHref = document.querySelector('.site-header .brand')?.getAttribute('href') || './index.html';
  return brandHref.startsWith('../') ? '../' : './';
}

function getCurrentFile() {
  const path = window.location.pathname || '';
  const parts = path.split('/').filter(Boolean);
  const last = parts[parts.length - 1] || 'index.html';
  return last;
}

function isCurrentHref(targetHref) {
  const current = getCurrentFile();
  const targetFile = targetHref.split('/').pop();
  return current === targetFile;
}

function renderMapItems(base, includeMeta) {
  const lessonsHtml = LESSONS.map((l) => {
    const done = isCompleted(l.id);
    const current = isCurrentHref(l.href);
    const href = `${base}${l.href}`;
    const numText = done ? '✓' : l.num;
    return `
      <li class="toc-map-row ${current ? 'is-current' : ''} ${done ? 'is-done' : ''}">
        <button
          type="button"
          class="toc-map-num"
          data-sidebar-toggle="${l.id}"
          aria-label="切換第 ${l.num} 章完成狀態"
          title="${done ? '已完成（點擊取消）' : '點擊標記完成'}"
        >${numText}</button>
        <a href="${href}" class="toc-map-link" ${current ? 'aria-current="page"' : ''}>
          <span class="toc-map-title">${l.num} ${l.title}</span>
          ${includeMeta ? `<span class="toc-map-time">${l.time}</span>` : ''}
        </a>
      </li>
    `;
  }).join('');

  const appendicesHtml = APPENDICES.map((a) => {
    const current = isCurrentHref(a.href);
    const href = `${base}${a.href}`;
    return `
      <li class="toc-map-row is-appendix ${current ? 'is-current' : ''}">
        <span class="toc-map-num is-appendix" aria-hidden="true">${a.label}</span>
        <a href="${href}" class="toc-map-link" ${current ? 'aria-current="page"' : ''}>
          <span class="toc-map-title">附錄 ${a.label}：${a.title}</span>
        </a>
      </li>
    `;
  }).join('');

  return { lessonsHtml, appendicesHtml };
}

export function initCourseSidebar() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const base = getBasePrefix();
  const isHome = base === './';

  // 1. Add sidebar toggle button before brand
  let toggleBtn = header.querySelector('.sidebar-toggle-btn');
  if (!toggleBtn) {
    toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'sidebar-toggle-btn';
    toggleBtn.setAttribute('aria-controls', 'courseDrawer');
    toggleBtn.setAttribute('aria-expanded', 'false');
    toggleBtn.setAttribute('aria-label', '開啟課程地圖側邊欄');
    toggleBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
        <line x1="3" y1="6" x2="21" y2="6"></line>
        <line x1="3" y1="12" x2="21" y2="12"></line>
        <line x1="3" y1="18" x2="21" y2="18"></line>
      </svg>
      <span class="sidebar-toggle-label">課程地圖</span>
    `;
    const brand = header.querySelector('.brand');
    const leftGroup = document.createElement('div');
    leftGroup.className = 'header-left-group';
    if (brand) {
      header.insertBefore(leftGroup, brand);
      leftGroup.appendChild(toggleBtn);
      leftGroup.appendChild(brand);
    } else {
      header.prepend(toggleBtn);
    }
  }

  // 2. Mount slide-over drawer + backdrop
  const backdrop = document.createElement('div');
  backdrop.className = 'course-drawer-backdrop';
  backdrop.hidden = true;

  const drawer = document.createElement('aside');
  drawer.id = 'courseDrawer';
  drawer.className = 'course-drawer';
  drawer.setAttribute('aria-label', '課程地圖側邊欄');
  drawer.hidden = true;

  document.body.appendChild(backdrop);
  document.body.appendChild(drawer);

  // 3. Inject persistent course map into chapter/appendix left TOC sidebar
  const tocAside = document.querySelector('aside.chapter-toc');
  let tocMapWrap = null;
  if (tocAside) {
    tocMapWrap = document.createElement('div');
    tocMapWrap.className = 'toc-course-map';
    tocMapWrap.setAttribute('data-toc-course-map', '');
    tocAside.appendChild(tocMapWrap);
  }

  function bindToggleChecks(scope) {
    scope.querySelectorAll('[data-sidebar-toggle]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const id = btn.getAttribute('data-sidebar-toggle');
        if (id) toggleCompleted(id);
      });
    });
  }

  function renderAll() {
    const { done, total, pct } = getProgressStats();
    const drawerItems = renderMapItems(base, true);
    drawer.innerHTML = `
      <div class="course-drawer-head">
        <div>
          <div class="course-drawer-title">全課程地圖</div>
          <div class="course-drawer-sub">已完成 <strong>${done} / ${total}</strong>（${pct}%）</div>
        </div>
        <button type="button" class="course-drawer-close" data-drawer-close aria-label="關閉課程地圖">✕</button>
      </div>
      <div class="course-drawer-progress">
        <div class="progress-track"><div class="progress-fill" style="width: ${pct}%"></div></div>
      </div>
      <div class="course-drawer-scroll">
        <a href="${base}index.html" class="toc-map-home ${isCurrentHref('index.html') && isHome ? 'is-current' : ''}">← 回到課程首頁</a>
        <div class="toc-map-section-label">主線章節（0–9）</div>
        <ul class="toc-map-list">${drawerItems.lessonsHtml}</ul>
        <div class="toc-map-section-label">附錄資源</div>
        <ul class="toc-map-list">${drawerItems.appendicesHtml}</ul>
      </div>
    `;
    bindToggleChecks(drawer);
    drawer.querySelector('[data-drawer-close]')?.addEventListener('click', closeDrawer);

    if (tocMapWrap) {
      const tocItems = renderMapItems(base, false);
      tocMapWrap.innerHTML = `
        <hr class="lesson-toc-divider" />
        <div class="toc-map-head">
          <span class="chapter-toc-title" style="margin-bottom:0;">全課程地圖</span>
          <span class="toc-map-count">${done} / ${total}</span>
        </div>
        <div class="progress-track toc-map-progress"><div class="progress-fill" style="width: ${pct}%"></div></div>
        <ul class="toc-map-list is-compact">${tocItems.lessonsHtml}</ul>
        <div class="toc-map-section-label">附錄資源</div>
        <ul class="toc-map-list is-compact">${tocItems.appendicesHtml}</ul>
        <a href="${base}index.html" class="toc-map-home is-compact">← 返回首頁總覽</a>
      `;
      bindToggleChecks(tocMapWrap);
    }
  }

  function openDrawer() {
    backdrop.hidden = false;
    drawer.hidden = false;
    requestAnimationFrame(() => {
      backdrop.classList.add('is-open');
      drawer.classList.add('is-open');
      drawer.querySelector('.is-current')?.scrollIntoView({ block: 'nearest' });
    });
    toggleBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('drawer-open');
  }

  function closeDrawer() {
    backdrop.classList.remove('is-open');
    drawer.classList.remove('is-open');
    toggleBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('drawer-open');
    setTimeout(() => {
      if (!drawer.classList.contains('is-open')) {
        backdrop.hidden = true;
        drawer.hidden = true;
      }
    }, 180);
  }

  toggleBtn.addEventListener('click', () => {
    const isOpen = drawer.classList.contains('is-open');
    if (isOpen) closeDrawer();
    else openDrawer();
  });

  if (!isHome) {
    header.querySelectorAll('.header-nav a[href*="index.html#course-map"]').forEach((link) => {
      link.hidden = true;
    });
  }

  backdrop.addEventListener('click', closeDrawer);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
      closeDrawer();
    }
  });

  window.addEventListener('bmcp:progress-change', renderAll);
  window.addEventListener('storage', (e) => {
    if (e.key === 'bmcp-progress') renderAll();
  });

  renderAll();
}
