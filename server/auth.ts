import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import { loadDb } from './db.ts';
import type { AdminCredential } from './types.ts';

// Read SESSION_SECRET from env or generate an ephemeral per-process 256-bit key
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const revokedTokens = new Set<string>();

// Simple in-memory login rate limiter per IP
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

export function checkLoginRateLimit(ip: string): boolean {
  const now = Date.now();
  const existing = loginAttempts.get(ip);
  if (!existing || now > existing.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return true;
  }
  if (existing.count >= 15) {
    return false;
  }
  existing.count += 1;
  return true;
}

export function clearLoginRateLimit(ip: string): void {
  loginAttempts.delete(ip);
}

export function hashPassword(password: string): AdminCredential {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return {
    salt,
    hash,
    updatedAt: new Date().toISOString(),
  };
}

export function verifyScryptPassword(password: string, cred: AdminCredential): boolean {
  const derived = crypto.scryptSync(password, cred.salt, 64);
  const expected = Buffer.from(cred.hash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function verifyPasscodeAgainstEnv(password: string, envPasscode: string): boolean {
  const a = crypto.createHash('sha256').update(password).digest();
  const b = crypto.createHash('sha256').update(envPasscode).digest();
  return crypto.timingSafeEqual(a, b);
}

export function getAuthMode(): { configured: boolean; mode: 'env' | 'claimed' | 'unclaimed' } {
  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  if (envPasscode && envPasscode.length > 0) {
    return { configured: true, mode: 'env' };
  }
  const db = loadDb();
  if (db.adminCredential && db.adminCredential.hash) {
    return { configured: true, mode: 'claimed' };
  }
  return { configured: false, mode: 'unclaimed' };
}

interface TokenPayload {
  sub: 'mahyar-admin';
  jti: string;
  exp: number;
}

export function signAdminToken(): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const payload: TokenPayload = {
    sub: 'mahyar-admin',
    jti: crypto.randomUUID(),
    exp: expiresAt,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return { token: `${encoded}.${sig}`, expiresAt };
}

export function verifyAdminToken(token: string | undefined): TokenPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
    if (payload.sub !== 'mahyar-admin' || typeof payload.exp !== 'number') return null;
    if (Date.now() > payload.exp) return null;
    if (revokedTokens.has(payload.jti)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function revokeAdminToken(token: string | undefined): void {
  const payload = verifyAdminToken(token);
  if (payload?.jti) {
    revokedTokens.add(payload.jti);
  }
}

export function extractBearerToken(req: Request): string | undefined {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return undefined;
  return header.slice('Bearer '.length).trim();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  const payload = verifyAdminToken(token);
  if (!payload) {
    res.status(401).json({ error: 'دسترسی غیرمجاز. لطفاً مجدداً وارد پنل مدیریت شوید.' });
    return;
  }
  next();
}
