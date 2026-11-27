import {
  db,
  getSettings,
  setSetting,
  isAuthed,
  adminExists,
  createAdmin,
  verifyAdmin,
  createSession,
  hashPassword,
  readCookie,
} from './db.js';

const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...headers },
  });

const TABLES = {
  heroes: ['image', 'alt', 'heading', 'description', 'primary_label', 'primary_href', 'secondary_label', 'secondary_href', 'sort'],
  milestones: ['year', 'title', 'description', 'image', 'sort'],
  ministries: ['slug', 'name', 'tagline', 'image', 'summary', 'intro', 'vision', 'objectives', 'activities', 'leaders', 'schedule', 'contact', 'sort'],
  services: ['slug', 'name', 'subtitle', 'image', 'summary', 'description', 'day', 'time', 'venue', 'notes', 'sort'],
  events: ['title', 'starts_at', 'ends_at', 'image', 'description', 'venue', 'category', 'published', 'sort'],
  leaders: ['name', 'title', 'image', 'bio', 'responsibilities', 'sort'],
  beliefs: ['title', 'body', 'sort'],
  values_list: ['title', 'body', 'sort'],
  gallery: ['image', 'caption', 'category'],
};

const SLUG_TABLES = new Set(['ministries', 'services']);

function tidy(table, body) {
  const cols = TABLES[table];
  const out = {};
  for (const c of cols) {
    if (!(c in body)) continue;
    let v = body[c];
    if (c === 'published') v = v ? 1 : 0;
    if (c === 'sort') v = Number.isFinite(Number(v)) ? Number(v) : 0;
    out[c] = v === null || v === undefined ? '' : v;
  }
  if (SLUG_TABLES.has(table) && !out.slug && body.name) {
    out.slug = String(body.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
  return out;
}

export async function handleAdminApi(request, env, path) {
  const d = await db(env);
  const method = request.method;

  if (path === '/api/admin/status' && method === 'GET') {
    return json({ exists: await adminExists(d), authed: await isAuthed(request, env) });
  }

  if (path === '/api/admin/setup' && method === 'POST') {
    if (await adminExists(d)) return json({ ok: false, error: 'An administrator password already exists.' }, 403);
    const { password } = await request.json().catch(() => ({}));
    if (typeof password !== 'string' || password.length < 10) {
      return json({ ok: false, error: 'Use at least 10 characters for the administrator password.' }, 400);
    }
    await createAdmin(d, password);
    const token = await createSession(d);
    return json({ ok: true }, 200, { 'set-cookie': cookie(token) });
  }

  if (path === '/api/admin/login' && method === 'POST') {
    const { password } = await request.json().catch(() => ({}));
    if (!(await verifyAdmin(d, String(password || '')))) {
      await new Promise((r) => setTimeout(r, 400));
      return json({ ok: false, error: 'That password is not correct.' }, 401);
    }
    const token = await createSession(d);
    return json({ ok: true }, 200, { 'set-cookie': cookie(token) });
  }

  if (path === '/api/admin/logout' && method === 'POST') {
    const token = readCookie(request, 'jgc_session');
    if (token) await d.prepare('DELETE FROM sessions WHERE token=?').bind(token).run();
    return json({ ok: true }, 200, { 'set-cookie': 'jgc_session=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax; Secure' });
  }

  if (path === '/api/admin/change-password' && method === 'POST') {
    if (!(await isAuthed(request, env))) return json({ ok: false, error: 'Sign in first.' }, 401);
    const { current, next } = await request.json().catch(() => ({}));
    if (!(await verifyAdmin(d, String(current || '')))) return json({ ok: false, error: 'Current password is not correct.' }, 401);
    if (typeof next !== 'string' || next.length < 10) return json({ ok: false, error: 'New password must be at least 10 characters.' }, 400);
    const { hash, salt } = await hashPassword(next);
    await setSetting(d, 'admin_hash', hash);
    await setSetting(d, 'admin_salt', salt);
    await d.prepare('DELETE FROM sessions').run();
    const token = await createSession(d);
    return json({ ok: true }, 200, { 'set-cookie': cookie(token) });
  }

  if (!(await isAuthed(request, env))) {
    return json({ ok: false, error: 'Not authorised.', redirect: '/admin' }, 401);
  }

  // ---- settings
  if (path === '/api/admin/settings' && method === 'GET') {
    return json({ ok: true, settings: await getSettings(d) });
  }
  if (path === '/api/admin/settings' && method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const allowed = Object.keys(body).filter((k) => !['admin_hash', 'admin_salt', 'seeded'].includes(k));
    for (const k of allowed) await setSetting(d, k, body[k]);
    return json({ ok: true, message: 'Site settings saved.' });
  }

  // ---- table CRUD
  const m = path.match(/^\/api\/admin\/(heroes|milestones|ministries|services|events|leaders|beliefs|values|gallery)(?:\/(\d+))?$/);
  if (m) {
    const table = m[1];
    const id = m[2] ? Number(m[2]) : null;
    const target = table === 'values' ? 'values_list' : table;

    if (method === 'GET') {
      const rows = await d.prepare(`SELECT * FROM ${target} ORDER BY ${table === 'events' ? 'starts_at' : 'sort, id'}`).all();
      return json({ ok: true, items: rows.results });
    }

    if (method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const row = tidy(table, body);
      if (!Object.keys(row).length) return json({ ok: false, error: 'Nothing to save.' }, 400);
      if ((table === 'ministries' || table === 'services') && !row.slug) {
        const dup = await d.prepare(`SELECT id FROM ${target} WHERE name=?`).bind(row.name || '').first();
        row.slug = (row.name || 'item').toLowerCase().replace(/[^a-z0-9]+/g, '-') + (dup ? '-' + Date.now().toString().slice(-4) : '');
      }
      const cols = Object.keys(row);
      try {
        const res = await d
          .prepare(`INSERT INTO ${target} (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`)
          .bind(...cols.map((c) => row[c]))
          .run();
        return json({ ok: true, id: res.meta.last_row_id, message: 'Created.' });
      } catch (e) {
        return json({ ok: false, error: String(e.message || e).includes('UNIQUE') ? 'That slug is already in use — choose another.' : 'Could not save the record.' }, 400);
      }
    }

    if (method === 'PUT' && id) {
      const body = await request.json().catch(() => ({}));
      const row = tidy(table, body);
      const cols = Object.keys(row);
      if (!cols.length) return json({ ok: false, error: 'Nothing to update.' }, 400);
      try {
        await d
          .prepare(`UPDATE ${target} SET ${cols.map((c) => `${c}=?`).join(',')} WHERE id=?`)
          .bind(...cols.map((c) => row[c]), id)
          .run();
        return json({ ok: true, message: 'Saved.' });
      } catch (e) {
        return json({ ok: false, error: 'Could not update: ' + String(e.message || e).slice(0, 120) }, 400);
      }
    }

    if (method === 'DELETE' && id) {
      await d.prepare(`DELETE FROM ${target} WHERE id=?`).bind(id).run();
      return json({ ok: true, message: 'Deleted.' });
    }
  }

  // ---- reorder
  if (path === '/api/admin/reorder' && method === 'POST') {
    const { table, order } = await request.json().catch(() => ({}));
    const target = table === 'values' ? 'values_list' : table;
    if (!TABLES[table] || !Array.isArray(order)) return json({ ok: false, error: 'Bad reorder request.' }, 400);
    for (const [i, id] of order.entries()) {
      await d.prepare(`UPDATE ${target} SET sort=? WHERE id=?`).bind(i + 1, id).run();
    }
    return json({ ok: true });
  }

  // ---- enquiries
  if (path === '/api/admin/enquiries' && method === 'GET') {
    const rows = await d.prepare('SELECT * FROM enquiries ORDER BY id DESC LIMIT 300').all();
    return json({ ok: true, items: rows.results });
  }
  if (path === '/api/admin/enquiries' && method === 'DELETE') {
    await d.prepare('DELETE FROM enquiries').run();
    return json({ ok: true, message: 'All enquiries cleared.' });
  }
  const em = path.match(/^\/api\/admin\/enquiries\/(\d+)$/);
  if (em && method === 'PUT') {
    const body = await request.json().catch(() => ({}));
    await d.prepare('UPDATE enquiries SET status=? WHERE id=?').bind(String(body.status || 'New'), Number(em[1])).run();
    return json({ ok: true, message: 'Enquiry updated.' });
  }
  if (em && method === 'DELETE') {
    await d.prepare('DELETE FROM enquiries WHERE id=?').bind(Number(em[1])).run();
    return json({ ok: true, message: 'Enquiry deleted.' });
  }

  return json({ ok: false, error: 'Unknown endpoint.' }, 404);
}

function cookie(token) {
  return `jgc_session=${token}; HttpOnly; Path=/; SameSite=Lax; Secure; Max-Age=${12 * 3600}`;
}
