import type { MovementType, Role, SessionStage } from '@gokari/shared';

export interface SessionInfo {
  authenticated: boolean;
  sessionExpired?: boolean;
  stage?: SessionStage;
  csrfToken?: string;
  user?: {
    id: string;
    username: string;
    fullName: string;
    email: string | null;
    phone: string | null;
    role: Role;
    mfaEnabled: boolean;
  };
}

export interface Settings {
  companyName: string;
  timezone: string;
  currency: string;
  dateFormat: string;
  timeFormat: string;
  decimalSeparator: ',' | '.';
  thousandsSeparator: ' ' | '.' | ',' | '';
  version: number;
}

export interface Category {
  id: string;
  name: string;
  description: string | null;
  status: 'ACTIVE' | 'DISABLED';
  productCount?: number;
}

export interface Unit {
  id: string;
  name: string;
  symbol: string;
  type: 'PREDEFINED' | 'CUSTOM';
  status: 'ACTIVE' | 'DISABLED';
  productCount?: number;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  description: string | null;
  status: 'ACTIVE' | 'ARCHIVED';
  quantity: string;
  minThreshold: string | null;
  category: { id: string; name: string; status: string };
  unit: { id: string; name: string; symbol: string; status: string };
  hasActiveAlert: boolean;
  movementCount?: number;
  createdAt: string;
}

export interface Movement {
  id: string;
  productId: string;
  type: MovementType;
  quantity: string;
  delta: string;
  stockBefore: string;
  stockAfter: string;
  reason: string | null;
  createdAt: string;
  author: { id: string; username: string; fullName: string };
  productName: string;
  productSku: string;
  categoryName: string;
  unitName: string;
  unitSymbol: string;
}

export interface StockAlert {
  id: string;
  productId: string | null;
  productName: string;
  productSku: string;
  unitSymbol: string;
  status: 'ACTIVE' | 'RESOLVED';
  quantityAtDetection: string;
  thresholdAtDetection: string;
  currentQuantity: string | null;
  detectedAt: string;
  resolvedAt: string | null;
  resolutionReason: string | null;
}

export interface UserAccount {
  id: string;
  username: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  role: Role;
  status: 'ACTIVE' | 'DISABLED';
  mfaEnabled: boolean;
  mustChangePassword: boolean;
  temporaryPasswordExpiresAt: string | null;
  createdAt: string;
}

export interface SessionRow {
  id: string;
  userId: string;
  username?: string;
  fullName?: string;
  createdAt: string;
  lastActivityAt: string;
  ip: string | null;
  userAgent: string | null;
  current: boolean;
}

export interface Dashboard {
  timezone: string;
  activeProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  movementsToday: number;
  chart: { day: string; entries: number; exits: number; adjustments: number }[];
  activeAlerts: StockAlert[];
}

export interface AuditEvent {
  id: string;
  occurredAt: string;
  actorType: string;
  actorLabel: string | null;
  action: string;
  resourceType: string;
  resourceId: string | null;
  result: 'SUCCESS' | 'REFUSED' | 'FAILURE';
  correlationId: string | null;
  ip: string | null;
  details: Record<string, unknown>;
}
