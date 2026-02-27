'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { Panel } from '@/components/panel';
import { apiRequest } from '@/lib/api';

export default function IntegracoesPage() {
  const queryClient = useQueryClient();
  const [payload, setPayload] = useState('{"codigo": "123", "origem": "poc"}');
  const [result, setResult] = useState('');

  const logs = useQuery({
    queryKey: ['integration-logs'],
    queryFn: () => apiRequest<any[]>('/integrations/logs'),
  });

  const restMutation = useMutation({
    mutationFn: () => apiRequest<any>('/integrations/stubs/rest-client', { method: 'POST', body: payload }),
    onSuccess: (data) => {
      setResult(JSON.stringify(data, null, 2));
      queryClient.invalidateQueries({ queryKey: ['integration-logs'] });
    },
  });

  const soapMutation = useMutation({
    mutationFn: () => apiRequest<any>('/integrations/stubs/soap-client', { method: 'POST', body: payload }),
    onSuccess: (data) => {
      setResult(JSON.stringify(data, null, 2));
      queryClient.invalidateQueries({ queryKey: ['integration-logs'] });
    },
  });

  return (
    <AppShell title="Integrações (stubs + logs)">
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Cliente de integração mock">
          <textarea
            className="h-40 w-full rounded-md border border-slate-300 p-3 font-mono text-xs"
            value={payload}
            onChange={(e) => setPayload(e.target.value)}
          />
          <div className="mt-2 flex gap-2">
            <button className="rounded bg-teal-700 px-3 py-2 text-sm text-white" onClick={() => restMutation.mutate()}>
              Chamar REST stub
            </button>
            <button className="rounded bg-slate-900 px-3 py-2 text-sm text-white" onClick={() => soapMutation.mutate()}>
              Chamar SOAP stub
            </button>
          </div>
          {result && (
            <pre className="mt-3 overflow-auto rounded bg-slate-950 p-3 text-xs text-emerald-200">{result}</pre>
          )}
        </Panel>

        <Panel title="Logs de integração">
          {logs.isLoading ? (
            <p>Carregando...</p>
          ) : (
            <ul className="max-h-[440px] space-y-2 overflow-auto text-sm">
              {logs.data?.map((log: any) => (
                <li key={log.id} className="rounded border border-slate-200 p-2">
                  <div className="font-semibold">{log.integration}</div>
                  <div>{log.endpoint}</div>
                  <div>status: {log.statusCode} | correlation: {log.correlationId}</div>
                  <div className="text-xs text-slate-500">{new Date(log.createdAt).toLocaleString('pt-BR')}</div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </AppShell>
  );
}
