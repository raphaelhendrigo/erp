'use client';

import { useMemo, useState } from 'react';

type PersonRow = {
  id: string;
  firstName: string;
  lastName: string;
  cpfMasked: string;
  phone: string;
  city: string;
  createdAt: string;
};

export function PersonsTable({
  data,
  onExportLgpd,
  onAnonymize,
}: {
  data: PersonRow[];
  onExportLgpd: (id: string) => void;
  onAnonymize: (id: string) => void;
}) {
  const [filter, setFilter] = useState('');

  const filtered = useMemo(() => {
    return data.filter((row) => {
      const fullName = `${row.firstName} ${row.lastName}`.toLowerCase();
      return (
        fullName.includes(filter.toLowerCase()) || row.cpfMasked.includes(filter) || row.city.includes(filter)
      );
    });
  }, [data, filter]);

  return (
    <div className="space-y-3" data-testid="persons-table">
      <input
        placeholder="Buscar por nome/cidade/CPF"
        className="w-full rounded-md border border-slate-300 px-3 py-2"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        data-testid="persons-filter"
      />

      {filtered.length === 0 ? (
        <p className="rounded-md bg-slate-50 p-3 text-sm text-slate-500">Sem dados.</p>
      ) : (
        <div className="overflow-auto rounded-md border border-slate-200">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-slate-100 text-left">
              <tr>
                <th className="px-3 py-2">Nome</th>
                <th className="px-3 py-2">CPF</th>
                <th className="px-3 py-2">Telefone</th>
                <th className="px-3 py-2">Cidade</th>
                <th className="px-3 py-2">Criado em</th>
                <th className="px-3 py-2">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.id} className="border-t border-slate-100">
                  <td className="px-3 py-2">{row.firstName} {row.lastName}</td>
                  <td className="px-3 py-2">{row.cpfMasked}</td>
                  <td className="px-3 py-2">{row.phone}</td>
                  <td className="px-3 py-2">{row.city}</td>
                  <td className="px-3 py-2">{new Date(row.createdAt).toLocaleDateString('pt-BR')}</td>
                  <td className="px-3 py-2">
                    <div className="flex gap-2">
                      <button
                        className="rounded bg-slate-900 px-2 py-1 text-xs text-white"
                        onClick={() => onExportLgpd(row.id)}
                      >
                        Exportar LGPD
                      </button>
                      <button
                        className="rounded bg-rose-700 px-2 py-1 text-xs text-white"
                        onClick={() => onAnonymize(row.id)}
                      >
                        Anonimizar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
