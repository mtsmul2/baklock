const { put } = require('@vercel/blob');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  const email = String((body && body.email) || '').trim().toLowerCase();
  const bike = String((body && body.bike) || '').trim().slice(0, 100);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Vul een geldig e-mailadres in.' });
  if (!process.env.BLOB_READ_WRITE_TOKEN) return res.status(500).json({ error: 'Wachtlijst is nog niet geconfigureerd.' });
  const record = { email, bike, at: new Date().toISOString(), ua: req.headers['user-agent'] || '' };
  const safe = email.replace(/[^a-z0-9@._-]/g, '_');
  await put(`waitlist/${Date.now()}-${safe}.json`, JSON.stringify(record), { access: 'private', addRandomSuffix: true, contentType: 'application/json' });
  return res.status(200).json({ ok: true });
};
