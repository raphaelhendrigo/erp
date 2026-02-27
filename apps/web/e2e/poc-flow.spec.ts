import { expect, test } from '@playwright/test';

test('fluxo PoC: login -> pessoa -> atendimento -> chamado -> export csv', async ({ page }) => {
  await page.goto('/login');

  await page.getByLabel('Email').fill('admin@demo.local');
  await page.getByLabel('Senha').fill('Admin#1234');
  await page.getByRole('button', { name: 'Entrar' }).click();

  await expect(page).toHaveURL(/dashboard/);

  await page.getByRole('link', { name: 'Pessoas' }).click();
  await expect(page).toHaveURL(/pessoas/);

  await page.getByLabel('Nome').fill('Teste');
  await page.getByLabel('Sobrenome').fill('Playwright');
  await page.getByLabel('CPF').fill('12345678901');
  await page.getByLabel('Data de Nascimento').fill('1990-01-01');
  await page.getByLabel('Telefone').fill('11999990000');
  await page.getByLabel('Endereço').fill('Rua Teste 100');
  await page.getByLabel('Cidade').fill('Cidade Exemplo');
  await page.getByLabel('UF').fill('SP');
  await page.getByLabel('CEP').fill('13000000');
  await page.getByRole('button', { name: 'Salvar Pessoa' }).click();

  await page.getByRole('link', { name: 'Atendimentos' }).click();
  await page.getByTestId('create-attendance-btn').click();

  await page.getByRole('link', { name: 'Chamados' }).click();
  await page.getByTestId('create-ticket-btn').click();

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByTestId('export-csv-btn').click(),
  ]);

  expect(download.suggestedFilename()).toContain('tickets');
});
