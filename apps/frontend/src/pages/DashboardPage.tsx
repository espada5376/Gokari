import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, ArrowLeftRight, Boxes, PackageX } from 'lucide-react';
import { Link } from 'react-router';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ErrorBanner, PageHeader } from '../components/common';
import { Badge } from '../components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { api } from '../lib/api';
import { useFormatters } from '../lib/format';
import type { Dashboard } from '../lib/types';

function Stat({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number | undefined;
  icon: typeof Boxes;
  tone: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4">
        <span className={`rounded-md p-2 ${tone}`} aria-hidden>
          <Icon className="size-5" />
        </span>
        <div>
          <p className="text-sm text-slate-600">{label}</p>
          <p className="text-2xl font-semibold tabular-nums">{value ?? '—'}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export function DashboardPage() {
  const fmt = useFormatters();
  const { data, error, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: ({ signal }) => api.get<Dashboard>('/dashboard', signal),
  });

  const chart = (data?.chart ?? []).map((d) => ({
    jour: fmt.day(d.day),
    Entrées: d.entries,
    Sorties: d.exits,
    Ajustements: d.adjustments,
  }));

  return (
    <>
      <PageHeader
        title="Tableau de bord"
        description="État actuel du stock et activité des sept derniers jours."
      />
      <ErrorBanner error={error} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Produits actifs"
          value={data?.activeProducts}
          icon={Boxes}
          tone="bg-brand-50 text-brand-700"
        />
        <Stat
          label="Produits en stock faible"
          value={data?.lowStockProducts}
          icon={AlertTriangle}
          tone="bg-amber-50 text-amber-700"
        />
        <Stat
          label="Produits en rupture"
          value={data?.outOfStockProducts}
          icon={PackageX}
          tone="bg-red-50 text-red-700"
        />
        <Stat
          label="Mouvements aujourd’hui"
          value={data?.movementsToday}
          icon={ArrowLeftRight}
          tone="bg-sky-50 text-sky-700"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Mouvements des sept derniers jours</CardTitle>
            <p className="text-xs text-slate-500">
              Nombre de mouvements validés par jour (les quantités d’unités différentes ne sont pas
              additionnées).
            </p>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="py-16 text-center text-sm text-slate-500">Chargement…</p>
            ) : (
              <div
                className="h-72"
                role="img"
                aria-label="Graphique du nombre d’entrées, sorties et ajustements par jour"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chart} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="jour" tickLine={false} axisLine={false} fontSize={12} />
                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="Entrées" fill="#1f7a5a" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="Sorties" fill="#d97706" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="Ajustements" fill="#0369a1" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between">
            <CardTitle>Alertes actives</CardTitle>
            <Link to="/alertes" className="text-sm text-brand-700 hover:underline">
              Tout voir
            </Link>
          </CardHeader>
          <CardContent>
            {data && data.activeAlerts.length === 0 ? (
              <p className="text-sm text-slate-500">Aucune alerte active.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {data?.activeAlerts.map((a) => (
                  <li key={a.id} className="flex items-start justify-between gap-3 py-2 text-sm">
                    <div>
                      {a.productId ? (
                        <Link
                          to={`/produits/${a.productId}`}
                          className="font-medium hover:underline"
                        >
                          {a.productName}
                        </Link>
                      ) : (
                        <span className="font-medium">{a.productName}</span>
                      )}
                      <p className="text-xs text-slate-500">{a.productSku}</p>
                    </div>
                    <div className="text-right">
                      <Badge tone={a.currentQuantity === '0' ? 'danger' : 'warning'}>
                        {a.currentQuantity === '0' ? 'Rupture' : 'Stock faible'}
                      </Badge>
                      <p className="mt-1 text-xs text-slate-600">
                        {fmt.quantity(a.currentQuantity, a.unitSymbol)} / seuil{' '}
                        {fmt.quantity(a.thresholdAtDetection)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
