export function normalizeDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export function maskCpf(cpf: string): string {
  const digits = normalizeDigits(cpf);
  if (digits.length < 11) return '***.***.***-**';
  return `***.${digits.slice(3, 6)}.${digits.slice(6, 9)}-**`;
}

export function nowPlusMinutes(minutes: number): Date {
  return new Date(Date.now() + minutes * 60000);
}
