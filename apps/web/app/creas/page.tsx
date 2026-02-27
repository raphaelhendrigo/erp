'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { Panel } from '@/components/panel';
import { apiRequest } from '@/lib/api';

export default function CreasPage() {
  const queryClient = useQueryClient();
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({
    personId: '',
    nature: 'Violação de direitos',
    riskLevel: 'medio',
    measures: 'Acompanhamento psicossocial',
    status: 'aberto',
    openedAt: new Date().toISOString(),
  });

  const persons = useQuery({
    queryKey: ['persons-creas'],
    queryFn: () => apiRequest<any>('/persons?page=1&pageSize=50'),
  });

  const cases = useQuery({
    queryKey: ['creas-cases'],
    queryFn: () => apiRequest<any[]>('/creas/cases'),
  });

  const createCase = useMutation({
    mutationFn: () =>
      apiRequest('/creas/cases', {
        method: 'POST',
        body: JSON.stringify(form),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['creas-cases'] });
      setMessage('Caso CREAS criado.');
    },
  });

  async function addUpdate(caseId: string) {
    await apiRequest(`/creas/cases/${caseId}/updates`, {
      method: 'POST',
      body: JSON.stringify({ note: 'Acompanhamento registrado', nextStep: 'Retorno em 30 dias' }),
    });
    queryClient.invalidateQueries({ queryKey: ['creas-cases'] });
    setMessage('Histórico atualizado.');
  }

  return (
    <AppShell title="CREAS / PAEFI">
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Novo caso/ocorrência">
          <div className="grid gap-2">
            <select
              className="rounded-md border border-slate-300 px-3 py-2"
              value={form.personId}
              onChange={(e) => setForm((f) => ({ ...f, personId: e.target.value }))}
            >
              <option value="">Pessoa vinculada</option>
              {persons.data?.data?.map((p: any) => (
                <option key={p.id} value={p.id}>
                  {p.firstName} {p.lastName}
                </option>
              ))}
            </select>
            <input
              className="rounded-md border border-slate-300 px-3 py-2"
              value={form.nature}
              onChange={(e) => setForm((f) => ({ ...f, nature: e.target.value }))}
            />
            <input
              className="rounded-md border border-slate-300 px-3 py-2"
              value={form.riskLevel}
              onChange={(e) => setForm((f) => ({ ...f, riskLevel: e.target.value }))}
            />
            <textarea
              className="rounded-md border border-slate-300 px-3 py-2"
              value={form.measures}
              onChange={(e) => setForm((f) => ({ ...f, measures: e.target.value }))}
            />
            <button className="rounded-md bg-teal-700 px-3 py-2 text-white" onClick={() => createCase.mutate()}>
              Criar caso
            </button>
          </div>
        </Panel>

        <Panel title="Casos e histórico">
          <ul className="space-y-2 text-sm">
            {cases.data?.map((c: any) => (
              <li key={c.id} className="rounded border border-slate-200 p-2">
                <div className="font-semibold">{c.nature}</div>
                <div>Risco: {c.riskLevel}</div>
                <div>Status: {c.status}</div>
                <button
                  className="mt-2 rounded bg-slate-900 px-2 py-1 text-xs text-white"
                  onClick={() => addUpdate(c.id)}
                >
                  Adicionar histórico
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      {message && <p className="mt-3 text-sm text-emerald-700">{message}</p>}
    </AppShell>
  );
}
