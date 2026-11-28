import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FlashToasts } from '@/layouts/parts/FlashToasts';

const state = vi.hoisted(() => ({
    page: {
        url: '/admin',
        props: { flash: { success: null as string | null, error: null as string | null } },
    },
}));
vi.mock('@inertiajs/react', () => ({ usePage: () => state.page }));

beforeEach(() => {
    state.page = { url: '/admin', props: { flash: { success: null, error: null } } };
});

describe('useFlash', () => {
    it('announces one success toast politely', async () => {
        state.page.props.flash.success = 'Saved successfully';
        render(<FlashToasts />);
        const announcement = await screen.findByRole('status');
        await waitFor(() => expect(announcement).toHaveTextContent('Saved successfully'));
        expect(announcement).toHaveAttribute('aria-live', 'polite');
        expect(screen.getAllByRole('status')).toHaveLength(1);
    });

    it('announces an error assertively without rewriting the server message', async () => {
        state.page.props.flash.error = 'Could not save';
        render(<FlashToasts />);
        const announcement = await screen.findByRole('status');
        await waitFor(() => expect(announcement).toHaveTextContent('Could not save'));
        expect(announcement).toHaveAttribute('aria-live', 'assertive');
    });

    it('does not reopen a dismissed flash on a rerender but shows it on the next visit', async () => {
        state.page.props.flash.success = 'Saved successfully';
        const { rerender } = render(<FlashToasts />);
        fireEvent.click(await screen.findByRole('button', { name: 'Close' }));
        rerender(<FlashToasts />);
        expect(screen.queryByRole('button', { name: 'Close' })).not.toBeInTheDocument();

        state.page = {
            url: '/admin',
            props: { flash: { success: 'Saved successfully', error: null } },
        };
        rerender(<FlashToasts />);
        expect(await screen.findByRole('button', { name: 'Close' })).toBeInTheDocument();
    });
});
