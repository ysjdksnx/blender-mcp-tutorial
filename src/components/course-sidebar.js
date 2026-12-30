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
  return parts[parts.length - 1] || 'index.html';
}

function isCurrentHref(targetHref) {
  return getCurrentFile() === targetHref.split('/').pop();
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

  // 1. Place "課程地圖" toggle button on the FAR RIGHT of the header
  let toggleBtn = header.querySelector('.sidebar-toggle-btn');
  if (!toggleBtn) {
    toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'sidebar-toggle-btn';
    toggleBtn.setAttribute('aria-controls', 'courseDrawer');
    toggleBtn.setAttribute('aria-expanded', 'false');
    toggleBtn.setAttribute('aria-label', '開啟右側課程地圖');
    toggleBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
        <line x1="3" y1="6" x2="21" y2="6"></line>
        <line x1="3" y1="12" x2="21" y2="12"></line>
        <line x1="3" y1="18" x2="21" y2="18"></line>
      </svg>
      <span class="sidebar-toggle-label">課程地圖</span>
    `;

    let rightGroup = header.querySelector('.header-right-group');
    if (!rightGroup) {
      rightGroup = document.createElement('div');
      rightGroup.className = 'header-right-group';
      const nav = header.querySelector('.header-nav');
      if (nav) {
        header.insertBefore(rightGroup, nav);
        rightGroup.appendChild(nav);
      } else {
        header.appendChild(rightGroup);
      }
    }
    rightGroup.appendChild(toggleBtn);
  }

  // 2. Mount right-side slide-over drawer + backdrop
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

  // 3. Create dedicated right-hand persistent rail on chapter/appendix pages (3-column layout)
  const chapterLayout = document.querySelector('.chapter-layout');
  let railAside = null;
  if (chapterLayout) {
    railAside = document.createElement('aside');
    railAside.className = 'course-map-rail';
    railAside.setAttribute('aria-label', '全課程地圖');
    railAside.setAttribute('data-course-map-rail', '');
    chapterLayout.appendChild(railAside);
    chapterLayout.classList.add('has-course-rail');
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

    if (railAside) {
      const railItems = renderMapItems(base, false);
      railAside.innerHTML = `
        <div class="toc-map-head">
          <span class="chapter-toc-title" style="margin-bottom:0;">全課程地圖</span>
          <span class="toc-map-count">${done} / ${total}</span>
        </div>
        <div class="progress-track toc-map-progress"><div class="progress-fill" style="width: ${pct}%"></div></div>
        <div class="toc-map-section-label is-first">主線章節（0–9）</div>
        <ul class="toc-map-list is-compact">${railItems.lessonsHtml}</ul>
        <div class="toc-map-section-label">附錄資源</div>
        <ul class="toc-map-list is-compact">${railItems.appendicesHtml}</ul>
        <a href="${base}index.html" class="toc-map-home is-compact">← 返回首頁總覽</a>
      `;
      bindToggleChecks(railAside);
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
