import type { Request, Response } from 'express';
import type { PaginationMeta } from '@gokari/shared';
import { paginationSchema } from '@gokari/shared';
import type { ZodTypeAny, z } from 'zod';
import { fromZod } from './errors';

export function parse<S extends ZodTypeAny>(schema: S, input: unknown): z.infer<S> {
  const result = schema.safeParse(input);
  if (!result.success) throw fromZod(result.error);
  return result.data;
}

export function ok<T>(res: Response, data: T, status = 200, meta: unknown = null): void {
  res.status(status).json({ success: true, data, meta });
}

export function paginated<T>(
  res: Response,
  items: T[],
  page: number,
  limit: number,
  total: number,
): void {
  const meta: PaginationMeta = {
    currentPage: page,
    pageSize: limit,
    totalItems: total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
  ok(res, items, 200, meta);
}

export function pagination(req: Request): { page: number; limit: number; offset: number } {
  const { page, limit } = parse(paginationSchema, { page: req.query.page, limit: req.query.limit });
  return { page, limit, offset: (page - 1) * limit };
}

/** Sérialise une date PostgreSQL en ISO 8601 UTC. */
export function iso(value: Date | string | null | undefined): string | null {
  if (value == null) return null;
  return (value instanceof Date ? value : new Date(value)).toISOString();
}

/** Paramètre de requête texte facultatif (chaîne non vide, longueur bornée). */
export function queryString(req: Request, key: string, max = 100): string | undefined {
  const value = req.query[key];
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed.slice(0, max);
}

/** Échappe les jokers LIKE pour une recherche par sous-chaîne. */
export function likePattern(value: string): string {
  return `%${value.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
}
