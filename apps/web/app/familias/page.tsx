'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { Panel } from '@/components/panel';
import { apiRequest } from '@/lib/api';

export default function FamiliasPage() {
  const queryClient = useQueryClient();
  const [code, setCode] = useState('');
  const [income, setIncome] = useState('1200');
  const [vuln, setVuln] = useState('Insegurança alimentar');
  const [selectedPerson, setSelectedPerson] = useState('');
  const [message, setMessage] = useState('');

  const persons = useQuery({
    queryKey: ['persons-simple'],
    queryFn: () => apiRequest<any>('/persons?page=1&pageSize=200'),
  });

  const families = useQuery({
    queryKey: ['families'],
    queryFn: () => apiRequest<any[]>('/families'),
  });

  const createFamily = useMutation({
    mutationFn: () =>
      apiRequest('/families', {
        method: 'POST',
        body: JSON.stringify({
          code,
          declaredIncome: Number(income),
          vulnerabilities: vuln.split(',').map((s) => s.trim()),
          notes: 'Criado via PoC',
          members: selectedPerson
            ? [{ personId: selectedPerson, kinship: 'Responsável', isHead: true }]
            : [],
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['families'] });
      setMessage('Família criada.');
      setCode('');
    },
  });

  return (
    <AppShell title="Famílias e composição familiar">
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Nova família">
          <div className="grid gap-2">
            <input
              className="rounded-md border border-slate-300 px-3 py-2"
              placeholder="Código (ex.: FAM-2001)"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            <input
              className="rounded-md border border-slate-300 px-3 py-2"
              placeholder="Renda declarada"
              value={income}
              onChange={(e) => setIncome(e.target.value)}
            />
            <input
              className="rounded-md border border-slate-300 px-3 py-2"
              placeholder="Vulnerabilidades separadas por vírgula"
              value={vuln}
              onChange={(e) => setVuln(e.target.value)}
            />
            <select
              className="rounded-md border border-slate-300 px-3 py-2"
              value={selectedPerson}
              onChange={(e) => setSelectedPerson(e.target.value)}
            >
              <option value="">Vincular pessoa (opcional)</option>
              {persons.data?.data?.map((p: any) => (
                <option key={p.id} value={p.id}>
                  {p.firstName} {p.lastName}
                </option>
              ))}
            </select>
            <button
              className="rounded-md bg-teal-700 px-3 py-2 text-sm text-white"
              onClick={() => createFamily.mutate()}
            >
              Criar família
            </button>
            {message && <p className="text-sm text-emerald-700">{message}</p>}
          </div>
        </Panel>

        <Panel title="Famílias cadastradas">
          {families.isLoading ? (
            <p>Carregando...</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {families.data?.map((f: any) => (
                <li key={f.id} className="rounded-md border border-slate-200 p-2">
                  <div className="font-semibold">{f.code}</div>
                  <div>Renda: R$ {Number(f.declaredIncome).toFixed(2)}</div>
                  <div>Membros: {f.members.length}</div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </AppShell>
  );
}
