const limits = { name: 100, email: 200, subject: 150, message: 1500 };
const emailPattern = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const bodyLimit = 12_000;

function json(status, body, headers = {}) {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store', ...headers },
  });
}

export async function submitContact(request, env) {
  if (request.method !== 'POST') {
    return json(405, { error: 'Method not allowed.' }, { Allow: 'POST' });
  }

  if (request.headers.get('Origin') !== new URL(request.url).origin) {
    return json(403, { error: 'Submit this form from the portfolio page.' });
  }

  if (request.headers.get('Content-Type')?.split(';')[0].trim() !== 'application/json') {
    return json(415, { error: 'Invalid submission format.' });
  }

  let fields;

  try {
    if (Number(request.headers.get('Content-Length')) > bodyLimit) {
      return json(413, { error: 'Message is too long.' });
    }

    const reader = request.body.getReader();
    const decoder = new TextDecoder();
    let content = '';
    let length = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      length += value.byteLength;
      if (length > bodyLimit) {
        await reader.cancel();
        return json(413, { error: 'Message is too long.' });
      }

      content += decoder.decode(value, { stream: true });
    }

    fields = JSON.parse(content + decoder.decode());
  } catch {
    return json(400, { error: 'Invalid submission. Please check your entries.' });
  }

  if (!fields || typeof fields !== 'object' || Array.isArray(fields) || fields.website !== '') {
    return json(400, { error: 'This submission could not be accepted.' });
  }

  const payload = {};
  for (const [field, limit] of Object.entries(limits)) {
    const value = typeof fields[field] === 'string' ? fields[field].trim() : '';
    if (!value || value.length > limit) {
      return json(400, { error: 'Complete all fields within their character limits.' });
    }
    payload[field] = value;
  }

  if (!emailPattern.test(payload.email) || /[\r\n]/.test(payload.subject)) {
    return json(400, { error: 'Enter a valid email address and a single-line subject.' });
  }

  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(fields.submissionId ?? '')) {
    return json(400, { error: 'Invalid submission. Please refresh and try again.' });
  }

  const submittedAt = typeof fields.submittedAt === 'string' ? Date.parse(fields.submittedAt) : NaN;
  const age = Date.now() - submittedAt;
  if (!Number.isFinite(submittedAt) || age < -300_000 || age > 86_400_000) {
    return json(400, { error: 'The submission date is invalid. Please refresh and try again.' });
  }

  if (!env.CONTACT_SCRIPT_URL || !env.CONTACT_SECRET) {
    return json(503, { error: 'Email delivery is not configured yet. Please try again later.' });
  }

  try {
    const response = await fetch(env.CONTACT_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, secret: env.CONTACT_SECRET }),
      signal: AbortSignal.timeout(10_000),
    });

    const result = await response.json().catch(() => null);
    if (!response.ok || result?.ok !== true) {
      return json(502, { error: 'The email could not be sent. Please try again.' });
    }

    return json(200, { sent: true });
  } catch {
    return json(502, { error: 'We couldn’t confirm that your message was sent. Please try again.' });
  }
}
