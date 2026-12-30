export function initVideoPlaceholders() {
  document.querySelectorAll('[data-video-placeholder]').forEach((box) => {
    const toggleBtn = box.querySelector('[data-video-script-toggle]');
    const drawer = box.querySelector('[data-video-script-drawer]');
    if (toggleBtn && drawer) {
      toggleBtn.addEventListener('click', () => {
        const nextOpen = drawer.hidden;
        drawer.hidden = !nextOpen;
        toggleBtn.setAttribute('aria-expanded', String(nextOpen));
        toggleBtn.textContent = nextOpen ? '收合錄製腳本預覽' : '檢視錄製腳本摘要';
      });
    }
  });
}
