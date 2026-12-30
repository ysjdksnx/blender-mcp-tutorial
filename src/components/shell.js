import { initProgress } from './progress.js';
import { initOSTabs } from './os-tabs.js';
import { initQuizzes } from './quiz.js';
import { initCarousels } from './carousel.js';
import { initCompareSliders } from './compare-slider.js';
import { initVideoPlaceholders } from './video-placeholder.js';
import { initCourseSidebar } from './course-sidebar.js';

function initTocHighlight() {
  const tocLinks = Array.from(document.querySelectorAll('.chapter-toc-item[href^="#"]'));
  if (!tocLinks.length || !('IntersectionObserver' in window)) return;

  const map = new Map();
  tocLinks.forEach((link) => {
    const id = link.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (target) map.set(target, link);
  });

  if (!map.size) return;

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        tocLinks.forEach((l) => l.classList.remove('is-active'));
        const activeLink = map.get(entry.target);
        if (activeLink) activeLink.classList.add('is-active');
      });
    },
    { rootMargin: '-20% 0px -65% 0px', threshold: 0.01 }
  );

  map.forEach((_, target) => io.observe(target));
}

export function initSiteShell() {
  initOSTabs();
  initProgress();
  initCourseSidebar();
  initQuizzes();
  initCarousels();
  initCompareSliders();
  initVideoPlaceholders();
  initTocHighlight();
}
