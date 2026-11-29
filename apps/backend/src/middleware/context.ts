import { randomUUID } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

const SAFE_ID = /^[A-Za-z0-9-]{8,64}$/;

/** Identifiant de corrélation propagé dans les logs et les réponses (14.4.3, 16.6). */
export function requestContext(req: Request, res: Response, next: NextFunction): void {
  const incoming = req.get('X-Correlation-Id');
  const correlationId = incoming && SAFE_ID.test(incoming) ? incoming : randomUUID();
  req.ctx = {
    correlationId,
    ip: req.ip ?? null,
    userAgent: req.get('User-Agent')?.slice(0, 512) ?? null,
  };
  res.setHeader('X-Correlation-Id', correlationId);
  next();
}
