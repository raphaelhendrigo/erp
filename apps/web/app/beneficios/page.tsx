'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { Panel } from '@/components/panel';
import { apiRequest } from '@/lib/api';

export default function BeneficiosPage() {
  const queryClient = useQueryClient();
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({
    personId: '',
    unitId: '',
    status: 'SOLICITADO',
    reason: 'Auxílio eventual de alimentação',
    amount: 300,
    requestedAt: new Date().toISOString(),
    baseLegal: 'Política pública',
  });

  const persons = useQuery({
    queryKey: ['persons-benefits'],
    queryFn: () => apiRequest<any>('/persons?page=1&pageSize=50'),
  });

  const units = useQuery({ queryKey: ['units-benefits'], queryFn: () => apiRequest<any[]>('/units') });

  const benefits = useQuery({
    queryKey: ['benefits-list'],
    queryFn: () => apiRequest<any[]>('/benefits'),
  });

  const defaultUnitId = useMemo(() => units.data?.[0]?.id ?? '', [units.data]);

  const createBenefit = useMutation({
    mutationFn: () =>
      apiRequest('/benefits', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          unitId: form.unitId || defaultUnitId,
          amount: Number(form.amount),
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['benefits-list'] });
      setMessage('Benefício registrado.');
    },
  });

  async function changeStatus(id: string, status: string) {
    await apiRequest(`/benefits/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, note: `Status alterado para ${status}` }),
    });
    queryClient.invalidateQueries({ queryKey: ['benefits-list'] });
  }

  return (
    <AppShell title="Benefícios Eventuais">
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Nova solicitação">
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
              value={form.reason}
              onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))}
            />
            <input
              type="number"
              className="rounded-md border border-slate-300 px-3 py-2"
              value={form.amount}
              onChange={(e) => setForm((f) => ({ ...f, amount: Number(e.target.value) }))}
            />
            <select
              className="rounded-md border border-slate-300 px-3 py-2"
              value={form.status}
              onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
            >
              <option value="SOLICITADO">Solicitado</option>
              <option value="EM_ANALISE">Em análise</option>
              <option value="DEFERIDO">Deferido</option>
              <option value="INDEFERIDO">Indeferido</option>
            </select>
            <button className="rounded-md bg-teal-700 px-3 py-2 text-white" onClick={() => createBenefit.mutate()}>
              Salvar benefício
            </button>
          </div>
          {message && <p className="mt-2 text-sm text-emerald-700">{message}</p>}
        </Panel>

        <Panel title="Solicitações">
          <ul className="space-y-2 text-sm">
            {benefits.data?.map((b: any) => (
              <li key={b.id} className="rounded border border-slate-200 p-2">
                <div className="font-semibold">{b.reason}</div>
                <div>
                  R$ {Number(b.amount).toFixed(2)} | Status: <strong>{b.status}</strong>
                </div>
                <div className="mt-2 flex gap-2">
                  {['EM_ANALISE', 'DEFERIDO', 'INDEFERIDO'].map((status) => (
                    <button
                      key={status}
                      className="rounded bg-slate-900 px-2 py-1 text-xs text-white"
                      onClick={() => changeStatus(b.id, status)}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </AppShell>
  );
}
