import { createHash } from 'crypto';
import type { NextApiRequest, NextApiResponse } from 'next';
import { countTry, withinLimits } from '@/lib/demoLimits';
import { errorSummary, UpstreamHttpError } from '@/lib/safeError';
import { LONGEST, LONGEST_SUBJECT } from '@/projects/mail/words';

/**
 * Sends one message from the email window to the site's owner, through Resend.
 * RESEND_API_KEY, MAIL_TO and MAIL_FROM come from the environment only. Nothing of a message, an address
 * or the service's own answer is logged or returned.
 */
export const config = { api: { bodyParser: { sizeLimit: '64kb' } } };

/** Resend's free plan sends 100 a day: a few are kept back. */
const LIMITS = { perMinute: 6, perDay: 10, everybodyPerDay: 90 };
const SENDER = 'onboarding@resend.dev';
const ADDRESS = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:".]{2,}$/;
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u001f\u007f\u0085\u2028\u2029]/;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).setHeader('Allow', 'POST').json({ error: 'Method not allowed' });
  if (!withinLimits(req, res, 'mail', LIMITS)) return;

  const key = process.env.RESEND_API_KEY;
  const to = process.env.MAIL_TO;
  if (!key || !to) return res.status(503).json({ error: 'not set up' });

  const { from, subject = '', text, website } = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
  // the hidden field: only a robot fills it in. It is told so, in case a browser did it for a person
  if (website) return res.status(422).json({ error: 'refused' });
  if (typeof from !== 'string' || from.length > 254 || CONTROL.test(from) || !ADDRESS.test(from)) return res.status(400).json({ error: 'address' });
  if (typeof subject !== 'string' || subject.length > LONGEST_SUBJECT || CONTROL.test(subject)) return res.status(400).json({ error: 'subject' });
  if (typeof text !== 'string' || !text.trim() || text.length > LONGEST) return res.status(400).json({ error: 'text' });

  try {
    const answer = await fetch(`${process.env.RESEND_BASE_URL || 'https://api.resend.com'}/emails`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        // the same message sent again after a lost answer arrives once
        'Idempotency-Key': createHash('sha256').update(JSON.stringify([from, subject, text])).digest('hex'),
      },
      body: JSON.stringify({
        from: process.env.MAIL_FROM || SENDER,
        to: [to],
        reply_to: from,
        subject: subject.trim() || 'A message from your website',
        text: `${text}\n\nFrom: ${from}`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!answer.ok) throw new UpstreamHttpError('Mail', answer.status);
  } catch (error) {
    console.error('[mail] not sent', errorSummary(error));
    return res.status(502).json({ error: 'not sent' });
  }
  countTry(req, 'mail');
  return res.status(200).json({ sent: true });
}
