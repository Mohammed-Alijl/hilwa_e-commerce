import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from './dialog';

function DialogHarness() {
    const [open, setOpen] = useState(false);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger>Open dialog</DialogTrigger>
            <DialogContent>
                <DialogTitle>Delete product</DialogTitle>
                <DialogDescription>This cannot be undone.</DialogDescription>
                <button type="button">Confirm</button>
            </DialogContent>
        </Dialog>
    );
}

describe('Dialog', () => {
    it('opens as a modal and traps focus inside', async () => {
        render(<DialogHarness />);

        fireEvent.click(screen.getByRole('button', { name: 'Open dialog' }));

        const dialog = await screen.findByRole('dialog');

        expect(dialog).toHaveAttribute('aria-modal', 'true');
        expect(dialog).toContainElement(document.activeElement as HTMLElement);
    });

    it('closes on Escape and returns focus to the trigger', async () => {
        render(<DialogHarness />);

        const trigger = screen.getByRole('button', { name: 'Open dialog' });
        fireEvent.click(trigger);
        await screen.findByRole('dialog');

        fireEvent.keyDown(document, { key: 'Escape' });

        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
        expect(trigger).toHaveFocus();
    });
});
