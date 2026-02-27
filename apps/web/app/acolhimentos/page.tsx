'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { Panel } from '@/components/panel';
import { apiRequest } from '@/lib/api';

export default function AcolhimentosPage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    personId: '',
    institution: 'Casa Esperança',
    entryDate: new Date().toISOString(),
    reason: 'Medida protetiva',
    situation: 'acolhido',
  });

  const persons = useQuery({
    queryKey: ['persons-shelter'],
    queryFn: () => apiRequest<any>('/persons?page=1&pageSize=50'),
  });

  const shelters = useQuery({
    queryKey: ['shelters-list'],
    queryFn: () => apiRequest<any[]>('/shelters'),
  });

  const createShelter = useMutation({
    mutationFn: () => apiRequest('/shelters', { method: 'POST', body: JSON.stringify(form) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['shelters-list'] }),
  });

  return (
    <AppShell title="Acolhimento">
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Novo registro">
          <div className="grid gap-2">
            <select
              className="rounded-md border border-slate-300 px-3 py-2"
              value={form.personId}
              onChange={(e) => setForm((f) => ({ ...f, personId: e.target.value }))}
            >
              <option value="">Pessoa</option>
              {persons.data?.data?.map((p: any) => (
                <option key={p.id} value={p.id}>
                  {p.firstName} {p.lastName}
                </option>
              ))}
            </select>
            <input
              className="rounded-md border border-slate-300 px-3 py-2"
              value={form.institution}
              onChange={(e) => setForm((f) => ({ ...f, institution: e.target.value }))}
            />
            <input
              className="rounded-md border border-slate-300 px-3 py-2"
              value={form.reason}
              onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))}
            />
            <input
              className="rounded-md border border-slate-300 px-3 py-2"
              value={form.situation}
              onChange={(e) => setForm((f) => ({ ...f, situation: e.target.value }))}
            />
            <button className="rounded-md bg-teal-700 px-3 py-2 text-white" onClick={() => createShelter.mutate()}>
              Registrar acolhimento
            </button>
          </div>
        </Panel>

        <Panel title="Registros">
          <ul className="space-y-2 text-sm">
            {shelters.data?.map((s: any) => (
              <li key={s.id} className="rounded border border-slate-200 p-2">
                <div className="font-semibold">{s.institution}</div>
                <div>{new Date(s.entryDate).toLocaleDateString('pt-BR')}</div>
                <div>{s.situation}</div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </AppShell>
  );
}
