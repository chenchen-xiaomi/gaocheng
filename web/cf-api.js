'use strict';
/* Model settings (BYOK) + live generation bridge.
 * Users configure their own model API in 设置: base URL, API key and model
 * names. The key is stored only in this browser (localStorage) and sent
 * per request to /api/generate, which proxies to the provider without
 * storing anything. Without a key the built-in demo generator is used. */
(() => {
  const api = window.GaochengAPI;
  if (!api || typeof api.generate !== 'function') return;
  const demoGenerate = api.generate.bind(api);
  const endpoint = name => new URL(name, window.location.href).toString();
  const CFG_KEY = 'gaocheng-model-config';
  const DEFAULTS = { base: 'https://jarvisai.to/v1', key: '', sol: 'gpt-6.1-sol', astra: 'gpt-6-astra' };

  function loadCfg() {
    try { return { ...DEFAULTS, ...(JSON.parse(localStorage.getItem(CFG_KEY) || '{}')) }; }
    catch { return { ...DEFAULTS }; }
  }
  function saveCfg(cfg) {
    try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch { /* private mode */ }
    setLabel();
  }
  function configured() { return Boolean(loadCfg().key.trim()); }

  function setLabel() {
    const label = document.querySelector('.mock-label');
    if (!label) return;
    const on = configured();
    api.mode = on ? 'live' : 'mock';
    label.textContent = on ? '真实模型' : '演示模式 · 点此配置模型';
    label.title = on ? '使用你在设置里配置的模型 API，点击可修改' : '点击配置你的模型 API Key 后启用真实生成';
    label.style.cursor = 'pointer';
  }

  async function liveGenerate(input, options) {
    const cfg = loadCfg();
    const model = input.model === 'gpt-6-astra' ? cfg.astra : cfg.sol;
    const res = await fetch(endpoint('api/generate'), {
      method: 'POST',
      signal: options?.signal,
      headers: { 'Content-Type': 'application/json', 'x-model-key': cfg.key.trim(), 'x-model-base': cfg.base.trim() },
      body: JSON.stringify({ ...input, model })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.error || `生成失败（HTTP ${res.status}），原稿已保留。`);
    return data;
  }

  async function liveChat(task, input, options) {
    const cfg = loadCfg();
    if (!cfg.key.trim()) throw new Error('请先打开设置配置模型 API Key，才能使用真实 AI 构思。');
    const model = input?.model === 'gpt-6-astra' ? cfg.astra : cfg.sol;
    const res = await fetch(endpoint('api/chat'), {
      method: 'POST', signal: options?.signal,
      headers: { 'Content-Type': 'application/json', 'x-model-key': cfg.key.trim(), 'x-model-base': cfg.base.trim() },
      body: JSON.stringify({ ...input, task, model })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.error || `AI 构思失败（HTTP ${res.status}），原有内容已保留。`);
    return data;
  }

  api.isConfigured = configured;
  api.topicChat = (input, options) => liveChat('topic', input, options);
  api.outlineChat = (input, options) => liveChat('outline', input, options);
  api.generate = async (input, options) => (configured() ? liveGenerate(input, options) : demoGenerate(input, options));

  function openSettings() {
    const cfg = loadCfg();
    const mask = cfg.key ? '已保存（' + cfg.key.slice(0, 3) + '…' + cfg.key.slice(-4) + '），留空不修改' : '粘贴你的模型 API Key';
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(30,28,24,.45);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px';
    overlay.innerHTML = `
      <div style="background:#fbfaf7;border-radius:18px;max-width:480px;width:100%;padding:28px;box-shadow:0 24px 60px rgba(0,0,0,.25);font-family:inherit;color:#26241f">
        <div style="font-size:12px;letter-spacing:.18em;color:#8a8578">MODEL SETTINGS</div>
        <h2 style="margin:8px 0 6px;font-size:24px">配置你的模型</h2>
        <p style="margin:0 0 18px;color:#6f6a5e;font-size:14px;line-height:1.6">填写 OpenAI Responses 兼容接口。API Key 只保存在本浏览器，生成时经本站转发到模型服务，不在服务器存储。</p>
        <label style="display:block;font-size:13px;color:#6f6a5e;margin-bottom:14px">接口地址 Base URL
          <input id="gc-base" value="${cfg.base.replace(/"/g, '&quot;')}" style="width:100%;margin-top:6px;padding:11px 12px;border:1px solid #ddd6c8;border-radius:10px;font-size:14px;box-sizing:border-box;background:#fff"></label>
        <label style="display:block;font-size:13px;color:#6f6a5e;margin-bottom:14px">API Key
          <input id="gc-key" type="password" placeholder="${mask}" autocomplete="off" style="width:100%;margin-top:6px;padding:11px 12px;border:1px solid #ddd6c8;border-radius:10px;font-size:14px;box-sizing:border-box;background:#fff"></label>
        <div style="display:flex;gap:12px;margin-bottom:18px">
          <label style="flex:1;font-size:13px;color:#6f6a5e">日常模型（Sol）
            <input id="gc-sol" value="${cfg.sol.replace(/"/g, '&quot;')}" style="width:100%;margin-top:6px;padding:11px 12px;border:1px solid #ddd6c8;border-radius:10px;font-size:14px;box-sizing:border-box;background:#fff"></label>
          <label style="flex:1;font-size:13px;color:#6f6a5e">深度模型（Astra）
            <input id="gc-astra" value="${cfg.astra.replace(/"/g, '&quot;')}" style="width:100%;margin-top:6px;padding:11px 12px;border:1px solid #ddd6c8;border-radius:10px;font-size:14px;box-sizing:border-box;background:#fff"></label>
        </div>
        <div id="gc-msg" style="font-size:13px;min-height:20px;margin-bottom:12px;color:#6f6a5e"></div>
        <div style="display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap">
          <button id="gc-clear" style="padding:10px 16px;border:1px solid #ddd6c8;border-radius:999px;background:transparent;cursor:pointer">清除 Key</button>
          <button id="gc-test" style="padding:10px 16px;border:1px solid #ddd6c8;border-radius:999px;background:transparent;cursor:pointer">测试连接</button>
          <button id="gc-cancel" style="padding:10px 16px;border:1px solid #ddd6c8;border-radius:999px;background:transparent;cursor:pointer">取消</button>
          <button id="gc-save" style="padding:10px 20px;border:none;border-radius:999px;background:#2f5fd0;color:#fff;cursor:pointer">保存</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    const $ = id => overlay.querySelector(id);
    const msg = t => { $('#gc-msg').textContent = t; };
    const readForm = () => ({
      base: $('#gc-base').value.trim() || DEFAULTS.base,
      key: $('#gc-key').value.trim() || loadCfg().key,
      sol: $('#gc-sol').value.trim() || DEFAULTS.sol,
      astra: $('#gc-astra').value.trim() || DEFAULTS.astra
    });
    overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); });
    $('#gc-cancel').onclick = () => overlay.remove();
    $('#gc-clear').onclick = () => { saveCfg({ ...readForm(), key: '' }); msg('已清除 API Key，回到演示模式。'); };
    $('#gc-save').onclick = () => {
      const next = readForm();
      if (!next.key) { msg('请先填写 API Key。'); return; }
      saveCfg(next); overlay.remove();
    };
    $('#gc-test').onclick = async () => {
      const next = readForm();
      if (!next.key) { msg('请先填写 API Key。'); return; }
      msg('正在测试连接…');
      try {
        const res = await fetch(endpoint('api/models'), {
          method: 'POST',
          headers: { 'x-model-key': next.key, 'x-model-base': next.base }
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.error || '连接失败');
        const has = [next.sol, next.astra].filter(m => data.models?.includes(m));
        msg('连接成功，服务返回 ' + (data.models?.length || 0) + ' 个模型' + (has.length ? '，包含 ' + has.join('、') : '（未在列表中看到所填模型名，请核对）') + '。');
      } catch (e) { msg(e.message); }
    };
  }

  document.addEventListener('click', e => {
    if (e.target.closest('[data-action="settings"]') || e.target.closest('.mock-label')) {
      e.preventDefault(); e.stopPropagation(); openSettings();
    }
  }, true);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setLabel);
  else setLabel();
})();
