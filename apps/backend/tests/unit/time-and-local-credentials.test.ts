import { open } from 'node:fs/promises';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { env } from '../../src/config/env';
import { logger } from '../../src/lib/logger';
import { saveLocalTemporaryCredential } from '../../src/lib/local-temporary-credentials';
import { formatZoned, isValidTimeZone, zonedDayBoundary } from '../../src/lib/time';

vi.mock('node:fs/promises', () => ({ open: vi.fn() }));
vi.mock('../../src/config/env', () => ({ env: vi.fn() }));
vi.mock('../../src/lib/logger', () => ({ logger: { warn: vi.fn() } }));

describe('fuseaux horaires et dates calendaires', () => {
  it('valide les fuseaux IANA et refuse les noms inconnus', () => {
    expect(isValidTimeZone('Africa/Lome')).toBe(true);
    expect(isValidTimeZone('Invalid/Zone')).toBe(false);
    expect(isValidTimeZone('Africa/Lome!')).toBe(false);
  });

  it('convertit les bornes de journée et rejette les dates invalides', () => {
    expect(zonedDayBoundary('2025-01-02', 'Africa/Lome', false, 'from').toISOString()).toBe(
      '2025-01-02T00:00:00.000Z',
    );
    expect(zonedDayBoundary('2025-01-02', 'Africa/Lome', true, 'to').toISOString()).toBe(
      '2025-01-03T00:00:00.000Z',
    );
    expect(() => zonedDayBoundary('02-01-2025', 'Africa/Lome', false, 'date')).toThrow();
    expect(() => zonedDayBoundary('2025-02-30', 'Africa/Lome', false, 'date')).toThrow();
  });

  it('formate une date dans le fuseau demandé', () => {
    expect(formatZoned('2025-01-02T00:00:00.000Z', 'Africa/Lome')).toBe('02/01/2025 00:00');
    expect(formatZoned(new Date('2025-01-02T00:00:00.000Z'), 'Europe/Paris', 'yyyy-MM-dd')).toBe(
      '2025-01-02',
    );
  });
});

describe('journal local des identifiants temporaires', () => {
  const writeFile = vi.fn();
  const chmod = vi.fn();
  const close = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(env).mockReturnValue({ APP_ENV: 'local' } as ReturnType<typeof env>);
    vi.mocked(open).mockResolvedValue({ writeFile, chmod, close } as never);
  });

  const credential = {
    username: 'gest-test',
    temporaryPassword: 'temporary-only-test-value',
    expiresAt: new Date('2025-01-02T00:00:00.000Z'),
    purpose: 'manager-created' as const,
  };

  it('ne stocke rien hors environnement local', async () => {
    vi.mocked(env).mockReturnValue({ APP_ENV: 'test' } as ReturnType<typeof env>);
    await expect(saveLocalTemporaryCredential(credential)).resolves.toBe(false);
    expect(open).not.toHaveBeenCalled();
  });

  it('écrit le secret temporaire avec des permissions restrictives', async () => {
    await expect(saveLocalTemporaryCredential(credential)).resolves.toBe(true);
    expect(open).toHaveBeenCalledWith(
      expect.stringContaining('.temporary-credentials.jsonl'),
      'a',
      0o600,
    );
    expect(chmod).toHaveBeenCalledWith(0o600);
    expect(writeFile).toHaveBeenCalledWith(
      expect.stringContaining('temporary-only-test-value'),
      'utf8',
    );
    expect(close).toHaveBeenCalledOnce();
  });

  it('retourne false et journalise une erreur d’écriture', async () => {
    vi.mocked(open).mockRejectedValueOnce(new Error('disk full'));
    await expect(saveLocalTemporaryCredential(credential)).resolves.toBe(false);
    expect(logger.warn).toHaveBeenCalledWith(
      'temporary_credentials_file_write_failed',
      expect.objectContaining({ error: 'disk full' }),
    );
  });

  it('ferme le fichier même si l’écriture échoue', async () => {
    writeFile.mockRejectedValueOnce('unknown failure');
    await expect(saveLocalTemporaryCredential(credential)).resolves.toBe(false);
    expect(close).toHaveBeenCalledOnce();
    expect(logger.warn).toHaveBeenCalledWith(
      'temporary_credentials_file_write_failed',
      expect.objectContaining({ error: 'Unknown error' }),
    );
  });
});
