'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { PersonForm } from '@suas/shared';
import { AppShell } from '@/components/app-shell';
import { Panel } from '@/components/panel';
import { PersonFormComponent } from '@/components/person-form';
import { PersonsTable } from '@/components/persons-table';
import { apiRequest, downloadBinary } from '@/lib/api';

export default function PessoasPage() {
  const queryClient = useQueryClient();
  const [message, setMessage] = useState('');
  const [uploadPersonId, setUploadPersonId] = useState('');
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  const personsQuery = useQuery({
    queryKey: ['persons'],
    queryFn: () => apiRequest<any>('/persons?page=1&pageSize=100'),
  });

  const createMutation = useMutation({
    mutationFn: (values: PersonForm) =>
      apiRequest('/persons', {
        method: 'POST',
        body: JSON.stringify(values),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['persons'] });
      setMessage('Pessoa cadastrada com sucesso.');
    },
  });

  async function handleExport(id: string) {
    try {
      const blob = await downloadBinary(`/lgpd/person/${id}/export`);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `titular-${id}.zip`;
      a.click();
      URL.revokeObjectURL(url);
      setMessage('Exportação LGPD gerada.');
    } catch {
      setMessage('Falha ao exportar LGPD.');
    }
  }

  async function handleAnonymize(id: string) {
    try {
      await apiRequest(`/lgpd/person/${id}/anonymize`, { method: 'POST' });
      queryClient.invalidateQueries({ queryKey: ['persons'] });
      setMessage('Pessoa anonimizada.');
    } catch {
      setMessage('Falha ao anonimizar (somente ADMIN).');
    }
  }

  async function handleUpload() {
    if (!uploadPersonId || !uploadFile) return;
    const formData = new FormData();
    formData.append('file', uploadFile);
    const token = localStorage.getItem('suas_access_token');
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api/v1'}/uploads/person/${uploadPersonId}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      },
    );

    if (res.ok) {
      setMessage('Documento enviado.');
      setUploadFile(null);
      setUploadPersonId('');
    } else {
      setMessage('Falha no upload.');
    }
  }

  const rows = personsQuery.data?.data ?? [];

  return (
    <AppShell title="Cadastro de Pessoas e Prontuário">
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Nova Pessoa">
          <PersonFormComponent
            onSubmit={async (v) => {
              await createMutation.mutateAsync(v);
            }}
            loading={createMutation.isPending}
          />
        </Panel>

        <Panel title="Upload de Documento">
          <div className="space-y-3">
            <select
              className="w-full rounded-md border border-slate-300 px-3 py-2"
              value={uploadPersonId}
              onChange={(e) => setUploadPersonId(e.target.value)}
            >
              <option value="">Selecione a pessoa</option>
              {rows.map((p: any) => (
                <option key={p.id} value={p.id}>
                  {p.firstName} {p.lastName}
                </option>
              ))}
            </select>

            <input
              type="file"
              accept=".pdf,image/*"
              onChange={(e) => setUploadFile(e.target.files?.[0] ?? null)}
            />

            <button className="rounded-md bg-slate-900 px-3 py-2 text-sm text-white" onClick={handleUpload}>
              Enviar Documento
            </button>
          </div>
        </Panel>
      </div>

      {message && <p className="mt-3 rounded-md bg-emerald-50 p-2 text-sm text-emerald-700">{message}</p>}

      <div className="mt-4">
        <Panel title="Pessoas cadastradas">
          {personsQuery.isLoading ? (
            <p>Carregando...</p>
          ) : personsQuery.error ? (
            <p className="text-rose-700">Erro ao carregar dados.</p>
          ) : (
            <PersonsTable data={rows} onExportLgpd={handleExport} onAnonymize={handleAnonymize} />
          )}
        </Panel>
      </div>
    </AppShell>
  );
}
