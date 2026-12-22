import crypto from 'node:crypto';
import { getStore } from '@netlify/blobs';

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

function hashCode(raw) {
  const normalized = String(raw || '')
    .trim()
    .toLowerCase();
  if (normalized.length < 4 || normalized.length > 80) {
    return null;
  }
  return crypto.createHash('sha256').update(`nclex-nexus:${normalized}`).digest('hex');
}

export default async function handler(req) {
  try {
    const store = getStore('nclex-rn-progress');

    if (req.method === 'GET') {
      const url = new URL(req.url);
      const key = hashCode(url.searchParams.get('code'));
      if (!key) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Sync code must be at least 4 characters.' }),
          { status: 400, headers: JSON_HEADERS }
        );
      }

      const data = await store.get(key, { type: 'json' });
      return new Response(JSON.stringify({ ok: true, data: data || null }), {
        status: 200,
        headers: JSON_HEADERS,
      });
    }

    if (req.method === 'POST') {
      const body = await req.json();
      const key = hashCode(body?.code);
      if (!key) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Sync code must be at least 4 characters.' }),
          { status: 400, headers: JSON_HEADERS }
        );
      }

      const payload = body?.data;
      if (!payload || typeof payload !== 'object') {
        return new Response(
          JSON.stringify({ ok: false, error: 'Missing progress payload.' }),
          { status: 400, headers: JSON_HEADERS }
        );
      }

      const savedAt = Date.now();
      await store.setJSON(key, { ...payload, savedAt });

      return new Response(JSON.stringify({ ok: true, savedAt }), {
        status: 200,
        headers: JSON_HEADERS,
      });
    }

    return new Response(JSON.stringify({ ok: false, error: 'Method not allowed' }), {
      status: 405,
      headers: JSON_HEADERS,
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ ok: false, error: err?.message || 'Cloud sync failed' }),
      { status: 500, headers: JSON_HEADERS }
    );
  }
}
