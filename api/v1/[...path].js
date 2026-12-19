// Relais serveur : garde la clé secrète et appelle l'API Brawl Stars via le proxy RoyaleAPI.
// La clé est lue dans la variable d'environnement BRAWL_API_KEY (jamais dans le code).
const ALLOWED = ['players', 'clubs', 'brawlers'];

module.exports = async (req, res) => {
  const key = process.env.BRAWL_API_KEY;
  if (!key) return res.status(500).json({ error: 'BRAWL_API_KEY manquante sur le serveur' });

  const seg = [].concat(req.query.path || []);
  if (!ALLOWED.includes(seg[0]) || seg.length > 3 || seg.some(x => x.length > 40)) {
    return res.status(404).json({ error: 'not found' });
  }
  const url = 'https://bsproxy.royaleapi.dev/v1/' + seg.map(encodeURIComponent).join('/');
  try {
    const r = await fetch(url, { headers: { Authorization: 'Bearer ' + key, Accept: 'application/json' } });
    const body = await r.text();
    // cache 30 s côté Vercel : évite de saturer la limite de requêtes quand beaucoup de monde se connecte
    if (r.ok) res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60');
    res.setHeader('Content-Type', 'application/json');
    res.status(r.status).send(body);
  } catch (e) {
    res.status(502).json({ error: 'upstream' });
  }
};
