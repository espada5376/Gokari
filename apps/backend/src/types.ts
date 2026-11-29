import type { Role, SessionStage } from '@gokari/shared';

export interface SessionUser {
  id: string;
  username: string;
  fullName: string;
  role: Role;
  status: 'ACTIVE' | 'DISABLED';
  mfaEnabled: boolean;
  mustChangePassword: boolean;
}

export interface RequestContext {
  correlationId: string;
  ip: string | null;
  userAgent: string | null;
}

export interface AuditTarget {
  action: string;
  resourceType: string;
  resourceId?: string | null;
}

export type Actor =
  | { type: 'USER'; userId: string; label: string }
  | { type: 'ANONYMOUS'; label?: string | null }
  | { type: 'SYSTEM'; label?: string | null };

declare module 'express-session' {
  interface SessionData {
    userId?: string;
    stage?: SessionStage;
    csrfToken?: string;
    mfaVerified?: boolean;
    mfaFailures?: number;
  }
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      ctx: RequestContext;
      user?: SessionUser;
      auditTarget?: AuditTarget;
    }
  }
}
