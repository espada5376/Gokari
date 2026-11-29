import {
  Bell,
  Boxes,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  MonitorSmartphone,
  Ruler,
  ScrollText,
  Settings,
  ArrowLeftRight,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { NavLink } from 'react-router';
import { useAuth } from '../auth/AuthContext';
import { useSettings } from '../lib/format';
import { cn } from '../lib/utils';
import { Button } from './ui/button';

const NAV = [
  { to: '/', label: 'Tableau de bord', icon: LayoutDashboard },
  { to: '/produits', label: 'Produits', icon: Boxes },
  { to: '/mouvements', label: 'Mouvements', icon: ArrowLeftRight },
  { to: '/alertes', label: 'Alertes', icon: Bell },
  { to: '/categories', label: 'Catégories', icon: FolderTree },
  { to: '/unites', label: 'Unités', icon: Ruler },
];

const ADMIN_NAV = [
  { to: '/utilisateurs', label: 'Utilisateurs', icon: Users },
  { to: '/journal', label: 'Journal d’audit', icon: ScrollText },
  { to: '/parametres', label: 'Paramètres', icon: Settings },
];

const ACCOUNT_NAV = [
  { to: '/profil', label: 'Mon profil', icon: UserCircle },
  { to: '/sessions', label: 'Sessions', icon: MonitorSmartphone },
];

function NavSection({
  title,
  items,
  onNavigate,
}: {
  title?: string;
  items: typeof NAV;
  onNavigate: () => void;
}) {
  return (
    <div className="space-y-1.5">
      {title ? (
        <p className="px-3 pt-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
          {title}
        </p>
      ) : null}
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium leading-5',
              isActive ? 'bg-brand-50 text-brand-800' : 'text-slate-600 hover:bg-slate-100',
            )
          }
        >
          <Icon className="size-4" aria-hidden />
          {label}
        </NavLink>
      ))}
    </div>
  );
}

export function AppLayout({ children }: { children: ReactNode }) {
  const { session, logout } = useAuth();
  const { data: settings } = useSettings();
  const [open, setOpen] = useState(false);
  const isAdmin = session?.user?.role === 'ADMIN';

  const sidebar = (
    <nav aria-label="Navigation principale" className="flex h-full flex-col gap-2 p-3">
      <div className="px-3 py-2">
        <p className="text-lg font-bold tracking-tight text-brand-700">GOKARI</p>
        <p className="truncate text-xs text-slate-500">{settings?.companyName}</p>
      </div>
      <NavSection items={NAV} onNavigate={() => setOpen(false)} />
      {isAdmin ? (
        <NavSection title="Administration" items={ADMIN_NAV} onNavigate={() => setOpen(false)} />
      ) : null}
      <NavSection title="Mon compte" items={ACCOUNT_NAV} onNavigate={() => setOpen(false)} />
    </nav>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[256px_1fr]">
      <aside className="hidden border-r border-slate-200 bg-white lg:block">{sidebar}</aside>
      {open ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-900/40"
            onClick={() => setOpen(false)}
            aria-hidden
          />
          <aside className="absolute inset-y-0 left-0 w-64 overflow-y-auto bg-white shadow-raised">
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-2 top-2"
              onClick={() => setOpen(false)}
              aria-label="Fermer le menu"
            >
              <X />
            </Button>
            {sidebar}
          </aside>
        </div>
      ) : null}
      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-5 shadow-control backdrop-blur">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Ouvrir le menu"
          >
            <Menu />
          </Button>
          <div className="ml-auto flex items-center gap-3 text-sm">
            <span className="hidden text-right sm:block">
              <span className="block font-medium">{session?.user?.fullName}</span>
              <span className="block text-xs text-slate-500">
                {isAdmin ? 'Administrateur' : 'Gestionnaire'}
              </span>
            </span>
            <Button variant="outline" size="sm" onClick={() => void logout()}>
              <LogOut /> Se déconnecter
            </Button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl flex-1 p-5 sm:p-7">{children}</main>
      </div>
    </div>
  );
}
