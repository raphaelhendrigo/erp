import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { PersonFormComponent } from '../components/person-form';

describe('PersonFormComponent', () => {
  it('valida campos obrigatórios', async () => {
    const onSubmit = jest.fn().mockResolvedValue(undefined);
    render(<PersonFormComponent onSubmit={onSubmit} />);

    fireEvent.click(screen.getByRole('button', { name: /salvar pessoa/i }));

    await waitFor(() => {
      expect(screen.getByText(/^Nome obrigatório$/i)).toBeInTheDocument();
      expect(screen.getByText(/^Sobrenome obrigatório$/i)).toBeInTheDocument();
    });

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('aplica máscara de CPF', async () => {
    const onSubmit = jest.fn().mockResolvedValue(undefined);
    render(<PersonFormComponent onSubmit={onSubmit} />);

    const cpfInput = screen.getByLabelText(/cpf/i);
    fireEvent.change(cpfInput, { target: { value: '12345678901' } });

    await waitFor(() => {
      expect((cpfInput as HTMLInputElement).value).toBe('123.456.789-01');
    });
  });
});
