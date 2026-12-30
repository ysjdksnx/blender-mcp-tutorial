export function initCompareSliders() {
  document.querySelectorAll('[data-compare]').forEach((box) => {
    const range = box.querySelector('.compare-range');
    const after = box.querySelector('.compare-after');
    const divider = box.querySelector('.compare-divider');
    if (!range || !after || !divider) return;

    function update(val) {
      const clamped = Math.min(100, Math.max(0, Number(val)));
      after.style.clipPath = `inset(0 0 0 ${clamped}%)`;
      divider.style.left = `${clamped}%`;
    }

    range.addEventListener('input', (e) => update(e.target.value));
    update(range.value || 50);
  });
}
