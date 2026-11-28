import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DataTable } from './DataTable';

type Row = { id: number; name: string };

const columns = [{ id: 'name', header: 'Name', cell: (row: Row) => row.name }];

describe('DataTable', () => {
    it('renders headers and typed rows', () => {
        render(
            <DataTable
                columns={columns}
                rows={[{ id: 1, name: 'Hilwa' }]}
                rowKey={(row) => String(row.id)}
                emptyTitle="No rows"
            />,
        );

        expect(screen.getByRole('columnheader', { name: 'Name' })).toBeInTheDocument();
        expect(screen.getByText('Hilwa')).toBeInTheDocument();
    });

    it('renders an empty state when rows are empty', () => {
        render(
            <DataTable
                columns={columns}
                rows={[]}
                rowKey={(row) => String(row.id)}
                emptyTitle="No products"
                emptyDescription="Create a product to begin"
            />,
        );

        expect(screen.getByText('No products')).toBeInTheDocument();
        expect(screen.getByText('Create a product to begin')).toBeInTheDocument();
    });

    it('renders loading rows without empty-state text', () => {
        render(
            <DataTable
                columns={columns}
                rows={[]}
                rowKey={(row) => String(row.id)}
                emptyTitle="No products"
                loading
            />,
        );

        expect(screen.queryByText('No products')).not.toBeInTheDocument();
        expect(screen.getAllByRole('row')).toHaveLength(6);
    });
});
