import { isCompleted, setCompleted } from './progress.js';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function initQuizzes() {
  document.querySelectorAll('[data-quiz]').forEach((container) => {
    const jsonEl = container.querySelector('script[type="application/json"]');
    if (!jsonEl) return;

    let config;
    try {
      config = JSON.parse(jsonEl.textContent || '{}');
    } catch {
      return;
    }

    const lessonId = config.lessonId || container.getAttribute('data-lesson-id') || '';
    const questions = Array.isArray(config.questions) ? config.questions : [];
    if (!questions.length) return;

    const mount = document.createElement('div');
    mount.className = 'quiz-engine';
    container.appendChild(mount);

    const state = {
      answers: new Array(questions.length).fill(null),
      submitted: false,
      passed: lessonId ? isCompleted(lessonId) : false,
    };

    function render() {
      const itemsHtml = questions
        .map((q, qi) => {
          const chosen = state.answers[qi];
          const isCorrect = state.submitted && chosen === q.answer;
          const isWrong = state.submitted && chosen !== q.answer;

          const optionsHtml = q.options
            .map((opt, oi) => {
              const selected = chosen === oi;
              let cls = 'quiz-option';
              if (selected) cls += ' is-selected';
              if (state.submitted) {
                if (oi === q.answer) cls += ' is-correct';
                else if (selected && oi !== q.answer) cls += ' is-wrong';
              }
              return `
                <button type="button" class="${cls}" data-q="${qi}" data-o="${oi}" ${state.submitted ? 'disabled' : ''}>
                  <span class="quiz-opt-key">${String.fromCharCode(65 + oi)}</span>
                  <span class="quiz-opt-text">${escapeHtml(opt)}</span>
                </button>
              `;
            })
            .join('');

          const feedbackHtml = state.submitted
            ? `<div class="quiz-feedback ${isCorrect ? 'is-ok' : 'is-err'}">
                <strong>${isCorrect ? '✓ 答對了' : '✗ 再試一次'}：</strong>${escapeHtml(q.explanation || '')}
              </div>`
            : '';

          return `
            <div class="quiz-q-block ${isWrong ? 'has-error' : ''}">
              <div class="quiz-q-title"><span class="quiz-q-num">Q${qi + 1}</span>${escapeHtml(q.question)}</div>
              <div class="quiz-options">${optionsHtml}</div>
              ${feedbackHtml}
            </div>
          `;
        })
        .join('');

      const allAnswered = state.answers.every((v) => v !== null);
      const correctCount = questions.reduce(
        (acc, q, idx) => acc + (state.answers[idx] === q.answer ? 1 : 0),
        0
      );

      let resultBanner = '';
      if (state.submitted) {
        if (correctCount === questions.length) {
          resultBanner = `<div class="quiz-result is-pass">🎉 全部答對（${correctCount}/${questions.length}）！本章已自動標記為完成，並更新首頁進度條。</div>`;
        } else {
          resultBanner = `<div class="quiz-result is-retry">你答對了 ${correctCount}/${questions.length} 題，請查看解析後點「重新作答」再挑戰一次。</div>`;
        }
      } else if (state.passed) {
        resultBanner = `<div class="quiz-result is-pass">✓ 你之前已完成本章（可隨時重新作答複習）。</div>`;
      }

      mount.innerHTML = `
        <div class="quiz-header">
          <div>
            <div class="quiz-kicker">${escapeHtml(config.label || '隨堂小測驗')}</div>
            <div class="quiz-subtitle">全部答對即可自動完成本章並解鎖進度</div>
          </div>
          <span class="quiz-score-pill">${questions.length} 題</span>
        </div>
        <div class="quiz-list">${itemsHtml}</div>
        ${resultBanner}
        <div class="quiz-actions">
          ${
            !state.submitted
              ? `<button type="button" class="btn-primary quiz-submit" ${allAnswered ? '' : 'disabled'}>送出答案</button>`
              : correctCount < questions.length
                ? `<button type="button" class="btn-secondary quiz-retry">重新作答</button>`
                : `<button type="button" class="btn-secondary quiz-retry">再做一次</button>`
          }
        </div>
      `;

      mount.querySelectorAll('.quiz-option').forEach((btn) => {
        btn.addEventListener('click', () => {
          const qi = Number(btn.getAttribute('data-q'));
          const oi = Number(btn.getAttribute('data-o'));
          state.answers[qi] = oi;
          render();
        });
      });

      const submitBtn = mount.querySelector('.quiz-submit');
      if (submitBtn) {
        submitBtn.addEventListener('click', () => {
          state.submitted = true;
          const allCorrect = questions.every((q, idx) => state.answers[idx] === q.answer);
          if (allCorrect && lessonId) {
            state.passed = true;
            setCompleted(lessonId, true);
          }
          render();
        });
      }

      const retryBtn = mount.querySelector('.quiz-retry');
      if (retryBtn) {
        retryBtn.addEventListener('click', () => {
          state.answers = new Array(questions.length).fill(null);
          state.submitted = false;
          render();
        });
      }
    }

    render();
  });
}
