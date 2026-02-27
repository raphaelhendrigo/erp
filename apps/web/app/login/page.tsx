'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { apiRequest } from '@/lib/api';
import { saveSession } from '@/lib/storage';

const schema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(8, 'Senha obrigatória'),
});

type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: 'admin@demo.local',
      password: 'Admin#1234',
    },
  });

  async function onSubmit(values: FormData) {
    setError('');
    try {
      const res = await apiRequest<any>('/auth/login', {
        method: 'POST',
        noAuth: true,
        body: JSON.stringify(values),
      });
      saveSession({
        accessToken: res.accessToken,
        refreshToken: res.refreshToken,
        user: res.user,
      });
      router.push('/dashboard');
    } catch (e: any) {
      setError(e.message || 'Falha no login');
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="mb-2 text-2xl font-bold text-slate-900">SUAS SaaS PoC</h1>
        <p className="mb-4 text-sm text-slate-600">Acesse com uma conta demo</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" data-testid="login-form">
          <label className="block text-sm font-medium" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            className="w-full rounded-md border border-slate-300 px-3 py-2"
            {...register('email')}
          />
          {errors.email && <p className="text-xs text-rose-600">{errors.email.message}</p>}

          <label className="block text-sm font-medium" htmlFor="password">
            Senha
          </label>
          <input
            id="password"
            type="password"
            className="w-full rounded-md border border-slate-300 px-3 py-2"
            {...register('password')}
          />
          {errors.password && <p className="text-xs text-rose-600">{errors.password.message}</p>}

          {error && <p className="rounded-md bg-rose-50 p-2 text-xs text-rose-700">{error}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-md bg-teal-700 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-800"
          >
            {isSubmitting ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <div className="mt-4 rounded-md bg-slate-100 p-3 text-xs text-slate-600">
          <p>Demo:</p>
          <p>admin@demo.local / Admin#1234</p>
        </div>
      </div>
    </main>
  );
}
