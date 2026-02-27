'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { Panel } from '@/components/panel';
import { apiRequest } from '@/lib/api';

export default function AtendimentosPage() {
  const queryClient = useQueryClient();
  const [message, setMessage] = useState('');
  const today = new Date().toISOString().slice(0, 16);

  const [form, setForm] = useState({
    personId: '',
    familyId: '',
    type: 'ACOLHIDA',
    summary: 'Atendimento inicial',
    referral: '',
    occurredAt: `${today}:00.000Z`,
    baseLegal: 'Política pública',
  });

  const users = useQuery({ queryKey: ['users-list'], queryFn: () => apiRequest<any[]>('/users') });
  const units = useQuery({ queryKey: ['units-list'], queryFn: () => apiRequest<any[]>('/units') });
  const persons = useQuery({
    queryKey: ['persons-att'],
    queryFn: () => apiRequest<any>('/persons?page=1&pageSize=50'),
  });
  const families = useQuery({ queryKey: ['families-att'], queryFn: () => apiRequest<any[]>('/families') });

  const attendances = useQuery({
    queryKey: ['attendances'],
    queryFn: () => apiRequest<any[]>('/attendances'),
  });

  const technicianId = useMemo(() => users.data?.[0]?.id ?? '', [users.data]);
  const unitId = useMemo(() => units.data?.[0]?.id ?? '', [units.data]);

  const createAttendance = useMutation({
    mutationFn: () =>
      apiRequest('/attendances', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          unitId,
          technicianId,
          occurredAt: new Date().toISOString(),
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendances'] });
      setMessage('Atendimento registrado.');
    },
  });

  return (
    <AppShell title="Atendimentos CRAS/PAIF">
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Novo atendimento">
          <div className="grid gap-2">
            <select
              className="rounded-md border border-slate-300 px-3 py-2"
              value={form.personId}
              onChange={(e) => setForm((f) => ({ ...f, personId: e.target.value }))}
            >
              <option value="">Pessoa (opcional)</option>
              {persons.data?.data?.map((p: any) => (
                <option key={p.id} value={p.id}>
                  {p.firstName} {p.lastName}
                </option>
              ))}
            </select>

            <select
              className="rounded-md border border-slate-300 px-3 py-2"
              value={form.familyId}
              onChange={(e) => setForm((f) => ({ ...f, familyId: e.target.value }))}
            >
              <option value="">Família (opcional)</option>
              {families.data?.map((f: any) => (
                <option key={f.id} value={f.id}>
                  {f.code}
                </option>
              ))}
            </select>

            <select
              className="rounded-md border border-slate-300 px-3 py-2"
              value={form.type}
              onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
            >
              <option value="ACOLHIDA">Acolhida</option>
              <option value="VISITA">Visita</option>
              <option value="ACOMPANHAMENTO">Acompanhamento</option>
            </select>

            <textarea
              className="rounded-md border border-slate-300 px-3 py-2"
              value={form.summary}
              onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
            />

            <input
              className="rounded-md border border-slate-300 px-3 py-2"
              placeholder="Encaminhamento"
              value={form.referral}
              onChange={(e) => setForm((f) => ({ ...f, referral: e.target.value }))}
            />

            <button
              className="rounded-md bg-teal-700 px-3 py-2 text-sm text-white"
              onClick={() => createAttendance.mutate()}
              data-testid="create-attendance-btn"
            >
              Registrar atendimento
            </button>

            {message && <p className="text-sm text-emerald-700">{message}</p>}
          </div>
        </Panel>

        <Panel title="Agenda simplificada (últimos)">
          {attendances.isLoading ? (
            <p>Carregando...</p>
          ) : (
            <ul className="max-h-[420px] space-y-2 overflow-auto text-sm">
              {attendances.data?.slice(0, 20).map((a: any) => (
                <li key={a.id} className="rounded border border-slate-200 p-2">
                  <div className="font-semibold">{a.type}</div>
                  <div>{new Date(a.occurredAt).toLocaleString('pt-BR')}</div>
                  <div className="text-slate-600">{a.summary}</div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </AppShell>
  );
}
