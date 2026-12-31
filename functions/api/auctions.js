// Path in the repository: functions/api/auctions.js
// Temporary test: does this key have access to open auctions?
export async function onRequestGet({ env }) {
  if (!env.DYNADOT_KEY) return new Response('DYNADOT_KEY is not set', { status: 500 });
  const q = new URLSearchParams({
    key: env.DYNADOT_KEY,
    command: 'get_open_auctions',
    currency: 'usd',
    type: 'expired',
    page_index: '1',
    count_per_page: '20'
  });
  try {
    const res = await fetch('https://api.dynadot.com/api3.json?' + q);
    const text = (await res.text()).split(env.DYNADOT_KEY).join('[hidden]');
    return new Response(`HTTP ${res.status}\n${text.slice(0, 3000)}`, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=300' }
    });
  } catch {
    return new Response('Could not reach Dynadot', { status: 502 });
  }
}
