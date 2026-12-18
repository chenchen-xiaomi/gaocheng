'use strict';

(() => {
  const STORAGE_KEY = 'gaocheng-workspace-v1';
  const TYPE_LABELS = { heading: '小标题', paragraph: '正文段落', checklist: '卖点清单', code: '代码块', quote: '金句引用', image: '配图占位' };
  const TYPE_DEFAULTS = {
    heading: '一、先看骨架', paragraph: '在这里写下你的段落。一个段落只讲清楚一件事，读起来会更轻松。',
    checklist: '核心卖点一\n核心卖点二\n核心卖点三', code: '// 在这里放入示例代码\nconst idea = "值得分享的想法";\nconsole.log(idea);',
    quote: '真正值得分享的，不只是答案，还有找到答案的过程。', image: '配图说明：蓝白科技信息图，清楚说明本文提到的关键概念；请确认图片来源与授权。'
  };
  const EXAMPLE = {
    title: '别急着写 AI Agent，先把这张“工作流地图”画出来',
    titles: [
      '别急着写 AI Agent，先把这张“工作流地图”画出来',
      '从一个输入框开始：我会怎样拆解一个开源 AI 助手',
      '为什么你的 AI 工作流总在最后一步失控？',
      '拆开一个 AI 助手：真正难的不是调用模型',
      '把任务交给 AI 之前，先想清楚这三件事',
      '用一张图看懂 AI 助手的四个关键零件'
    ],
    digest: '一个 AI 助手的价值，不取决于接了多少模型，而取决于它能否把模糊需求拆成清晰、可检查的步骤。先从最小工作流开始。',
    blocks: [
      { type: 'paragraph', text: '很多人第一次做 AI 助手，脑海里浮现的是一个巨大的聊天框：接上模型，再加几个按钮，产品就完成了。' },
      { type: 'paragraph', text: '可真正让人头疼的，常常是模型已经给出答案之后。内容要保存在哪里？用户怎样改写？出了错，能不能知道问题在哪一步？' },
      { type: 'quote', text: '模型给出一个答案只需要一次调用。把答案变成一件可用的作品，需要设计一整段过程。' },
      { type: 'heading', text: '一、先看骨架：一条能走通的工作流' },
      { type: 'paragraph', text: '先别想十几种 Agent。画出最短的那条线：用户提交任务，系统补齐必要信息，模型返回结构化内容，用户检查并编辑，最后保存或导出。' },
      { type: 'checklist', text: '输入是否说清任务和目标？\n模型返回能否被稳定解析？\n用户可否编辑、撤回或重试？\n输出是否方便带到实际工作流中？' },
      { type: 'heading', text: '二、拆零件：先让每一步说得清楚' },
      { type: 'paragraph', text: '把一次生成当成一个有起点、有结果的任务。明确输入字段，给输出定下格式，并在界面里显示模型当前做到哪一步。这样，出错时用户知道该改什么，而不是只看到一句“出了点问题”。' },
      { type: 'code', text: 'const task = { topic, audience, materials };\nconst result = await generate(task);\nif (!result.blocks?.length) {\n  throw new Error("这次没有拿到可编辑的正文");\n}' },
      { type: 'heading', text: '三、精髓：让生成结果可以继续工作' },
      { type: 'paragraph', text: '如果模型输出一整段无法拆分的文本，每一次修改都很笨重。让标题、段落、清单和配图说明各自成为可以编辑的内容块，用户就能把修改范围缩小到真正需要调整的地方。' },
      { type: 'image', text: '配图说明：一张蓝白色的横向工作流图，依次显示任务输入、结构化生成、人工审校、导出四个阶段；各阶段用简洁箭头连接。' },
      { type: 'heading', text: '写在最后' },
      { type: 'paragraph', text: '做 AI 产品时，别先问模型还能多聪明一点。先问一个更实际的问题：它给出的东西，能不能让用户顺手地改好、检查、拿去用？' },
      { type: 'quote', text: '好助手不只回答问题，还把下一步留在你手边。' }
    ]
  };
  const REVIEW_ITEMS = [
    '事实与数据来源', '图片版权与授权', '标注 AI 生成内容', '检查敏感词', '标题与正文承诺一致', '封面尺寸符合要求'
  ];
  const $ = (selector, root = document) => root.querySelector(selector);
  const state = {
    titles: EXAMPLE.titles.slice(), selectedTitle: 0, title: EXAMPLE.title, digest: EXAMPLE.digest,
    blocks: EXAMPLE.blocks.map(block => ({ ...block })), pillar: '开源拆解', model: 'gpt-6-astra',
    topic: '', reader: '', wordCount: 1500, materials: '', review: Array(6).fill(false),
    generated: false, lastModel: '',
  };
  let saveTimer, toastTimer;

  const taskForm = $('#taskForm');
  const titleCandidates = $('#titleCandidates');
  const blockList = $('#blockList');
  const phoneContent = $('#phoneContent');
  const modelSelect = $('#modelSelect');
  const topicInput = $('#topic');
  const readerInput = $('#reader');
  const wordCountInput = $('#wordCount');
  const materialsInput = $('#materials');
  const titleInput = $('#articleTitle');
  const digestInput = $('#digest');
  const reviewList = $('#reviewList');

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  }
  function escapeAttribute(value) { return escapeHTML(value).replace(/`/g, '&#96;'); }
  function textToHTML(value) { return escapeHTML(value).replace(/\n/g, '<br>'); }
  function safeStorageGet() {
    try { return localStorage.getItem(STORAGE_KEY); } catch { return null; }
  }
  function safeStorageSet(value) {
    try { localStorage.setItem(STORAGE_KEY, value); $('#saveStatus').textContent = '已保存在此浏览器'; return true; }
    catch { $('#saveStatus').textContent = '本地保存不可用'; return false; }
  }
  function snapshot() {
    return {
      titles: state.titles, selectedTitle: state.selectedTitle, title: titleInput.value, digest: digestInput.value,
      blocks: state.blocks, pillar: taskForm.elements.pillar.value, model: modelSelect.value,
      topic: topicInput.value, reader: readerInput.value, wordCount: Number(wordCountInput.value), materials: materialsInput.value,
      review: state.review, generated: state.generated, lastModel: state.lastModel
    };
  }
  function saveNow() {
    clearTimeout(saveTimer);
    if (safeStorageSet(JSON.stringify(snapshot()))) $('#saveStatus').textContent = '已保存在此浏览器';
  }
  function scheduleSave() {
    $('#saveStatus').textContent = '正在保存…';
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 300);
  }
  function restore() {
    let saved;
    try { saved = JSON.parse(safeStorageGet() || 'null'); } catch { saved = null; }
    if (!saved || typeof saved !== 'object') return false;
    if (Array.isArray(saved.titles) && saved.titles.length === 6 && saved.titles.every(x => typeof x === 'string')) state.titles = saved.titles;
    if (Number.isInteger(saved.selectedTitle) && saved.selectedTitle >= 0 && saved.selectedTitle < 6) state.selectedTitle = saved.selectedTitle;
    for (const key of ['title', 'digest', 'topic', 'reader', 'materials', 'lastModel']) if (typeof saved[key] === 'string') state[key] = saved[key];
    if (Array.isArray(saved.blocks) && saved.blocks.length <= 150 && saved.blocks.every(b => b && Object.hasOwn(TYPE_LABELS, b.type) && typeof b.text === 'string')) state.blocks = saved.blocks.map(b => ({ type: b.type, text: b.text }));
    if (['开源拆解', '产品分析', '热点解析', '感悟方法论'].includes(saved.pillar)) state.pillar = saved.pillar;
    if (['gpt-6-astra', 'gpt-6.1-sol'].includes(saved.model)) state.model = saved.model;
    if (Number.isInteger(saved.wordCount) && saved.wordCount >= 300 && saved.wordCount <= 6000) state.wordCount = saved.wordCount;
    if (Array.isArray(saved.review) && saved.review.length === 6) state.review = saved.review.map(x => x === true);
    state.generated = saved.generated === true;
    return true;
  }
  function applyState() {
    taskForm.elements.pillar.value = state.pillar;
    modelSelect.value = state.model;
    topicInput.value = state.topic;
    readerInput.value = state.reader;
    wordCountInput.value = state.wordCount;
    materialsInput.value = state.materials;
    titleInput.value = state.title;
    digestInput.value = state.digest;
    if (state.generated) {
      $('#draftBadge').textContent = '已生成';
      $('#lastModel').textContent = state.lastModel ? `由 ${state.lastModel} 生成` : '真实模型生成';
    }
    renderAll();
  }
  function renderTitles() {
    titleCandidates.replaceChildren();
    state.titles.forEach((text, index) => {
      const button = document.createElement('button');
      button.type = 'button'; button.className = `title-candidate${state.selectedTitle === index ? ' active' : ''}`;
      button.setAttribute('aria-pressed', String(state.selectedTitle === index));
      button.innerHTML = `<span class="title-number">0${index + 1}</span><span>${escapeHTML(text)}</span>`;
      button.addEventListener('click', () => {
        state.selectedTitle = index; titleInput.value = text; renderTitles(); renderPreview(); updateStats(); scheduleSave();
      });
      titleCandidates.append(button);
    });
  }
  function renderBlocks() {
    blockList.replaceChildren();
    state.blocks.forEach((block, index) => {
      const item = document.createElement('section'); item.className = 'block-item'; item.dataset.type = block.type;
      const toolbar = document.createElement('div'); toolbar.className = 'block-toolbar';
      const select = document.createElement('select'); select.className = 'block-type'; select.setAttribute('aria-label', `第 ${index + 1} 块类型`);
      Object.entries(TYPE_LABELS).forEach(([type, label]) => {
        const option = document.createElement('option'); option.value = type; option.textContent = label; option.selected = type === block.type; select.append(option);
      });
      select.addEventListener('change', () => { block.type = select.value; if (!block.text.trim()) block.text = TYPE_DEFAULTS[block.type]; renderBlocks(); renderPreview(); scheduleSave(); });
      const actions = document.createElement('div'); actions.className = 'block-actions';
      const moveUp = actionButton('↑', `将第 ${index + 1} 块上移`, () => moveBlock(index, -1), index === 0);
      const moveDown = actionButton('↓', `将第 ${index + 1} 块下移`, () => moveBlock(index, 1), index === state.blocks.length - 1);
      const remove = actionButton('×', `删除第 ${index + 1} 块`, () => { state.blocks.splice(index, 1); renderAll(); scheduleSave(); }); remove.classList.add('delete');
      actions.append(moveUp, moveDown, remove); toolbar.append(select, actions);
      const editor = document.createElement('textarea'); editor.className = 'block-text'; editor.value = block.text; editor.rows = rowsFor(block.text, block.type);
      editor.setAttribute('aria-label', `${TYPE_LABELS[block.type]}内容`); editor.placeholder = TYPE_DEFAULTS[block.type];
      editor.addEventListener('input', () => { block.text = editor.value; editor.rows = rowsFor(block.text, block.type); renderPreview(); updateStats(); scheduleSave(); });
      item.append(toolbar, editor); blockList.append(item);
    });
  }
  function actionButton(label, aria, onClick, disabled) {
    const button = document.createElement('button'); button.type = 'button'; button.className = 'icon-button'; button.textContent = label;
    button.setAttribute('aria-label', aria); button.disabled = disabled; button.addEventListener('click', onClick); return button;
  }
  function rowsFor(text, type) {
    const lineCount = String(text).split('\n').length;
    return Math.max(type === 'heading' ? 2 : 3, Math.min(10, lineCount + (type === 'paragraph' ? 1 : 0)));
  }
  function moveBlock(index, delta) {
    const target = index + delta;
    if (target < 0 || target >= state.blocks.length) return;
    [state.blocks[index], state.blocks[target]] = [state.blocks[target], state.blocks[index]];
    renderAll(); scheduleSave();
    const editors = blockList.querySelectorAll('.block-text'); editors[target]?.focus();
  }
  function renderReview() {
    reviewList.replaceChildren();
    REVIEW_ITEMS.forEach((label, index) => {
      const wrapper = document.createElement('label'); wrapper.className = 'review-label';
      const checkbox = document.createElement('input'); checkbox.type = 'checkbox'; checkbox.checked = state.review[index]; checkbox.setAttribute('aria-label', label);
      checkbox.addEventListener('change', () => { state.review[index] = checkbox.checked; updateReviewCount(); scheduleSave(); });
      const text = document.createElement('span'); text.textContent = label; wrapper.append(checkbox, text); reviewList.append(wrapper);
    });
    updateReviewCount();
  }
  function updateReviewCount() {
    const count = state.review.filter(Boolean).length;
    $('#reviewCount').textContent = `${count} / 6`;
    $('#reviewHint').textContent = count === 6 ? '逐项确认完成，发布前再通读一次。' : '好内容，值得多一遍确认。';
  }
  function previewBlock(block) {
    const text = textToHTML(block.text);
    switch (block.type) {
      case 'heading': return `<h2 style="font-size:19px;color:#263e63;line-height:1.5;margin:28px 0 12px;font-weight:700;">${text}</h2>`;
      case 'checklist': return `<div style="background:#f5f8fd;border:1px solid #e6edf7;border-radius:7px;padding:13px 14px;margin:12px 0;color:#41546f;font-size:14px;line-height:1.9;">${block.text.split('\n').map(line => `<p style="margin:3px 0;">✓ ${escapeHTML(line)}</p>`).join('')}</div>`;
      case 'code': return `<pre style="white-space:pre-wrap;overflow-wrap:anywhere;background:#f4f7fb;border:1px solid #e7ecf3;border-radius:6px;padding:12px;color:#526681;font:12px/1.8 ui-monospace,SFMono-Regular,Consolas,monospace;margin:12px 0;"><code>${escapeHTML(block.text)}</code></pre>`;
      case 'quote': return `<blockquote style="margin:17px 0;padding:13px 15px;border-left:3px solid #9bb8ea;background:#f6f9fe;color:#5472a0;font-size:15px;line-height:1.9;">${text}</blockquote>`;
      case 'image': return `<figure style="margin:19px 0 22px;padding:24px 16px;text-align:center;background:#f5f8fc;border:1px dashed #bdcce2;border-radius:5px;color:#879ab7;font-size:12px;line-height:1.8;"><div style="font-size:23px;color:#9bb0cf;margin-bottom:6px;">▧</div><figcaption>${text}</figcaption></figure>`;
      default: return `<p style="font-size:17px;color:#343b49;line-height:1.95;margin:0 0 16px;">${text}</p>`;
    }
  }
  function previewFooter() {
    return `<div style="margin-top:38px;padding-top:17px;border-top:1px solid #edf0f4;"><div style="display:flex;align-items:center;gap:11px;padding:12px 13px;border:1px solid #e9eef6;border-radius:8px;background:#fbfcfe;"><div style="width:38px;height:38px;flex:none;border-radius:8px;background:#edf3ff;color:#2862ea;display:grid;place-items:center;font-size:15px;font-weight:700;">AI</div><div><strong style="display:block;color:#34425b;font-size:13px;">AI深思智汇</strong><span style="font-size:11px;color:#8b98ad;">作者：资产即将过亿</span></div></div><div style="margin-top:14px;padding:12px;text-align:center;border:1px dashed #91c6a6;border-radius:7px;background:#f8fdf9;color:#538366;font-size:12px;">🎁 如果这篇文章对你有帮助，欢迎点个关注</div><div style="display:flex;justify-content:space-around;margin:18px 0;color:#7d8897;font-size:12px;"><span>♡ 点赞</span><span>☆ 在看</span><span>↗ 转发</span></div><div style="padding:13px;background:#f7f9fc;border-radius:7px;font-size:11px;color:#74849c;line-height:1.9;"><strong style="color:#536782;font-size:12px;">继续阅读 · AI 深思系列</strong><div style="margin-top:5px;">下一篇：从零搭建自己的 AI 工作流 →</div><div>上一篇：把大模型接入日常开发工具 →</div></div></div>`;
  }
  function renderPreview() {
    const title = escapeHTML(titleInput.value || '在这里写下你的标题');
    const digest = digestInput.value.trim();
    phoneContent.innerHTML = `<article style="padding:19px 17px 22px;background:#fff;color:#343b49;"><h1 style="font-size:22px;line-height:1.48;font-weight:700;color:#202b3b;margin:0 0 13px;">${title}</h1>${digest ? `<p style="font-size:13px;line-height:1.8;color:#778398;margin:0 0 15px;padding:10px 11px;background:#f7f9fc;border-radius:5px;">${escapeHTML(digest)}</p>` : ''}<div style="display:flex;align-items:center;gap:6px;color:#929baa;font-size:11px;margin-bottom:19px;"><span style="color:#4778cb;">AI深思智汇</span><span>·</span><span>资产即将过亿</span><span>·</span><span>原创</span></div><div>${state.blocks.map(previewBlock).join('')}</div>${previewFooter()}</article>`;
    renderCounts();
  }
  function renderCounts() {
    $('#digestCount').textContent = `${digestInput.value.length} 字`;
    const text = `${titleInput.value}\n${digestInput.value}\n${state.blocks.map(b => b.text).join('\n')}`;
    $('#articleStats').textContent = `${text.replace(/\s/g, '').length} 字 · ${state.blocks.length} 个内容块`;
  }
  function renderRouting() {
    const pillar = taskForm.elements.pillar.value;
    const recommendation = pillar === '开源拆解' || pillar === '产品分析' ? 'gpt-6-astra' : 'gpt-6.1-sol';
    const label = recommendation === 'gpt-6-astra' ? 'astra' : 'sol';
    $('#routeAdvice').textContent = `${pillar}建议 ${label}，适合${label === 'astra' ? '复杂推理与深度分析' : '热点阐释与方法表达'}。`;
    $('#autoRoute').hidden = modelSelect.value === recommendation;
  }
  function renderAll() {
    renderTitles(); renderBlocks(); renderReview(); renderPreview(); renderRouting();
  }
  function updateStats() { renderCounts(); }
  function showToast(message) {
    const toast = $('#toast'); toast.textContent = message; toast.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { toast.hidden = true; }, 3500);
  }
  function buildExportHTML() {
    const title = escapeHTML(titleInput.value.trim() || 'AI深思智汇');
    const digest = digestInput.value.trim();
    const body = state.blocks.map(previewBlock).join('\n');
    return `<!doctype html>\n<html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head><body style="margin:0;background:#fff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif;color:#343b49;"><article style="max-width:680px;margin:0 auto;padding:28px 18px 36px;"><h1 style="font-size:28px;line-height:1.5;color:#202b3b;margin:0 0 16px;">${title}</h1>${digest ? `<p style="font-size:15px;line-height:1.9;color:#778398;background:#f7f9fc;padding:12px;border-radius:5px;">${escapeHTML(digest)}</p>` : ''}<p style="font-size:13px;color:#929baa;margin:15px 0 22px;"><span style="color:#4778cb;">AI深思智汇</span> · 资产即将过亿 · 原创</p><div>${body}</div>${previewFooter()}</article></body></html>`;
  }
  function legacyCopy(text) {
    const area = document.createElement('textarea'); area.value = text; area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;opacity:0;left:-10000px;top:0'; document.body.append(area); area.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch { ok = false; } area.remove(); return ok;
  }
  async function copyExport() {
    const html = buildExportHTML();
    try { await navigator.clipboard.writeText(html); showToast('HTML 已复制，可以粘贴到文件或网页编辑器中。'); }
    catch {
      if (legacyCopy(html)) showToast('HTML 已复制。');
      else { $('#manualHtml').value = html; $('#copyDialog').showModal(); $('#manualHtml').focus(); $('#manualHtml').select(); }
    }
  }
  function downloadExport() {
    const blob = new Blob([buildExportHTML()], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob); const link = document.createElement('a');
    link.href = url; link.download = `${(titleInput.value.trim() || '稿成文章').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').slice(0, 70)}.html`;
    document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('文章 HTML 已下载。');
  }
  function setGenerationProgress(startedAt) {
    const seconds = Math.floor((Date.now() - startedAt) / 1000);
    const stage = seconds < 12 ? '正在梳理任务结构与素材…' : seconds < 45 ? '正在撰写文章内容与标题…' : seconds < 100 ? '正在整理正文结构，请稍候…' : '模型正在处理较长任务，请再等一会儿…';
    $('#generationProgress').textContent = `${stage}（已用时 ${seconds} 秒）`;
  }
  async function generateArticle() {
    $('#generationError').hidden = true;
    const task = {
      pillar: taskForm.elements.pillar.value, topic: topicInput.value.trim(), reader: readerInput.value.trim(),
      wordCount: Number(wordCountInput.value), materials: materialsInput.value.trim(), model: modelSelect.value
    };
    if (!task.topic || !task.reader) { showToast('请先填写选题和目标读者。'); (!task.topic ? topicInput : readerInput).focus(); return; }
    if (!Number.isInteger(task.wordCount) || task.wordCount < 300 || task.wordCount > 6000) { showToast('期望字数需要在 300–6000 之间。'); wordCountInput.focus(); return; }
    state.pillar = task.pillar; state.model = task.model; saveNow();
    const button = $('#generateButton'); button.disabled = true; $('#generateText').textContent = '正在创作'; $('#generateIcon').classList.add('spinning'); $('#generationProgress').hidden = false;
    const startedAt = Date.now(); setGenerationProgress(startedAt); const ticker = setInterval(() => setGenerationProgress(startedAt), 1000);
    try {
      const response = await fetch('/api/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(task) });
      let payload;
      try { payload = await response.json(); } catch { throw new Error('服务端返回了无效响应；请确认本地服务已重启。'); }
      if (!response.ok) throw new Error(payload.error || `生成失败（HTTP ${response.status}）。`);
      if (!Array.isArray(payload.titles) || payload.titles.length !== 6 || typeof payload.digest !== 'string' || !Array.isArray(payload.blocks)) throw new Error('模型响应格式不完整，现有草稿已保留。');
      state.titles = payload.titles; state.selectedTitle = 0; state.title = payload.titles[0]; state.digest = payload.digest;
      state.blocks = payload.blocks; state.generated = true; state.lastModel = payload.model || task.model; state.review = Array(6).fill(false);
      $('#draftBadge').textContent = '已生成'; $('#lastModel').textContent = `由 ${state.lastModel} 生成`;
      titleInput.value = state.title; digestInput.value = state.digest;
      renderAll(); saveNow(); $('#generationProgress').textContent = `初稿已生成，用时 ${Math.round((Date.now() - startedAt) / 1000)} 秒。标题与内容可继续编辑。`;
      showToast('文章初稿已就绪，可以开始编辑。');
    } catch (error) {
      const message = error instanceof TypeError ? '无法连接稿成本地服务。请先运行 node server.js，再访问 http://127.0.0.1:8787；直接打开 index.html 无法生成文章。' : error.message;
      $('#generationError').textContent = message; $('#generationError').hidden = false; $('#generationProgress').hidden = true;
    } finally {
      clearInterval(ticker); button.disabled = false; $('#generateText').textContent = '生成文章初稿'; $('#generateIcon').classList.remove('spinning');
    }
  }
  async function checkHealth() {
    const dot = $('#healthDot'); dot.className = 'status-dot checking'; $('#healthText').textContent = '检查服务中'; $('#healthCaption').textContent = '仅检查配置，不消耗额度';
    $('#serviceNotice').hidden = true;
    try {
      const response = await fetch('/api/health', { cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const health = await response.json();
      if (health.ready) {
        dot.className = 'status-dot'; $('#healthText').textContent = '模型服务已就绪'; $('#healthCaption').textContent = '密钥已配置 · 未测试上游';
      } else {
        dot.className = 'status-dot offline'; $('#healthText').textContent = '需要配置密钥'; $('#healthCaption').textContent = '服务已启动，模型暂不可用';
        $('#serviceNotice').textContent = health.message || '请配置 JARVIS_API_KEY 后重启 node server.js。'; $('#serviceNotice').hidden = false;
      }
    } catch {
      dot.className = 'status-dot offline'; $('#healthText').textContent = '未连接本地服务'; $('#healthCaption').textContent = '生成需要启动 Node.js 服务';
      $('#serviceNotice').textContent = '当前页面无法连接本地生成服务。请先运行 node server.js，再通过 http://127.0.0.1:8787 打开工作台。直接打开 index.html 只能编辑示例稿，不能调用模型。';
      $('#serviceNotice').hidden = false;
    }
  }

  restore();
  applyState();
  modelSelect.addEventListener('change', () => { state.model = modelSelect.value; renderRouting(); scheduleSave(); });
  $('#autoRoute').addEventListener('click', () => {
    const pillar = taskForm.elements.pillar.value;
    modelSelect.value = pillar === '开源拆解' || pillar === '产品分析' ? 'gpt-6-astra' : 'gpt-6.1-sol';
    state.model = modelSelect.value; renderRouting(); scheduleSave();
  });
  taskForm.addEventListener('change', event => { if (event.target.name === 'pillar') { state.pillar = event.target.value; renderRouting(); scheduleSave(); } });
  [topicInput, readerInput, wordCountInput, materialsInput].forEach(input => input.addEventListener('input', scheduleSave));
  titleInput.addEventListener('input', () => { state.title = titleInput.value; const match = state.titles.findIndex(title => title === titleInput.value); if (match >= 0) state.selectedTitle = match; renderTitles(); renderPreview(); scheduleSave(); });
  digestInput.addEventListener('input', () => { state.digest = digestInput.value; renderPreview(); scheduleSave(); });
  $('#addBlock').addEventListener('click', () => { const type = $('#newBlockType').value; state.blocks.push({ type, text: TYPE_DEFAULTS[type] }); renderAll(); scheduleSave(); blockList.lastElementChild?.querySelector('textarea')?.focus(); });
  taskForm.addEventListener('submit', event => { event.preventDefault(); generateArticle(); });
  $('#healthButton').addEventListener('click', checkHealth);
  $('#copyHtml').addEventListener('click', copyExport);
  $('#downloadHtml').addEventListener('click', downloadExport);
  $('#closeCopyDialog').addEventListener('click', () => $('#copyDialog').close());
  $('#selectHtml').addEventListener('click', () => { $('#manualHtml').focus(); $('#manualHtml').select(); showToast('已全选，请按 Ctrl/Cmd + C 复制。'); });
  $('#resetDraft').addEventListener('click', () => {
    if (!window.confirm('清空当前文章和任务输入？这会清除本浏览器里保存的草稿。')) return;
    clearTimeout(saveTimer);
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* The in-memory draft can still be reset. */ }
    Object.assign(state, { titles: [], selectedTitle: 0, title: '', digest: '', blocks: [], pillar: '开源拆解', model: 'gpt-6-astra', topic: '', reader: '', wordCount: 1500, materials: '', review: Array(6).fill(false), generated: false, lastModel: '' });
    taskForm.reset(); modelSelect.value = state.model; topicInput.value = ''; readerInput.value = ''; wordCountInput.value = '1500'; materialsInput.value = ''; titleInput.value = ''; digestInput.value = '';
    $('#draftBadge').textContent = '空白草稿'; $('#lastModel').textContent = '尚未生成'; $('#generationError').hidden = true; $('#generationProgress').hidden = true;
    renderAll(); $('#saveStatus').textContent = '空白草稿未保存';
  });
  checkHealth();
})();
