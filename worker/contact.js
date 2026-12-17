import { Resend } from 'resend';

const recipient = 'sanikaparate10@gmail.com';
const limits = { name: 100, email: 200, subject: 150, message: 1500 };
const emailPattern = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const bodyLimit = 12_000;

function json(status, body, headers = {}) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

export async function submitContact(request, env) {
  if (request.method !== 'POST') return json(405, { error: 'Method not allowed.' }, { Allow: 'POST' });
  if (request.headers.get('Origin') !== new URL(request.url).origin) {
    return json(403, { error: 'Submit this form from the portfolio page.' });
  }
  if (request.headers.get('Content-Type')?.split(';')[0].trim() !== 'application/json') {
    return json(415, { error: 'Invalid submission format.' });
  }

  let fields;
  try {
    if (Number(request.headers.get('Content-Length')) > bodyLimit) return json(413, { error: 'Message is too long.' });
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
    if (!value || value.length > limit) return json(400, { error: 'Complete all fields within their character limits.' });
    payload[field] = value;
  }
  if (!emailPattern.test(payload.email) || /[\r\n]/.test(payload.subject)) {
    return json(400, { error: 'Enter a valid email address and a single-line subject.' });
  }
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(fields.submissionId ?? '')) {
    return json(400, { error: 'Invalid submission. Please refresh and try again.' });
  }
  if (!env.RESEND_API_KEY || !env.CONTACT_FROM_EMAIL) {
    return json(503, { error: 'Email delivery is not configured yet. Please try again later.' });
  }

  const submittedAt = typeof fields.submittedAt === 'string' ? Date.parse(fields.submittedAt) : NaN;
  const age = Date.now() - submittedAt;
  if (!Number.isFinite(submittedAt) || age < -300_000 || age > 86_400_000) {
    return json(400, { error: 'The submission date is invalid. Please refresh and try again.' });
  }

  try {
    const resend = new Resend(env.RESEND_API_KEY);
    const date = new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'long', timeStyle: 'long', timeZone: 'Asia/Kolkata',
    }).format(submittedAt);
    const { data, error } = await resend.emails.send({
      from: env.CONTACT_FROM_EMAIL,
      to: [recipient],
      replyTo: payload.email,
      subject: `Portfolio Contact – ${payload.subject}`,
      text: [
        `Full name: ${payload.name}`,
        `Email address: ${payload.email}`,
        `Subject: ${payload.subject}`,
        `Submitted: ${date}`,
        '',
        'Message:',
        payload.message,
      ].join('\n'),
    }, {
      idempotencyKey: `portfolio-contact/${fields.submissionId}`,
      signal: AbortSignal.timeout(8000),
    });
    if (error || !data?.id) {
      return json(502, { error: 'The email service couldn’t send your message. Please try again.' });
    }
    return json(200, { sent: true });
  } catch {
    return json(502, { error: 'We couldn’t confirm that your message was sent. Please try again.' });
  }
}
