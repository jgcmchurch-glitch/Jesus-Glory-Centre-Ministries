import { isAuthed, db } from './db.js';

const MAX_BYTES = 2.6 * 1024 * 1024;
const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/avif': 'avif' };

export async function handleMedia(request, env, path) {
  const key = decodeURIComponent(path.slice('/media/'.length));
  if (!key || key.includes('..')) return new Response('Not found', { status: 404 });

  // Serve from KV
  const obj = await env.MEDIA.get(key, 'arrayBuffer');
  if (obj) {
    const meta = await env.MEDIA.get(key + '.meta');
    const type = meta ? JSON.parse(meta).type : guessType(key);
    return new Response(obj, {
      headers: {
        'content-type': type,
        'cache-control': 'public, max-age=31536000, immutable',
        'x-content-type-options': 'nosniff',
      },
    });
  }

  // Upload endpoint
  if (request.method === 'POST') {
    if (!(await isAuthed(request, env))) return new Response('Unauthorised', { status: 401 });
    const form = await request.formData().catch(() => null);
    if (!form) return new Response('Bad request', { status: 400 });
    const file = form.get('file');
    if (!(file instanceof File)) return new Response('No file', { status: 400 });
    if (!TYPES[file.type]) return Response.json({ ok: false, error: 'Please choose a JPG, PNG, WEBP, AVIF or GIF image.' }, { status: 400 });
    if (file.size > MAX_BYTES) return Response.json({ ok: false, error: 'That image is larger than 2.5 MB. Please resize it and try again.' }, { status: 400 });
    const buf = await file.arrayBuffer();
    const id = crypto.randomUUID().slice(0, 12);
    const name = `${id}.${TYPES[file.type]}`;
    await env.MEDIA.put(name, buf, { metadata: { type: file.type } });
    await env.MEDIA.put(name + '.meta', JSON.stringify({ type: file.type, original: file.name, size: file.size }));
    const d = await db(env);
    await d.prepare('INSERT INTO media_log (key, original, size, created_at) VALUES (?,?,?,datetime(\'now\'))').bind(name, file.name.slice(0, 160), file.size).run().catch(() => {});
    return Response.json({ ok: true, url: `/media/${name}`, size: file.size });
  }

  return new Response('Not found', { status: 404 });
}

function guessType(key) {
  const ext = key.split('.').pop().toLowerCase();
  return { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', avif: 'image/avif', svg: 'image/svg+xml' }[ext] || 'application/octet-stream';
}
