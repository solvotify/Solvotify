import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createHmac, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { services, projects, posters, businessContact } from './content.mjs';
import { saveInquiry } from './inquiry-storage.mjs';
import { showAdmin } from './admin.mjs';
import {
  layout, home, servicesIndex, servicePage, workIndex, projectPage, postersPage,
  posterPage, aboutPage, inquiryPage, privacyPage,
} from './views.mjs';

const onWorker = process.env.SOLVOTIFY_WORKER === '1';
const root = onWorker ? '' : fileURLToPath(new URL('.', import.meta.url));
if (!onWorker) {
  try {
    process.loadEnvFile(join(root, '.env'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

const publicDirectory = join(root, 'public');
const serviceIds = new Set([...services.map(service => service.id), 'unsure']);
const configuredContactEmail = process.env.SOLVOTIFY_CONTACT_EMAIL?.trim() || '';
const host = process.env.HOST || '127.0.0.1';
export const port = onWorker ? 8080 : Number(process.env.PORT || '3000');
const emailPattern = /^[^\s@\0]+@[^\s@\0]+\.[^\s@\0]+$/u;
const contactEmail = emailPattern.test(configuredContactEmail) ? configuredContactEmail : businessContact.email;
const maximumBodyBytes = 64_000;
const inquiryIdPattern = /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;
const receiptPath = '/inquiry/received';
const receiptCookie = 'solvotify_inquiry_receipt';
const receiptLifetime = 300;
let receiptKey;

const assets = new Map([
  ['/styles.css', 'text/css; charset=utf-8'],
  ['/site.js', 'text/javascript; charset=utf-8'],
  ['/assets/solvotify-icon-transparent.png', 'image/png'],
  ['/assets/solvotify-logo-transparent.png', 'image/png'],
  ['/assets/raza-muhammad-founder.jpg', 'image/jpeg'],
  ['/assets/hero-chrome-ribbon.jpg', 'image/jpeg'],
  ['/assets/aerial-studio.jpg', 'image/jpeg'],
]);
for (const poster of posters) {
  assets.set(`/assets/posters/${poster.id}.jpg`, 'image/jpeg');
  assets.set(`/assets/posters/${poster.id}.png`, 'image/png');
}

function html(response, status, title, page, { method = 'GET', path = '' } = {}) {
  const contents = layout(title, page, { currentPath: path });
  response.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(method === 'HEAD' ? undefined : contents);
}

function showForm(response, path, { status = 200, values = {}, errors = {}, method = 'GET', inquiryId = randomUUID() } = {}) {
  const title = path === '/contact' ? 'Contact | Solvotify' : 'Project inquiry | Solvotify';
  html(response, status, title, inquiryPage({ path, values, errors, contactEmail, inquiryId }), { method, path });
}

function receiptSignature(value) {
  receiptKey ??= createHmac('sha256', process.env.SUPABASE_SECRET_KEY?.trim() || randomBytes(32))
    .update('solvotify:inquiry-receipt:v1').digest();
  return createHmac('sha256', receiptKey).update(value).digest('base64url');
}

function receiptHeader(inquiryId) {
  const expires = Math.floor(Date.now() / 1000) + receiptLifetime;
  const value = `${inquiryId}.${expires}`;
  return `${receiptCookie}=${value}.${receiptSignature(value)}; Path=${receiptPath}; Max-Age=${receiptLifetime}; SameSite=Lax; HttpOnly; Secure`;
}

function hasReceipt(request) {
  const token = request.headers.cookie?.split(';').map(part => part.trim())
    .find(part => part.startsWith(`${receiptCookie}=`))?.slice(receiptCookie.length + 1) || '';
  const [id, expires, signature, extra] = token.split('.');
  if (extra !== undefined || !inquiryIdPattern.test(id) || !/^\d+$/.test(expires) ||
      Number(expires) <= Date.now() / 1000 || !/^[\w-]{43}$/.test(signature)) return false;
  return timingSafeEqual(Buffer.from(signature), Buffer.from(receiptSignature(`${id}.${expires}`)));
}

function readForm(request) {
  return new Promise((resolveForm, rejectForm) => {
    const chunks = [];
    let bytes = 0;
    request.on('data', chunk => {
      bytes += chunk.length;
      if (bytes <= maximumBodyBytes) chunks.push(chunk);
      else rejectForm(new Error('Body limit exceeded'));
    });
    request.once('end', () => resolveForm(new URLSearchParams(Buffer.concat(chunks).toString('utf8'))));
    request.once('aborted', () => rejectForm(new Error('Request interrupted')));
    request.once('error', rejectForm);
  });
}

async function submitInquiry(request, response, path) {
  if (request.headers['sec-fetch-site'] === 'cross-site') {
    showForm(response, path, { status: 403, errors: { form: 'Open the project inquiry page and submit your brief there.' } });
    return;
  }
  if (request.headers['content-type']?.split(';')[0].trim() !== 'application/x-www-form-urlencoded') {
    showForm(response, path, { status: 415, errors: { form: 'Open the project inquiry page and submit your brief there.' } });
    return;
  }

  let form;
  try {
    form = await readForm(request);
  } catch {
    showForm(response, path, { status: 400, errors: { form: 'We couldn’t read the brief. Shorten it or reconnect and try again.' } });
    return;
  }

  const values = Object.fromEntries(['name', 'email', 'service', 'brief'].map(key => [key, (form.get(key) || '').trim()]));
  const formId = form.get('inquiry_id');
  const inquiryId = inquiryIdPattern.test(formId) ? formId.toLowerCase() : randomUUID();
  const errors = {};
  if (!values.name || values.name.length > 120 || values.name.includes('\0')) errors.name = 'Enter a valid name using up to 120 characters.';
  if (values.email.length > 254 || !emailPattern.test(values.email)) errors.email = 'Enter a valid email address.';
  if (!serviceIds.has(values.service)) errors.service = 'Select the service you’re interested in.';
  if (!values.brief || values.brief.length > 4000 || values.brief.includes('\0')) errors.brief = 'Enter a brief using up to 4,000 characters.';
  if (Object.keys(errors).length) {
    showForm(response, path, { status: 422, values, errors, inquiryId });
    return;
  }

  try {
    await saveInquiry({ id: inquiryId, ...values });
  } catch (error) {
    console.error('Unable to store project inquiry:', error.code || error.name);
    showForm(response, path, { status: 503, values, inquiryId, errors: { form: 'We couldn’t save your brief right now. Please try again in a moment.' } });
    return;
  }

  response.writeHead(303, { Location: receiptPath, 'Cache-Control': 'no-store', 'Set-Cookie': receiptHeader(inquiryId) });
  response.end();
}

async function serveAsset(path, method, response) {
  const filename = join(publicDirectory, path.slice(1));
  const metadata = await stat(filename);
  response.writeHead(200, {
    'Content-Type': assets.get(path),
    'Content-Length': metadata.size,
    'Cache-Control': 'public, max-age=3600',
  });
  if (method === 'HEAD') {
    response.end();
    return;
  }
  const file = createReadStream(filename);
  file.once('error', () => response.destroy());
  response.once('close', () => file.destroy());
  file.pipe(response);
}

const pages = new Map([
  ['/', ['Solvotify | Design, web and automation', home]],
  ['/services', ['Services | Solvotify', servicesIndex]],
  ['/work', ['Selected work | Solvotify', workIndex]],
  ['/posters', ['Campaign posters | Solvotify', postersPage]],
  ['/about', ['About | Solvotify', aboutPage]],
  ['/privacy', ['Inquiry privacy | Solvotify', privacyPage]],
  [receiptPath, ['Inquiry received | Solvotify', () => inquiryPage({ sent: true })]],
  ...services.map(service => [`/services/${service.id}`, [`${service.name} | Solvotify`, () => servicePage(service)]]),
  ...projects.map(project => [`/work/${project.id}`, [`${project.name} | Solvotify`, () => projectPage(project)]]),
  ...posters.map(poster => [`/posters/${poster.id}`, [`${poster.title} | Solvotify`, () => posterPage(poster)]]),
]);

const server = createServer(async (request, response) => {
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.setHeader('Content-Security-Policy', "default-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'");

  try {
    const url = new URL(request.url, 'http://localhost');
    const path = url.pathname.replace(/\/+$/, '') || '/';
    const method = request.method;
    const inquiryPath = path === '/inquiry' || path === '/contact';

    if (method === 'POST' && inquiryPath) {
      await submitInquiry(request, response, path);
      return;
    }
    if (method !== 'GET' && method !== 'HEAD') {
      response.writeHead(405, { Allow: inquiryPath ? 'GET, HEAD, POST' : 'GET, HEAD' });
      response.end();
      return;
    }
    if (!onWorker && assets.has(path)) {
      await serveAsset(path, method, response);
      return;
    }
    if (path === '/admin') {
      response.setHeader('X-Robots-Tag', 'noindex, nofollow');
      await showAdmin(request, response, url, (status, content) => {
        html(response, status, 'Admin | Solvotify', `<section class="section container detail-page"><div class="detail-heading"><h1>Project inquiries</h1></div>${content}</section>`, { method, path });
      });
      return;
    }
    if (inquiryPath) {
      const service = url.searchParams.get('service');
      showForm(response, path, { method, values: { service: serviceIds.has(service) ? service : '' } });
      return;
    }
    if (path === receiptPath && !hasReceipt(request)) {
      response.writeHead(303, { Location: '/inquiry', 'Cache-Control': 'no-store' });
      response.end();
      return;
    }
    const page = pages.get(path);
    if (page) {
      html(response, 200, page[0], page[1](), { method, path });
      return;
    }
    html(response, 404, 'Page not found | Solvotify', '<section class="section container detail-page"><div class="detail-heading"><h1>Page not found</h1><a class="button button--dark" href="/">Back to Solvotify</a></div></section>', { method });
  } catch (error) {
    console.error('Request failed:', error.code || error.name);
    if (response.headersSent) {
      response.destroy();
      return;
    }
    html(response, 500, 'Something went wrong | Solvotify', '<section class="section container detail-page"><div class="detail-heading"><h1>Something went wrong</h1><p>Please try again in a moment.</p><a class="button button--dark" href="/">Back to Solvotify</a></div></section>', { method: request.method });
  }
});

if (onWorker) {
  server.listen(port);
} else {
  server.listen(port, host, () => {
    console.log(`Solvotify is running at http://${host}:${server.address().port}`);
  });
}
