// Relais serveur : garde la clé secrète (variable d'environnement BRAWL_API_KEY)
// et appelle l'API Brawl Stars via le proxy RoyaleAPI.
module.exports = async (req, res) => {
  const key = process.env.BRAWL_API_KEY;
  if (!key) return res.status(500).json({ error: 'BRAWL_API_KEY manquante sur le serveur' });

  const p = String(req.query.p || '');
  if (!/^\/(players|clubs|brawlers)(\/[A-Za-z0-9%]+){0,2}$/.test(p)) {
    return res.status(400).json({ error: 'chemin invalide' });
  }
  try {
    const r = await fetch('https://bsproxy.royaleapi.dev/v1' + p, {
      headers: { Authorization: 'Bearer ' + key, Accept: 'application/json' }
    });
    const body = await r.text();
    // cache 30 s : évite de saturer la limite de requêtes de la clé
    if (r.ok) res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60');
    res.setHeader('Content-Type', 'application/json');
    res.status(r.status).send(body);
  } catch (e) {
    res.status(502).json({ error: 'upstream' });
  }
};
