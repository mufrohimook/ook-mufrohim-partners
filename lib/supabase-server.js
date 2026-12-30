const base = () => (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const publishable = () => process.env.SUPABASE_PUBLISHABLE_KEY || '';
const secret = () => process.env.SUPABASE_SECRET_KEY || '';

function requireConfig(res) {
  if (!base() || !publishable() || !secret() || !process.env.SUPABASE_ADMIN_EMAIL) {
    res.status(503).json({ error: 'Server integration is not configured.' });
    return false;
  }
  return true;
}

async function supabase(path, { key = publishable(), token = key, ...options } = {}) {
  return fetch(`${base()}${path}`, {
    ...options,
    headers: { apikey: key, authorization: `Bearer ${token}`, 'content-type': 'application/json', ...(options.headers || {}) }
  });
}

async function requireAdmin(req, res) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!token) { res.status(401).json({ error: 'Sign in required.' }); return null; }
  const response = await supabase('/auth/v1/user', { token });
  if (!response.ok) { res.status(401).json({ error: 'Invalid session.' }); return null; }
  const user = await response.json();
  if (!user.email || user.email.toLowerCase() !== process.env.SUPABASE_ADMIN_EMAIL.toLowerCase()) {
    res.status(403).json({ error: 'Admin access required.' }); return null;
  }
  return user;
}

module.exports = { base, publishable, secret, requireConfig, supabase, requireAdmin };
