'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { clearSession, getAccessToken, getCurrentUser } from '@/lib/storage';
import { apiRequest } from '@/lib/api';

const navItems = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/pessoas', label: 'Pessoas' },
  { href: '/familias', label: 'Famílias' },
  { href: '/atendimentos', label: 'Atendimentos' },
  { href: '/creas', label: 'CREAS/PAEFI' },
  { href: '/beneficios', label: 'Benefícios' },
  { href: '/acolhimentos', label: 'Acolhimento' },
  { href: '/chamados', label: 'Chamados' },
  { href: '/relatorios', label: 'Relatórios' },
  { href: '/integracoes', label: 'Integrações' },
  { href: '/auditoria', label: 'Auditoria' },
];

export function AppShell({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const token = getAccessToken();
    if (!token) {
      router.replace('/login');
      return;
    }
    setUser(getCurrentUser());
    setReady(true);
  }, [router]);

  async function onLogout() {
    try {
      await apiRequest('/auth/logout', { method: 'POST', body: JSON.stringify({}) });
    } catch {
      // noop
    }
    clearSession();
    router.replace('/login');
  }

  if (!ready) {
    return <div className="flex min-h-screen items-center justify-center">Carregando...</div>;
  }

  return (
    <div className="min-h-screen md:grid md:grid-cols-[260px_1fr]">
      <aside className="border-r border-slate-200 bg-slate-950 px-4 py-6 text-slate-100">
        <div className="mb-6">
          <h1 className="text-xl font-semibold">SUAS PoC</h1>
          <p className="text-xs text-slate-400">Gestão socioassistencial</p>
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`block rounded-md px-3 py-2 text-sm ${
                  active ? 'bg-teal-700 text-white' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <main className="p-4 md:p-6">
        <header className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
            <p className="text-xs text-slate-500">
              Usuário: {user?.name} ({user?.roles.join(', ')})
            </p>
          </div>
          <button
            onClick={onLogout}
            className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Sair
          </button>
        </header>

        {children}
      </main>
    </div>
  );
}
