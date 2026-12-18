// GET /api/health — BYOK mode: users configure their own model API key in
// the browser settings; the server stores no key and needs no access code.
export async function onRequestGet() {
  return Response.json(
    { live: true, mode: 'byok' },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
