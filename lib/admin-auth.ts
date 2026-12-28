import crypto from 'crypto';
import type { NextRequest } from 'next/server';

export const ADMIN_COOKIE = 'ash_admin';
export const ADMIN_ACTIVE_COOKIE = 'ash_admin_active';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24h

const MAX_ATTEMPTS = 5;
const LOCK_MS = 15 * 60 * 1000; // 15 min
const attempts = new Map<string, { count: number; lockUntil: number }>();

function getSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (!secret) throw new Error('Admin sessions are not configured');
  return secret;
}

function sign(payload: string): string {
  return crypto.createHmac('sha256', getSecret()).update(payload).digest('hex');
}

function safeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'hex');
  const bufB = Buffer.from(b, 'hex');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/** Issue a signed, expiring session token (stateless — no server-side storage needed). */
export function createSessionToken(): string {
  const expires = Date.now() + SESSION_TTL_MS;
  const payload = String(expires);
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined | null): boolean {
  if (!token || !process.env.ADMIN_SESSION_SECRET?.trim() || !/^\d{13}\.[a-f0-9]{64}$/.test(token)) return false;
  const dot = token.indexOf('.');
  if (dot === -1) return false;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  if (!payload || !sig) return false;
  if (!safeEqualHex(sig, sign(payload))) return false;
  const expires = Number(payload);
  return Number.isFinite(expires) && Date.now() < expires;
}

/** Constant-time password comparison against allowed passwords. */
export function checkPassword(input: string): boolean {
  const expected = process.env.ADMIN_PASSWORD?.trim();
  if (!expected || !process.env.ADMIN_SESSION_SECRET?.trim()) return false;
  const digest = (value: string) => crypto.createHash('sha256').update(value).digest();
  return crypto.timingSafeEqual(digest(input), digest(expected));
}

import { Redis } from '@upstash/redis';


const redisUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = redisUrl && redisToken ? new Redis({ url: redisUrl, token: redisToken }) : null;

/** Distributed per-IP brute-force lockout for login with in-memory fallback. */
export async function isLoginLocked(ip: string): Promise<boolean> {
  const memRec = attempts.get(ip);
  if (memRec && Date.now() < memRec.lockUntil) return true;

  if (redis) {
    try {
      const locked = await redis.get<number>(`ratelimit:login:lock:${ip}`);
      if (locked) return true;
    } catch {
      // fallback to memory
    }
  }
  return false;
}

export async function recordLoginFailure(ip: string): Promise<void> {
  // In-memory record
  const rec = attempts.get(ip) ?? { count: 0, lockUntil: 0 };
  rec.count += 1;
  if (rec.count >= MAX_ATTEMPTS) {
    rec.lockUntil = Date.now() + LOCK_MS;
    rec.count = 0;
  }
  attempts.set(ip, rec);

  // Redis distributed record
  if (redis) {
    try {
      const failKey = `ratelimit:login:fail:${ip}`;
      const fails = await redis.incr(failKey);
      if (fails === 1) {
        await redis.expire(failKey, 900); // 15 min window
      }
      if (fails >= MAX_ATTEMPTS) {
        await redis.set(`ratelimit:login:lock:${ip}`, 1, { ex: 900 });
        await redis.del(failKey);
      }
    } catch {
      // ignore redis errors
    }
  }
}

export async function recordLoginSuccess(ip: string): Promise<void> {
  attempts.delete(ip);
  if (redis) {
    try {
      await Promise.all([
        redis.del(`ratelimit:login:fail:${ip}`),
        redis.del(`ratelimit:login:lock:${ip}`),
      ]);
    } catch {
      // ignore
    }
  }
}

export function requestIp(req: NextRequest): string {
  return (
    req.headers.get('x-vercel-ip') ??
    req.headers.get('cf-connecting-ip') ??
    req.headers.get('x-real-ip') ??
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    'unknown'
  );
}

/** Verify the admin session cookie on an incoming request. Use in every protected route handler. */
export function isAdminRequest(req: NextRequest): boolean {
  return verifySessionToken(req.cookies.get(ADMIN_COOKIE)?.value);
}

/**
 * The admin panel lives at a secret, non-guessable path instead of the
 * well-known "/admin". This checks a URL segment against that secret
 * (constant-time, since it's effectively a second credential). Any
 * mismatch must be treated as if the route doesn't exist (404), not 401 —
 * a 401 would confirm to a scanner that something lives at that path.
 */
export function isPanelSegment(segment: string | undefined): boolean {
  if (!segment) return false;
  const configured = process.env.ADMIN_PANEL_PATH?.trim();
  if (!configured) return false;
  const a = Buffer.from(segment);
  const b = Buffer.from(configured);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
