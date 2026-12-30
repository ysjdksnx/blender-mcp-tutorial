export function initVideoPlaceholders() {
  document.querySelectorAll('[data-video-placeholder]').forEach((box) => {
    const toggleBtns = Array.from(box.querySelectorAll('[data-video-script-toggle]'));
    const drawer = box.querySelector('[data-video-script-drawer]');
    if (!toggleBtns.length || !drawer) return;

    const updateButtons = (isOpen) => {
      toggleBtns.forEach((btn) => {
        btn.setAttribute('aria-expanded', String(isOpen));
        if (!btn.classList.contains('video-play-btn')) {
          btn.textContent = isOpen ? '收合重點摘要' : '影片重點摘要';
        }
      });
    };

    toggleBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextOpen = drawer.hidden;
        drawer.hidden = !nextOpen;
        updateButtons(nextOpen);
      });
    });
  });
}
