import { fireEvent, render, screen } from '@testing-library/react';
import { useState, type ReactElement } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { FileUpload } from './file-upload';

function Harness(): ReactElement {
    const [files, setFiles] = useState<File[]>([]);

    return (
        <FileUpload
            id="photos"
            label="Photos"
            multiple
            files={files}
            onFilesChange={setFiles}
        />
    );
}

describe('FileUpload', () => {
    it('appends dropped files and removes them individually', () => {
        render(<Harness />);
        const browse = screen.getByRole('button', { name: 'Browse' });
        const zone = browse.parentElement;
        expect(zone).not.toBeNull();
        if (!zone) throw new Error('Drop zone is missing');

        fireEvent.dragOver(zone);
        fireEvent.drop(zone, {
            dataTransfer: { files: [new File(['one'], 'one.png', { type: 'image/png' })] },
        });
        fireEvent.drop(zone, {
            dataTransfer: { files: [new File(['two'], 'two.png', { type: 'image/png' })] },
        });

        expect(screen.getByText('one.png')).toBeInTheDocument();
        expect(screen.getByText('two.png')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Remove one.png' }));

        expect(screen.queryByText('one.png')).not.toBeInTheDocument();
        expect(screen.getByText('two.png')).toBeInTheDocument();
    });

    it('exposes a focusable native browse button that activates the file input', () => {
        render(<Harness />);
        const browse = screen.getByRole('button', { name: 'Browse' });
        const input = screen.getByLabelText('Photos');
        const click = vi.spyOn(input, 'click').mockImplementation(() => {});

        expect(browse.tagName).toBe('BUTTON');
        expect(browse).not.toHaveAttribute('tabindex', '-1');
        browse.focus();
        expect(browse).toHaveFocus();
        fireEvent.click(browse);

        expect(click).toHaveBeenCalledTimes(1);
    });
});
