const STORAGE_KEY = 'bmcp-progress';

export const LESSONS = [
  { id: '00', num: '0', title: '成果預覽', sub: '先看到最終成品', time: '5 分鐘', href: 'lessons/00-preview.html', status: 'ready' },
  { id: '01', num: '1', title: '安裝 Blender + Antigravity', sub: '環境準備', time: '15 分鐘', href: 'lessons/01-install.html', status: 'ready' },
  { id: '02', num: '2', title: 'Blender 生存指南', sub: '介面導覽 + 3D 視角模擬器', time: '20 分鐘', href: 'lessons/02-basics.html', status: 'ready' },
  { id: '03', num: '3', title: '連接 MCP', sub: '安裝外掛、驗證、排錯', time: '15 分鐘', href: 'lessons/03-connect-mcp.html', status: 'ready' },
  { id: '04', num: '4', title: '第一個 Prompt', sub: '放方塊、改顏色', time: '10 分鐘', href: 'lessons/04-first-prompt.html', status: 'ready' },
  { id: '05', num: '5', title: 'Prompt 寫作術', sub: '互動練習場', time: '20 分鐘', href: 'lessons/05-prompt-craft.html', status: 'ready' },
  { id: '06', num: '6', title: '實戰小房間', sub: '牆地窗 / 匯入家具 / 材質燈光 / 相機', time: '45 分鐘', href: 'lessons/06-room-build.html', status: 'ready' },
  { id: '07', num: '7', title: '修正 AI 結果', sub: '對話修正 + 手動 G/R/S 微調', time: '20 分鐘', href: 'lessons/07-fix-ai.html', status: 'ready' },
  { id: '08', num: '8', title: '渲染輸出', sub: 'Eevee 出圖、匯出 .blend/.glb', time: '15 分鐘', href: 'lessons/08-render-export.html', status: 'ready' },
  { id: '09', num: '9', title: '選修：generate_3d', sub: '客製家具（會扣點數）', time: '15 分鐘', href: 'lessons/09-generate3d.html', status: 'ready' },
];

export const MAIN_LESSON_IDS = LESSONS.map((l) => l.id);

export function getProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveProgress(map) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors in restricted contexts
  }
  window.dispatchEvent(new CustomEvent('bmcp:progress-change', { detail: { map } }));
}

export function isCompleted(lessonId) {
  const map = getProgress();
  return Boolean(map[lessonId]);
}

export function setCompleted(lessonId, done) {
  const map = getProgress();
  map[lessonId] = Boolean(done);
  saveProgress(map);
}

export function toggleCompleted(lessonId) {
  setCompleted(lessonId, !isCompleted(lessonId));
  return isCompleted(lessonId);
}

export function resetProgress() {
  saveProgress({});
}

export function getProgressStats() {
  const map = getProgress();
  const total = MAIN_LESSON_IDS.length;
  const done = MAIN_LESSON_IDS.filter((id) => Boolean(map[id])).length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return { done, total, pct };
}

export function renderProgressUI() {
  const { done, total, pct } = getProgressStats();

  document.querySelectorAll('[data-progress-fill]').forEach((el) => {
    el.style.width = `${pct}%`;
  });
  document.querySelectorAll('[data-progress-pct]').forEach((el) => {
    el.textContent = `${pct}%`;
  });
  document.querySelectorAll('[data-progress-count]').forEach((el) => {
    el.textContent = `${done} / ${total}`;
  });

  document.querySelectorAll('[data-stage]').forEach((card) => {
    const id = card.getAttribute('data-stage');
    if (!id || id === 'appendix') return;
    const completed = isCompleted(id);
    card.dataset.done = String(completed);
    const disc = card.querySelector('.status-disc');
    if (disc) {
      disc.classList.toggle('is-done', completed);
      disc.classList.toggle('is-pending', !completed);
      disc.textContent = completed ? '✓' : card.dataset.stageNum || '';
    }
    const badge = card.querySelector('[data-stage-status]');
    if (badge) {
      if (completed) {
        badge.textContent = '已完成';
        badge.dataset.state = 'done';
      } else if (card.dataset.availability === 'soon') {
        badge.textContent = '即將推出';
        badge.dataset.state = 'soon';
      } else {
        badge.textContent = '未完成';
        badge.dataset.state = 'pending';
      }
    }
  });

  document.querySelectorAll('[data-lesson-complete-badge]').forEach((el) => {
    const id = el.getAttribute('data-lesson-complete-badge');
    const completed = isCompleted(id);
    el.hidden = !completed;
  });

  document.querySelectorAll('[data-toggle-complete]').forEach((btn) => {
    const id = btn.getAttribute('data-toggle-complete');
    const completed = isCompleted(id);
    btn.setAttribute('aria-pressed', String(completed));
    btn.textContent = completed ? '✓ 已標記完成（點此取消）' : '標記本章完成';
  });
}

export function initProgress() {
  document.querySelectorAll('[data-toggle-complete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-toggle-complete');
      if (id) toggleCompleted(id);
    });
  });

  document.querySelectorAll('[data-stage-toggle]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const id = btn.getAttribute('data-stage-toggle');
      if (id) toggleCompleted(id);
    });
  });

  document.querySelectorAll('[data-reset-progress]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (window.confirm('確定要清除所有章節的學習進度與測驗紀錄嗎？')) {
        resetProgress();
      }
    });
  });

  window.addEventListener('bmcp:progress-change', renderProgressUI);
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) renderProgressUI();
  });

  renderProgressUI();
}
