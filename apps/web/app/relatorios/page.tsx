'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { Panel } from '@/components/panel';
import { apiRequest } from '@/lib/api';
import { getAccessToken } from '@/lib/storage';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api/v1';

export default function RelatoriosPage() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [unitId, setUnitId] = useState('');
  const [message, setMessage] = useState('');

  const units = useQuery({ queryKey: ['units-report'], queryFn: () => apiRequest<any[]>('/units') });

  const reportQuery = useQuery({
    queryKey: ['reports-attendance', from, to, unitId],
    queryFn: () =>
      apiRequest<any[]>(`/reports/attendances?from=${from || ''}&to=${to || ''}&unitId=${unitId || ''}`),
  });

  async function download(path: string, filename: string) {
    const token = getAccessToken();
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      setMessage('Falha na exportação.');
      return;
    }

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    setMessage(`Arquivo ${filename} exportado.`);
  }

  return (
    <AppShell title="Relatórios e Exportações">
      <Panel title="Filtros">
        <div className="grid gap-2 md:grid-cols-4">
          <input
            type="date"
            className="rounded-md border border-slate-300 px-3 py-2"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
          <input
            type="date"
            className="rounded-md border border-slate-300 px-3 py-2"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
          <select
            className="rounded-md border border-slate-300 px-3 py-2"
            value={unitId}
            onChange={(e) => setUnitId(e.target.value)}
          >
            <option value="">Todas as unidades</option>
            {units.data?.map((u: any) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <button
              className="rounded-md bg-slate-900 px-3 py-2 text-xs text-white"
              onClick={() =>
                download(
                  `/reports/attendances.csv?from=${from}&to=${to}&unitId=${unitId}`,
                  'relatorio-atendimentos.csv',
                )
              }
            >
              CSV
            </button>
            <button
              className="rounded-md bg-slate-900 px-3 py-2 text-xs text-white"
              onClick={() =>
                download(`/reports/attendances.pdf?from=${from}&to=${to}&unitId=${unitId}`, 'relatorio-atendimentos.pdf')
              }
            >
              PDF
            </button>
          </div>
        </div>
      </Panel>

      {message && <p className="mt-3 text-sm text-emerald-700">{message}</p>}

      <div className="mt-4">
        <Panel title="Prévia do relatório">
          {reportQuery.isLoading ? (
            <p>Carregando...</p>
          ) : reportQuery.error ? (
            <p className="text-rose-700">Erro ao carregar relatório.</p>
          ) : (
            <div className="overflow-auto rounded-md border border-slate-200">
              <table className="w-full text-sm">
                <thead className="bg-slate-100">
                  <tr>
                    <th className="px-3 py-2 text-left">Data</th>
                    <th className="px-3 py-2 text-left">Tipo</th>
                    <th className="px-3 py-2 text-left">Pessoa</th>
                    <th className="px-3 py-2 text-left">Base legal</th>
                  </tr>
                </thead>
                <tbody>
                  {reportQuery.data?.map((row: any) => (
                    <tr key={row.id} className="border-t border-slate-100">
                      <td className="px-3 py-2">{new Date(row.occurredAt).toLocaleDateString('pt-BR')}</td>
                      <td className="px-3 py-2">{row.type}</td>
                      <td className="px-3 py-2">{row.person}</td>
                      <td className="px-3 py-2">{row.baseLegal}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      </div>
    </AppShell>
  );
}
