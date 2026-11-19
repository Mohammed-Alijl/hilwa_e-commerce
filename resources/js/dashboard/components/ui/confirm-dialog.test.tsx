import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ConfirmDialog } from './confirm-dialog';

describe('ConfirmDialog', () => {
    it('calls onConfirm once when a destructive action is confirmed', () => {
        const onConfirm = vi.fn();

        render(
            <ConfirmDialog
                open
                title="Delete product"
                description="This cannot be undone."
                confirmLabel="Delete"
                cancelLabel="Cancel"
                destructive
                onConfirm={onConfirm}
                onOpenChange={() => undefined}
            />,
        );

        fireEvent.click(screen.getByRole('button', { name: 'Delete' }));

        expect(onConfirm).toHaveBeenCalledTimes(1);
    });
});
