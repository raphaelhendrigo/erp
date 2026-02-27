'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { Panel } from '@/components/panel';
import { apiRequest } from '@/lib/api';
import { getAccessToken } from '@/lib/storage';

export default function ChamadosPage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    category: 'Cadastro',
    severity: 'P2',
    description: 'Erro ao abrir prontuário.',
  });

  const tickets = useQuery({
    queryKey: ['tickets-list'],
    queryFn: () => apiRequest<any[]>('/tickets'),
  });

  const createTicket = useMutation({
    mutationFn: () => apiRequest('/tickets', { method: 'POST', body: JSON.stringify(form) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tickets-list'] }),
  });

  async function updateStatus(id: string, status: string) {
    await apiRequest(`/tickets/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, comment: `Atualizado para ${status}` }),
    });
    queryClient.invalidateQueries({ queryKey: ['tickets-list'] });
  }

  async function exportCsv() {
    const token = getAccessToken();
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api/v1'}/tickets/export.csv`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tickets.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AppShell title="Chamados de Suporte">
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Abrir chamado">
          <div className="grid gap-2">
            <input
              className="rounded-md border border-slate-300 px-3 py-2"
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            />
            <select
              className="rounded-md border border-slate-300 px-3 py-2"
              value={form.severity}
              onChange={(e) => setForm((f) => ({ ...f, severity: e.target.value }))}
            >
              <option value="P1">P1</option>
              <option value="P2">P2</option>
              <option value="P3">P3</option>
              <option value="P4">P4</option>
            </select>
            <textarea
              className="rounded-md border border-slate-300 px-3 py-2"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
            <button
              className="rounded-md bg-teal-700 px-3 py-2 text-white"
              onClick={() => createTicket.mutate()}
              data-testid="create-ticket-btn"
            >
              Abrir chamado
            </button>
            <button className="rounded-md bg-slate-900 px-3 py-2 text-white" onClick={exportCsv} data-testid="export-csv-btn">
              Exportar CSV
            </button>
          </div>
        </Panel>

        <Panel title="SLA e status">
          {tickets.isLoading ? (
            <p>Carregando...</p>
          ) : (
            <ul className="max-h-[420px] space-y-2 overflow-auto text-sm">
              {tickets.data?.map((t: any) => (
                <li key={t.id} className="rounded border border-slate-200 p-2" data-testid="ticket-row">
                  <div className="font-semibold">{t.protocol}</div>
                  <div>
                    {t.category} | {t.severity} | {t.status}
                  </div>
                  <div className="text-xs text-slate-600">
                    SLA resposta: {t.responseRemainingMin} min | SLA solução: {t.resolveRemainingMin} min
                  </div>
                  <div className="mt-2 flex gap-2">
                    {['EM_ANDAMENTO', 'RESOLVIDO', 'FECHADO'].map((status) => (
                      <button
                        key={status}
                        className="rounded bg-slate-900 px-2 py-1 text-xs text-white"
                        onClick={() => updateStatus(t.id, status)}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </AppShell>
  );
}
