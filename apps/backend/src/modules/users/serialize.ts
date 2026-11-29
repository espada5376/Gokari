import { iso } from '../../lib/http';

export interface UserRow {
  id: string;
  username: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  role: 'ADMIN' | 'GESTIONNAIRE';
  status: 'ACTIVE' | 'DISABLED';
  mfa_enabled: boolean;
  must_change_password: boolean;
  temp_password_expires_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

/** Représentation publique d'un compte : aucun secret, aucun condensat. */
export function serializeUser(row: UserRow) {
  return {
    id: row.id,
    username: row.username,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    status: row.status,
    mfaEnabled: row.mfa_enabled,
    mustChangePassword: row.must_change_password,
    temporaryPasswordExpiresAt: row.must_change_password ? iso(row.temp_password_expires_at) : null,
    createdAt: iso(row.created_at),
    updatedAt: iso(row.updated_at),
  };
}

export const USER_COLUMNS = [
  'id',
  'username',
  'full_name',
  'email',
  'phone',
  'role',
  'status',
  'mfa_enabled',
  'must_change_password',
  'temp_password_expires_at',
  'created_at',
  'updated_at',
] as const;
