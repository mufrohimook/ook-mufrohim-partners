const { requireConfig, supabase } = require('../lib/supabase-server');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).setHeader('Allow', 'GET').json({ error: 'Method not allowed.' });
  if (!requireConfig(res)) return;
  const response = await supabase('/rest/v1/insights?select=slug,title,description,author_name,published_at,updated_at&status=eq.published&order=published_at.desc');
  if (!response.ok) return res.status(response.status).json({ error: 'Could not load published insights.' });
  return res.status(200).json(await response.json());
};
