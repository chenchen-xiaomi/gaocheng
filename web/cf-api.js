'use strict';
/* Cloudflare live-model bridge.
 * Loaded after app.js. On Cloudflare Pages, /api/health reports whether the
 * server-side secrets are configured; when they are, generation goes through
 * /api/generate (key stays on the server) and the owner enters the access
 * code once per browser. Everywhere else (GitHub Pages, local file) the
 * health check fails and the built-in demo generator is used unchanged. */
(() => {
  const api = window.GaochengAPI;
  if (!api || typeof api.generate !== 'function') return;
  const demoGenerate = api.generate.bind(api);
  const endpoint = name => new URL(name, window.location.href).toString();
  const CODE_KEY = 'gaocheng-access-code';
  let live = false;

  function setLabel() {
    const label = document.querySelector('.mock-label');
    if (!label) return;
    label.textContent = live ? '真实模型' : '演示模式';
    label.title = live
      ? '正文由服务端模型生成，密钥不进入浏览器'
      : '当前为演示草稿；在 Cloudflare 配置密钥后自动切换为真实模型';
  }

  async function checkHealth() {
    try {
      const res = await fetch(endpoint('api/health'), { headers: { Accept: 'application/json' } });
      if (!res.ok) return;
      const data = await res.json();
      live = data?.live === true;
      api.mode = live ? 'live' : 'mock';
    } catch { /* static hosting without functions: stay in demo mode */ }
    setLabel();
  }

  function askCode() {
    const code = window.prompt('请输入稿成访问码（部署时在 Cloudflare 设置的 GAOCHENG_ACCESS_CODE）。只保存在本浏览器。');
    if (code && code.trim()) {
      try { localStorage.setItem(CODE_KEY, code.trim()); } catch { /* private mode */ }
      return code.trim();
    }
    return '';
  }

  async function liveGenerate(input, options, retried) {
    let code = '';
    try { code = localStorage.getItem(CODE_KEY) || ''; } catch { /* private mode */ }
    if (!code) code = askCode();
    if (!code) throw new Error('未输入访问码，已保留原稿。');
    const res = await fetch(endpoint('api/generate'), {
      method: 'POST',
      signal: options?.signal,
      headers: { 'Content-Type': 'application/json', 'x-gaocheng-code': code },
      body: JSON.stringify(input)
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && !retried) {
      try { localStorage.removeItem(CODE_KEY); } catch { /* private mode */ }
      return liveGenerate(input, options, true);
    }
    if (!res.ok) throw new Error(data?.error || `生成失败（HTTP ${res.status}），原稿已保留。`);
    return data;
  }

  api.generate = async (input, options) => (live ? liveGenerate(input, options, false) : demoGenerate(input, options));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', checkHealth);
  else checkHealth();
})();
