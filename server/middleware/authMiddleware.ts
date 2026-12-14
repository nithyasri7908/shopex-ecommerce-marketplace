import type { NextFunction, Request, Response } from 'express';
import { ADMIN_BOOTSTRAP_EMAIL, adminAuth } from '../config/firebaseAdmin.ts';
import { marketplaceStore } from '../store/marketplaceStore.ts';

export interface AuthenticatedContext {
  uid: string;
  email: string;
  emailVerified: boolean;
  isAdmin: boolean;
}

export interface RequestWithAuth extends Request {
  authUser?: AuthenticatedContext;
  rawBody?: Buffer;
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return null;
  }
  const token = header.slice(7).trim();
  return token || null;
}

export async function optionalFirebaseAuth(
  req: RequestWithAuth,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const token = extractBearerToken(req);
  if (!token || !adminAuth) {
    next();
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const email = decoded.email ?? '';
    const emailVerified = Boolean(decoded.email_verified);
    req.authUser = {
      uid: decoded.uid,
      email,
      emailVerified,
      isAdmin: emailVerified && email.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL.toLowerCase(),
    };
  } catch {
    // Ignore invalid optional tokens on public endpoints
  }
  next();
}

export async function requireFirebaseAuth(
  req: RequestWithAuth,
  res: Response,
  next: NextFunction
): Promise<void> {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }

  if (!adminAuth) {
    res.status(503).json({ error: 'Authentication service is not configured.' });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const email = decoded.email ?? '';
    const emailVerified = Boolean(decoded.email_verified);
    req.authUser = {
      uid: decoded.uid,
      email,
      emailVerified,
      isAdmin: emailVerified && email.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL.toLowerCase(),
    };
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired authentication token.' });
  }
}

export async function requireAdmin(
  req: RequestWithAuth,
  res: Response,
  next: NextFunction
): Promise<void> {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Administrator credentials required.' });
    return;
  }

  // 1. Check server-issued in-memory Admin Bearer session token
  const adminSession = marketplaceStore.verifyAdminSession(token);
  if (adminSession) {
    req.authUser = {
      uid: 'admin-session',
      email: adminSession.email,
      emailVerified: true,
      isAdmin: true,
    };
    next();
    return;
  }

  // 2. Check verified Firebase Admin ID token
  if (adminAuth) {
    try {
      const decoded = await adminAuth.verifyIdToken(token);
      const email = (decoded.email ?? '').toLowerCase();
      const verified = Boolean(decoded.email_verified);
      if (verified && email === ADMIN_BOOTSTRAP_EMAIL.toLowerCase()) {
        req.authUser = {
          uid: decoded.uid,
          email,
          emailVerified: true,
          isAdmin: true,
        };
        next();
        return;
      }
      res.status(403).json({ error: 'Forbidden: administrator role required.' });
      return;
    } catch {
      res.status(401).json({ error: 'Invalid or expired administrator token.' });
      return;
    }
  }

  res.status(401).json({ error: 'Invalid administrator credentials.' });
}
