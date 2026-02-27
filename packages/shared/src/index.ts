import { z } from 'zod';

export const roleEnum = z.enum(['ADMIN', 'GESTOR', 'TECNICO', 'LEITURA']);

export const personSchema = z.object({
  firstName: z.string().min(2, 'Nome obrigatório'),
  lastName: z.string().min(2, 'Sobrenome obrigatório'),
  cpf: z
    .string()
    .min(11, 'CPF inválido')
    .max(14, 'CPF inválido')
    .transform((v) => v.replace(/\D/g, '')),
  nis: z
    .string()
    .optional()
    .transform((v) => (v ? v.replace(/\D/g, '') : undefined)),
  birthDate: z.string().min(10, 'Data de nascimento obrigatória'),
  sex: z.enum(['F', 'M', 'OUTRO']),
  phone: z.string().min(10, 'Telefone obrigatório'),
  email: z.string().email('Email inválido').optional().or(z.literal('')),
  addressLine: z.string().min(3, 'Endereço obrigatório'),
  city: z.string().min(2, 'Cidade obrigatória'),
  state: z.string().length(2, 'UF inválida'),
  zipCode: z.string().min(8, 'CEP inválido'),
});

export type PersonForm = z.infer<typeof personSchema>;

export const attendanceSchema = z.object({
  personId: z.string().optional(),
  familyId: z.string().optional(),
  unitId: z.string().min(1),
  technicianId: z.string().min(1),
  type: z.enum(['ACOLHIDA', 'VISITA', 'ACOMPANHAMENTO']),
  summary: z.string().min(3),
  referral: z.string().optional(),
  occurredAt: z.string().datetime(),
  baseLegal: z.string().min(3),
});

export type AttendanceForm = z.infer<typeof attendanceSchema>;

export const ticketSchema = z.object({
  category: z.string().min(3),
  severity: z.enum(['P1', 'P2', 'P3', 'P4']),
  description: z.string().min(5),
});

export type TicketForm = z.infer<typeof ticketSchema>;

export type PaginationQuery = {
  page?: number;
  pageSize?: number;
  search?: string;
};
