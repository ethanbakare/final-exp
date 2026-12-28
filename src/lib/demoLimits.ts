import type { NextApiRequest, NextApiResponse } from 'next';
import { clientIp, guardTokenRoute } from './tokenRouteGuard';

/** How many recordings (or receipts) one visitor can try in one demo in a day. */
export const TRIES_PER_DAY = 10;

/** The same for all visitors of one demo together, and the length of what they say. */
const TRIES_EVERYBODY = 300;
const SPEECH_SECONDS_EVERYBODY = 5 * 60 * 60;

/** About five minutes of speech as browsers record it, and just under what the host accepts. */
export const MAX_AUDIO_BYTES = 4_300_000;

export const BUSY_TEXT = 'That was a lot at once for this demo. Please try again in a minute.';
export const DAY_TEXT = 'This demo has reached its limit for today. Please come back tomorrow.';
export const TOO_LONG_TEXT = 'This recording is too long for the demo. Please keep it under five minutes.';

/**
 * Limits for the demo routes, on top of guardTokenRoute (own pages only, calls per visitor a minute).
 * A route calls `withinLimits` before its work, and `countTry` once the service has done its part: a
 * recording that is sent again after a failure counts once, and the texts made from it don't count.
 *
 * The counts, with the visitor's address as their key, live in memory only: one set per server
 * instance, gone when it stops. They keep a demo within reason, they are not an exact quota.
 */
export interface DemoLimits {
  perMinute?: number;
  perDay?: number;
  everybodyPerDay?: number;
}

const DAY = 24 * 60 * 60 * 1000;
const counts = new Map<string, { used: number; until: number }>();

const used = (key: string, now: number): number => {
  const entry = counts.get(key);
  return entry && entry.until > now ? entry.used : 0;
};

const add = (key: string, amount: number, now: number): void => {
  const entry = counts.get(key);
  if (entry && entry.until > now) entry.used += amount;
  else counts.set(key, { used: amount, until: (Math.floor(now / DAY) + 1) * DAY });
};

/** True when the route may go on. Otherwise the answer is already sent. */
export function withinLimits(
  req: NextApiRequest,
  res: NextApiResponse,
  demo: string,
  { perMinute = 12, perDay = TRIES_PER_DAY, everybodyPerDay = TRIES_EVERYBODY }: DemoLimits = {},
): boolean {
  const guarded = guardTokenRoute(req, res, {
    bucket: `demo:${demo}`,
    method: req.method === 'GET' ? 'GET' : 'POST',
    limit: perMinute,
    ownHost: true,
    tooMany: { error: 'limit', short: 'Too many at once, wait a minute', details: BUSY_TEXT, success: false },
  });
  if (!guarded) return false;

  const now = Date.now();
  if (
    used(`${demo}:from:${clientIp(req)}`, now) >= perDay ||
    used(`${demo}:all`, now) >= everybodyPerDay ||
    used(`${demo}:speech`, now) >= SPEECH_SECONDS_EVERYBODY
  ) {
    res.setHeader('Retry-After', String(Math.ceil((DAY - (now % DAY)) / 1000)));
    res.status(429).json({ error: 'limit', short: 'Demo limit reached, try tomorrow', details: DAY_TEXT, success: false });
    return false;
  }
  return true;
}

/** Count one try, with the length of the recording as the speech service measured it. */
export function countTry(req: NextApiRequest, demo: string, seconds?: number | null): void {
  const now = Date.now();
  add(`${demo}:from:${clientIp(req)}`, 1, now);
  add(`${demo}:all`, 1, now);
  if (seconds && seconds > 0) add(`${demo}:speech`, seconds, now);
  if (counts.size > 5000) counts.forEach((entry, key) => entry.until <= now && counts.delete(key));
}
