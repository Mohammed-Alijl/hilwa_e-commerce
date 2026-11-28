import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { AppErrorBoundary } from './AppErrorBoundary';

function BrokenPage(): never {
    throw new Error('private client error');
}

it('replaces a broken React render with a safe, labelled reload action', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    render(
        <AppErrorBoundary>
            <BrokenPage />
        </AppErrorBoundary>,
    );
    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reload page' })).toBeInTheDocument();
    expect(screen.queryByText('private client error')).not.toBeInTheDocument();
    consoleError.mockRestore();
});
