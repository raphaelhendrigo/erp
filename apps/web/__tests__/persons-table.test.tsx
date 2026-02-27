import { fireEvent, render, screen } from '@testing-library/react';
import { PersonsTable } from '../components/persons-table';

const data = [
  {
    id: '1',
    firstName: 'Ana',
    lastName: 'Silva',
    cpfMasked: '***.123.456-**',
    phone: '(11) 99999-0001',
    city: 'Campinas',
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    firstName: 'Bruno',
    lastName: 'Souza',
    cpfMasked: '***.222.333-**',
    phone: '(11) 99999-0002',
    city: 'Santos',
    createdAt: new Date().toISOString(),
  },
];

describe('PersonsTable', () => {
  it('filtra por nome', () => {
    render(<PersonsTable data={data} onExportLgpd={jest.fn()} onAnonymize={jest.fn()} />);

    fireEvent.change(screen.getByTestId('persons-filter'), { target: { value: 'Ana' } });

    expect(screen.getByText(/Ana Silva/)).toBeInTheDocument();
    expect(screen.queryByText(/Bruno Souza/)).not.toBeInTheDocument();
  });
});
