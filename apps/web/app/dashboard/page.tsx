'use client';

import { useQuery } from '@tanstack/react-query';
import { AppShell } from '@/components/app-shell';
import { Panel } from '@/components/panel';
import { apiRequest } from '@/lib/api';

export default function DashboardPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['kpis'],
    queryFn: () => apiRequest<any>('/dashboard/kpis'),
  });

  return (
    <AppShell title="Dashboard">
      {isLoading && <p>Carregando indicadores...</p>}
      {error && <p className="text-rose-700">Falha ao carregar KPIs</p>}

      {data && (
        <div className="grid gap-4 lg:grid-cols-3">
          <Panel title="Atendimentos por mês">
            <ul className="space-y-1 text-sm">
              {data.attendancesByMonth.map((item: any) => (
                <li key={item.month} className="flex justify-between border-b border-slate-100 pb-1">
                  <span>{item.month}</span>
                  <strong>{item.total}</strong>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Benefícios por mês">
            <ul className="space-y-1 text-sm">
              {data.benefitsByMonth.map((item: any) => (
                <li key={item.month} className="flex justify-between border-b border-slate-100 pb-1">
                  <span>{item.month}</span>
                  <strong>
                    {item.granted}/{item.total}
                  </strong>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Chamados por severidade">
            <ul className="space-y-1 text-sm">
              {data.ticketsBySeverity.map((item: any) => (
                <li key={item.severity} className="flex justify-between border-b border-slate-100 pb-1">
                  <span>{item.severity}</span>
                  <strong>{item.total}</strong>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      )}
    </AppShell>
  );
}
