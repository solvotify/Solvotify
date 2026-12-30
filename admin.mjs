import { createHash, timingSafeEqual } from 'node:crypto';
import { escape } from './views.mjs';
import { listInquiries } from './inquiry-storage.mjs';

const digest = value => createHash('sha256').update(value).digest();

export async function showAdmin(request, response, url, render) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password || password.length < 20) {
    render(503, '<p>The admin panel needs an administrator password in the server settings.</p>');
    return;
  }

  const token = request.headers.authorization?.match(/^Basic ([A-Za-z0-9+/=]+)$/i)?.[1] || '';
  const supplied = Buffer.from(token, 'base64');
  const expected = 'admin:' + password;
  if (!timingSafeEqual(digest(supplied), digest(expected))) {
    response.setHeader('WWW-Authenticate', 'Basic realm="Solvotify Admin", charset="UTF-8"');
    render(401, '<p>Sign in to view project inquiries.</p>');
    return;
  }

  const requestedPage = Number(url.searchParams.get('page') || 1);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 && requestedPage <= 10000 ? requestedPage : 1;
  try {
    const batch = await listInquiries((page - 1) * 50, 51);
    const rows = batch.slice(0, 50);
    const cards = rows.map(row => `<article class="admin-inquiry">
      <h2>${escape(row.name)}</h2>
      <p>${escape(row.email)} · ${escape(row.service_interest)}</p>
      <time datetime="${escape(row.received_at)}">${escape(new Date(row.received_at).toLocaleString('en-GB', { timeZone: 'UTC', timeZoneName: 'short' }))}</time>
      <p class="admin-brief">${escape(row.brief)}</p>
    </article>`).join('');
    render(200, `<p>Showing the newest project briefs first.</p>
      <div class="admin-inquiries">${cards || '<p>No inquiries on this page.</p>'}</div>
      <nav class="directory-actions" aria-label="Inquiry pages">
        ${page > 1 ? `<a class="text-link" href="/admin?page=${page - 1}">Previous</a>` : ''}
        ${batch.length > 50 && page < 10000 ? `<a class="text-link" href="/admin?page=${page + 1}">Next</a>` : ''}
      </nav>`);
  } catch (error) {
    console.error('Unable to load admin inquiries:', error.code || error.name);
    render(503, '<p>Inquiries are temporarily unavailable. Check the Supabase configuration and try again.</p>');
  }
}
