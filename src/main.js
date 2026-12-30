import './styles/base.css';
import './styles/lessons.css';
import { initSiteShell } from './components/shell.js';
import { initViewportSim } from './sim/viewport-sim.js';
import { initPromptBuilder } from './components/prompt-builder.js';
import { initGlbViewer } from './components/glb-viewer.js';

function initCopyButtons() {
  document.querySelectorAll('[data-copy-target]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-copy-target');
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      const text = target.textContent?.trim() || '';
      const orig = btn.textContent;
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = '✓ 已複製';
      } catch {
        btn.textContent = '請手動複製';
      }
      setTimeout(() => {
        btn.textContent = orig;
      }, 1600);
    });
  });
}

function initFixPickers() {
  document.querySelectorAll('[data-fix-picker]').forEach((root) => {
    const buttons = Array.from(root.querySelectorAll('[data-fix-case]'));
    const panels = Array.from(root.querySelectorAll('[data-fix-result]'));
    if (!buttons.length || !panels.length) return;

    function selectCase(id) {
      buttons.forEach((btn) => {
        const active = btn.getAttribute('data-fix-case') === id;
        btn.classList.toggle('is-selected', active);
        btn.setAttribute('aria-pressed', String(active));
      });
      panels.forEach((panel) => {
        panel.hidden = panel.getAttribute('data-fix-result') !== id;
      });
    }

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-fix-case');
        if (id) selectCase(id);
      });
    });

    const firstId = buttons[0].getAttribute('data-fix-case');
    if (firstId) selectCase(firstId);
  });
}

function initScrollReveals() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion || !('IntersectionObserver' in window)) return;

  const audienceCards = document.querySelectorAll('.audience-card');
  const stageCards = document.querySelectorAll('.stage-card');
  const introRule = document.getElementById('introRule');
  const centralCard = document.getElementById('centralCard');
  const centralHalo = document.getElementById('centralHalo');

  if (!audienceCards.length && !stageCards.length) return;

  audienceCards.forEach((el) => el.classList.add('js-reveal'));
  stageCards.forEach((el) => el.classList.add('js-reveal'));
  if (introRule) introRule.classList.add('js-draw');
  if (centralCard) centralCard.classList.add('js-reveal-central');
  if (centralHalo) centralHalo.classList.add('js-halo');

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const target = entry.target;

        if (target.classList.contains('audience-grid')) {
          audienceCards.forEach((card, i) => {
            setTimeout(() => card.classList.add('is-visible'), i * 80);
          });
          io.unobserve(target);
        } else if (target === introRule) {
          introRule.classList.add('is-visible');
          io.unobserve(target);
        } else if (target.classList.contains('coursemap-grid')) {
          if (centralCard) centralCard.classList.add('is-visible');
          setTimeout(() => {
            if (centralHalo) centralHalo.classList.add('is-visible');
          }, 300);
          stageCards.forEach((card, i) => {
            setTimeout(() => card.classList.add('is-visible'), 200 + i * 50);
          });
          io.unobserve(target);
        }
      });
    },
    { threshold: 0.08 }
  );

  const audGrid = document.querySelector('.audience-grid');
  if (audGrid) io.observe(audGrid);
  if (introRule) io.observe(introRule);
  const mapGrid = document.querySelector('.coursemap-grid');
  if (mapGrid) io.observe(mapGrid);
}

initSiteShell();
initCopyButtons();
initFixPickers();
initScrollReveals();

const simRoot = document.querySelector('[data-viewport-sim]');
if (simRoot) {
  initViewportSim(simRoot);
}

document.querySelectorAll('[data-prompt-builder]').forEach((el) => {
  initPromptBuilder(el);
});

document.querySelectorAll('[data-glb-viewer]').forEach((el) => {
  initGlbViewer(el);
});
