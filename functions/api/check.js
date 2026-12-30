// Path in the repository: functions/api/check.js
// Usage: /api/check?domain=example.com
export async function onRequestGet({ request, env }) {
  const domain = (new URL(request.url).searchParams.get('domain') || '').trim().toLowerCase();
  if (!/^[a-z0-9-]{1,63}(\.[a-z]{2,24}){1,2}$/.test(domain)) return reply({ error: 'Invalid domain' }, 400);
  if (!env.DYNADOT_KEY) return reply({ error: 'DYNADOT_KEY is not set' }, 500);

  const path = `/restful/v2/domains/${domain}/search?show_price=true&currency=USD`;
  const id = crypto.randomUUID();
  const headers = { Accept: 'application/json', Authorization: `Bearer ${env.DYNADOT_KEY}`, 'X-Request-ID': id };

  if (env.DYNADOT_SECRET) {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', enc.encode(env.DYNADOT_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const sig = await crypto.subtle.sign('HMAC', key, enc.encode(`${env.DYNADOT_KEY}\n${path}\n${id}\n`));
    headers['X-Signature'] = btoa(String.fromCharCode(...new Uint8Array(sig)));
  }

  try {
    const res = await fetch('https://api.dynadot.com' + path, { headers });
    return reply(await res.text(), res.status, res.ok ? 300 : 0);
  } catch {
    return reply({ error: 'Could not reach Dynadot' }, 502);
  }
}

function reply(body, status, maxAge = 0) {
  return new Response(typeof body === 'string' ? body : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': maxAge ? `public, max-age=${maxAge}` : 'no-store' }
  });
}
