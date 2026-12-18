// POST /api/models — test the user's own model configuration.
// The browser sends its API key per request (x-model-key / x-model-base);
// nothing is stored server-side. We list the provider's models to verify.
function json(status, data) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
}

export function validBase(raw) {
  try {
    const url = new URL(String(raw || 'https://jarvisai.to/v1'));
    if (url.protocol !== 'https:') return null;
    const host = url.hostname.toLowerCase();
    if (host === 'localhost' || host.endsWith('.local') || /^\d+\.\d+\.\d+\.\d+$/.test(host) || host.includes(':')) return null;
    return url.origin + url.pathname.replace(/\/+$/, '');
  } catch { return null; }
}

export async function onRequestPost({ request }) {
  const apiKey = (request.headers.get('x-model-key') || '').trim();
  const base = validBase(request.headers.get('x-model-base'));
  if (!apiKey) return json(400, { error: '请先填写模型 API Key。' });
  if (!base) return json(400, { error: '模型接口地址不合法，需要 https:// 开头的公开地址。' });
  let upstream;
  try {
    upstream = await fetch(base + '/models', {
      headers: { Authorization: `Bearer ${apiKey}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(20000)
    });
  } catch (error) {
    return json(502, { error: '连接模型服务失败：' + String(error.message || error).slice(0, 200) });
  }
  const data = await upstream.json().catch(() => ({}));
  if (!upstream.ok) {
    return json(502, { error: `模型服务返回 ${upstream.status}：${String(data?.error?.message || data?.message || '请检查 API Key 与接口地址').slice(0, 300)}` });
  }
  const models = (Array.isArray(data?.data) ? data.data : []).map(m => m.id).filter(Boolean).slice(0, 100);
  return json(200, { ok: true, models });
}
