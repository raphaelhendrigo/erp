'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { personSchema, PersonForm } from '@suas/shared';
import { formatCpf, formatPhone } from '@/lib/masks';

export function PersonFormComponent({
  onSubmit,
  loading,
}: {
  onSubmit: (values: PersonForm) => Promise<void>;
  loading?: boolean;
}) {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    reset,
  } = useForm<PersonForm>({
    resolver: zodResolver(personSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      cpf: '',
      nis: '',
      birthDate: '1990-01-01',
      sex: 'F',
      phone: '',
      email: '',
      addressLine: '',
      city: 'Cidade Exemplo',
      state: 'SP',
      zipCode: '13000000',
    },
  });

  return (
    <form
      onSubmit={handleSubmit(async (values) => {
        await onSubmit(values);
        reset();
      })}
      className="grid gap-3 md:grid-cols-2"
      data-testid="person-form"
    >
      <Field label="Nome" error={errors.firstName?.message}>
        <input className="input" {...register('firstName')} />
      </Field>

      <Field label="Sobrenome" error={errors.lastName?.message}>
        <input className="input" {...register('lastName')} />
      </Field>

      <Field label="CPF" error={errors.cpf?.message}>
        <input
          className="input"
          {...register('cpf')}
          onChange={(e) => setValue('cpf', formatCpf(e.target.value))}
          aria-label="CPF"
        />
      </Field>

      <Field label="NIS (opcional)" error={errors.nis?.message}>
        <input className="input" {...register('nis')} />
      </Field>

      <Field label="Data de Nascimento" error={errors.birthDate?.message}>
        <input type="date" className="input" {...register('birthDate')} />
      </Field>

      <Field label="Sexo" error={errors.sex?.message}>
        <select className="input" {...register('sex')}>
          <option value="F">Feminino</option>
          <option value="M">Masculino</option>
          <option value="OUTRO">Outro</option>
        </select>
      </Field>

      <Field label="Telefone" error={errors.phone?.message}>
        <input
          className="input"
          {...register('phone')}
          onChange={(e) => setValue('phone', formatPhone(e.target.value))}
          aria-label="Telefone"
        />
      </Field>

      <Field label="Email" error={errors.email?.message}>
        <input className="input" type="email" {...register('email')} />
      </Field>

      <Field label="Endereço" error={errors.addressLine?.message}>
        <input className="input" {...register('addressLine')} />
      </Field>

      <Field label="Cidade" error={errors.city?.message}>
        <input className="input" {...register('city')} />
      </Field>

      <Field label="UF" error={errors.state?.message}>
        <input className="input" {...register('state')} />
      </Field>

      <Field label="CEP" error={errors.zipCode?.message}>
        <input className="input" {...register('zipCode')} />
      </Field>

      <div className="md:col-span-2">
        <button
          type="submit"
          className="rounded-md bg-teal-700 px-4 py-2 text-white"
          disabled={loading}
        >
          {loading ? 'Salvando...' : 'Salvar Pessoa'}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="grid gap-1 text-sm">
      <span className="font-medium text-slate-700">{label}</span>
      {children}
      {error && <span className="text-xs text-rose-600">{error}</span>}
    </label>
  );
}
