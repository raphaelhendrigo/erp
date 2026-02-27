'use client';

import { useQuery } from '@tanstack/react-query';
import { AppShell } from '@/components/app-shell';
import { Panel } from '@/components/panel';
import { apiRequest } from '@/lib/api';

export default function AuditoriaPage() {
  const query = useQuery({
    queryKey: ['audit-logs'],
    queryFn: () => apiRequest<any[]>('/audit'),
  });

  return (
    <AppShell title="Auditoria">
      <Panel title="Eventos recentes">
        {query.isLoading ? (
          <p>Carregando...</p>
        ) : query.error ? (
          <p className="text-rose-700">Sem permissão ou erro ao carregar.</p>
        ) : (
          <div className="overflow-auto rounded-md border border-slate-200">
            <table className="w-full min-w-[800px] text-sm">
              <thead className="bg-slate-100 text-left">
                <tr>
                  <th className="px-3 py-2">Data</th>
                  <th className="px-3 py-2">Módulo</th>
                  <th className="px-3 py-2">Ação</th>
                  <th className="px-3 py-2">Entidade</th>
                  <th className="px-3 py-2">Request ID</th>
                </tr>
              </thead>
              <tbody>
                {query.data?.map((log: any) => (
                  <tr key={log.id} className="border-t border-slate-100">
                    <td className="px-3 py-2">{new Date(log.createdAt).toLocaleString('pt-BR')}</td>
                    <td className="px-3 py-2">{log.module}</td>
                    <td className="px-3 py-2">{log.action}</td>
                    <td className="px-3 py-2">{log.entityId || '-'}</td>
                    <td className="px-3 py-2">{log.requestId || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </AppShell>
  );
}
