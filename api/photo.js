// GET /photos/<id>-<size>.jpg: product photos uploaded in the admin panel.
import { api, HttpError, query, T } from '../lib/db.js';

export default api(async request => {
  const [, id, size] = (new URL(request.url).searchParams.get('file') || '').match(/^([0-9a-f]{16})-(400|900)\.jpg$/) || [];
  const [photo] = id ? await query(`select data from ${T.photos} where id = $1 and size = $2`, [id, +size]) : [];
  if (!photo) throw new HttpError(404, 'Photo not found.');
  return new Response(photo.data, { headers: { 'Content-Type': 'image/jpeg', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable' } });
});
