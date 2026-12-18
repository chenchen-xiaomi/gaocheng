// Cloudflare Pages Function: GET /api/health
// Reports only whether the two server-side secrets exist (never their values).
// Live generation requires BOTH:
//   JARVIS_API_KEY        - model provider key, stored as a CF secret
//   GAOCHENG_ACCESS_CODE  - owner-chosen access code, so a public URL cannot
//                           be used by strangers to spend the model quota.
export async function onRequestGet({ env }) {
  const modelKey = Boolean((env.JARVIS_API_KEY || '').trim());
  const accessCode = Boolean((env.GAOCHENG_ACCESS_CODE || '').trim());
  return Response.json(
    { live: modelKey && accessCode, configured: { modelKey, accessCode } },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
