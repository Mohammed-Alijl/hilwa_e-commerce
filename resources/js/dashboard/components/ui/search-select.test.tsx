import { fireEvent, render, screen } from '@testing-library/react';
import { useState, type ReactElement } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { SearchSelect } from './search-select';

function Harness(): ReactElement {
    const [value, setValue] = useState('');

    return (
        <SearchSelect
            value={value}
            onValueChange={setValue}
            loadOptions={vi.fn(async () => [
                { value: '1', label: 'Doha' },
                { value: '2', label: 'Dubai' },
            ])}
            placeholder="Select city"
            searchPlaceholder="Search cities"
            loadingLabel="Loading cities"
            emptyLabel="No cities"
            errorLabel="Failed to load cities"
            aria-label="City"
        />
    );
}

describe('SearchSelect', () => {
    it('loads options when opened and shows the chosen option', async () => {
        render(<Harness />);

        fireEvent.click(screen.getByRole('combobox', { name: 'City' }));
        fireEvent.click(await screen.findByRole('option', { name: 'Doha' }));

        expect(screen.getByRole('combobox', { name: 'City' })).toHaveTextContent('Doha');
        expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });
});
