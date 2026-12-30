const CATEGORIES = [
  {
    id: 'object',
    label: '1. 物件（要做什麼）',
    missingHint: '缺「物件」：AI 不知道空間裡要出現哪些東西，容易只放一個空盒子。',
    chips: [
      { id: 'room', label: '4×4m 小房間角落（地板＋兩面牆＋窗洞）', text: '建立一個包含木條地板、兩面牆壁與真實窗洞的小房間角落' },
      { id: 'chair', label: '單人木框扶手椅', text: '匯入一張木框單人扶手椅' },
      { id: 'table', label: '木頭小邊桌＋檯燈與橘色馬克杯', text: '放一張木頭小邊桌，桌上擺一盞小檯燈與橘色馬克杯' },
      { id: 'shelf', label: '九宮格木書架＋書本與盆栽', text: '加上一座九宮格木書架、整齊書本與陶盆室內植物' },
    ],
  },
  {
    id: 'size',
    label: '2. 尺寸（多大）',
    missingHint: '缺「尺寸」：AI 會用隨機比例，匯入的家具常會過大或像玩具。',
    chips: [
      { id: 'room4m', label: '房間 4×4m、牆高 2.8m', text: '空間尺寸為 4×4 公尺、牆高 2.8 公尺' },
      { id: 'realscale', label: '依真實家具比例校正', text: '所有家具依 world_bounding_box 校正成真實比例（椅子約 0.8m 寬、邊桌約 0.55m 高）' },
      { id: 'window', label: '窗洞 1.6×1.3m', text: '窗洞尺寸寬 1.6 公尺、高 1.3 公尺' },
    ],
  },
  {
    id: 'position',
    label: '3. 位置（放哪裡）',
    missingHint: '缺「位置」：物件容易疊在原點 (0,0,0)、浮在空中或穿進牆壁。',
    chips: [
      { id: 'ground', label: '全部貼齊地板 Z = 0', text: '所有落地家具底部精準貼齊地板 Z = 0，不可浮空' },
      { id: 'corner', label: '扶手椅斜放窗邊地毯、邊桌靠窗', text: '扶手椅斜面向房間中心放在窗邊地毯上，邊桌放在椅子左側並離牆至少 25 公分' },
      { id: 'wallflush', label: '書架貼齊後牆踢腳板', text: '書架背面貼齊後牆踢腳板，杯子與檯燈底部貼齊邊桌桌面' },
    ],
  },
  {
    id: 'style',
    label: '4. 風格（什麼感覺）',
    missingHint: '缺「風格」：光線與造型會不協調，像把不同世界拼在一起。',
    chips: [
      { id: 'cozy', label: '溫暖療癒午後咖啡廳感', text: '整體呈現溫暖療癒的午後咖啡廳角落氛圍' },
      { id: 'lowpoly', label: '清爽簡約、低多邊形感', text: '保持清爽簡約、不要過度雜亂的構圖' },
      { id: 'golden', label: '暖金色斜射窗光＋柔和補光', text: '搭配暖金色窗外日光與柔和室內區域補光，避免死黑陰影' },
    ],
  },
  {
    id: 'material',
    label: '5. 材質（顏色與質感）',
    missingHint: '缺「材質」：所有模型預設都會是死灰塑膠感，少了溫度。',
    chips: [
      { id: 'woodcream', label: '溫潤木地板＋奶油米色牆面', text: '地板使用深淺交錯溫潤木質，牆面為消光奶油米色配暖白踢腳板' },
      { id: 'sage', label: '鼠尾草綠窗簾＋暖米色地毯', text: '窗簾用消光鼠尾草綠，地毯用暖米色搭配紅陶色滾邊' },
      { id: 'orange', label: 'Blender 橘陶瓷亮面馬克杯', text: '馬克杯設為帶微光澤的 Blender 橘陶瓷材質' },
    ],
  },
];

