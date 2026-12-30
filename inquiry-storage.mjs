function inquiryConnection() {
  const projectUrl = new URL(process.env.SUPABASE_URL?.trim() || 'http://localhost');
  const secretKey = process.env.SUPABASE_SECRET_KEY?.trim();
  if (projectUrl.protocol !== 'https:' || projectUrl.username || projectUrl.password || !/^sb_secret_[\w-]+$/.test(secretKey || '')) {
    throw Object.assign(new Error('Supabase URL or server secret key is missing or invalid.'), { code: 'SUPABASE_CONFIGURATION' });
  }
  return { endpoint: new URL('/rest/v1/project_inquiries', projectUrl), secretKey };
}

export async function saveInquiry({ id, name, email, service, brief }) {
  const { endpoint, secretKey } = inquiryConnection();
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      apikey: secretKey,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({ id, name, email, service_interest: service, brief }),
    signal: AbortSignal.timeout(8000),
    redirect: 'error',
  });

  if (response.ok) return;

  // The primary key is the only unique constraint. An uncertain response can be retried with the same ID.
  if (response.status === 409) {
    const error = await response.json().catch(() => null);
    if (error?.code === '23505') return;
  } else {
    await response.body?.cancel();
  }

  throw Object.assign(new Error('Supabase rejected the inquiry insert.'), { code: `SUPABASE_HTTP_${response.status}` });
}

export async function listInquiries(offset, limit) {
  const { endpoint, secretKey } = inquiryConnection();
  endpoint.search = new URLSearchParams({
    select: 'id,received_at,name,email,service_interest,brief',
    order: 'received_at.desc,id.desc',
    offset: String(offset),
    limit: String(limit),
  });
  const response = await fetch(endpoint, {
    headers: { apikey: secretKey },
    signal: AbortSignal.timeout(8000),
    redirect: 'error',
  });
  if (response.ok) return response.json();
  await response.body?.cancel();
  throw Object.assign(new Error('Supabase rejected the inquiry read.'), { code: `SUPABASE_HTTP_${response.status}` });
}