export function initPromptBuilder(root) {
  if (!root) return;

  const selected = new Map();
  CATEGORIES.forEach((cat) => selected.set(cat.id, new Set()));

  function buildPromptText() {
    const parts = [];
    CATEGORIES.forEach((cat) => {
      const picks = Array.from(selected.get(cat.id));
      if (!picks.length) return;
      const texts = picks
        .map((chipId) => cat.chips.find((c) => c.id === chipId)?.text)
        .filter(Boolean);
      if (texts.length) parts.push(texts.join('；'));
    });

    if (!parts.length) {
      return '幫我做一個房間';
    }
    return `請幫我在 Blender 中製作場景：\n${parts.map((p, i) => `${i + 1}. ${p}。`).join('\n')}\n完成後請用相機視角拍一張截圖給我看。`;
  }

  function getScoreInfo() {
    const missing = [];
    let score = 0;
    CATEGORIES.forEach((cat) => {
      if (selected.get(cat.id).size > 0) score += 1;
      else missing.push(cat.missingHint);
    });
    return { score, total: CATEGORIES.length, missing };
  }

  function render() {
    const { score, total, missing } = getScoreInfo();
    const promptText = buildPromptText();
    const isComplete = score === total;

    const groupsHtml = CATEGORIES.map((cat) => {
      const set = selected.get(cat.id);
      const hasAny = set.size > 0;
      const chipsHtml = cat.chips
        .map((chip) => {
          const active = set.has(chip.id);
          return `<button type="button" class="pb-chip ${active ? 'is-selected' : ''}" data-pb-cat="${cat.id}" data-pb-chip="${chip.id}" aria-pressed="${active}">${chip.label}</button>`;
        })
        .join('');

      return `
        <div class="pb-group ${hasAny ? 'is-filled' : ''}">
          <div class="pb-group-head">
            <span class="pb-group-title">${cat.label}</span>
            <span class="pb-group-status">${hasAny ? '✓ 已選' : '尚未選擇'}</span>
          </div>
          <div class="pb-chips">${chipsHtml}</div>
        </div>
      `;
    }).join('');

    const feedbackHtml = isComplete
      ? `<div class="pb-feedback is-complete">🎉 五大要素全部齊全（5 / 5）！這就是一份 AI 一看就能精準執行的好 Prompt，你可以直接複製貼給 Antigravity。</div>`
      : `<div class="pb-feedback">
          <div class="pb-feedback-title">還可以補強的要素（缺 ${missing.length} 項）：</div>
          <ul class="pb-missing-list">${missing.map((m) => `<li>${m}</li>`).join('')}</ul>
        </div>`;

    root.innerHTML = `
      <div class="practice-top">
        <div>
          <span class="pb-heading">互動練習場：從壞 Prompt 改寫成精準指令</span>
          <div class="pb-sub">先看看原本的壞示範：「<span class="pb-bad-quote">幫我做一個房間</span>」，接著點擊下方五組積木卡片（可複選）即時組裝！</div>
        </div>
        <div class="pb-score-wrap">
          <span class="pb-score-badge ${isComplete ? 'is-complete' : ''}" data-pb-score>${score} / ${total}</span>
          <button type="button" class="btn-secondary pb-reset-btn" data-pb-reset>清除重來</button>
        </div>
      </div>

      <div class="pb-groups">${groupsHtml}</div>

      <div class="prompt-box" style="margin-top: 16px;">
        <div class="prompt-box-head">
          <span class="prompt-box-label">${score === 0 ? '目前 Prompt（壞示範：資訊過少）' : '即時組裝後的 Prompt'}</span>
          <button type="button" class="copy-btn" data-pb-copy>複製組裝結果</button>
        </div>
        <pre data-pb-output></pre>
      </div>

      ${feedbackHtml}
    `;

    const outEl = root.querySelector('[data-pb-output]');
    if (outEl) outEl.textContent = promptText;

    root.querySelectorAll('[data-pb-chip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const catId = btn.getAttribute('data-pb-cat');
        const chipId = btn.getAttribute('data-pb-chip');
        const set = selected.get(catId);
        if (!set) return;
        if (set.has(chipId)) set.delete(chipId);
        else set.add(chipId);
        render();
      });
    });

    root.querySelector('[data-pb-reset]')?.addEventListener('click', () => {
      CATEGORIES.forEach((cat) => selected.get(cat.id).clear());
      render();
    });

    const copyBtn = root.querySelector('[data-pb-copy]');
    copyBtn?.addEventListener('click', async () => {
      const orig = copyBtn.textContent;
      try {
        await navigator.clipboard.writeText(promptText);
        copyBtn.textContent = '✓ 已複製';
      } catch {
        copyBtn.textContent = '請手動複製';
      }
      setTimeout(() => {
        copyBtn.textContent = orig;
      }, 1600);
    });
  }

  render();
}
