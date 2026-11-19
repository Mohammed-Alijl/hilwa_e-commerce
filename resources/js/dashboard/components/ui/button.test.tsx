import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './button';

describe('Button', () => {
    it('applies the requested variant classes', () => {
        render(<Button variant="primary">Save</Button>);

        expect(screen.getByRole('button', { name: 'Save' })).toHaveClass(
            'bg-primary',
            'text-primary-foreground',
        );
    });

    it('does not fire clicks while disabled', () => {
        const onClick = vi.fn();
        render(
            <Button disabled onClick={onClick}>
                Save
            </Button>,
        );

        fireEvent.click(screen.getByRole('button', { name: 'Save' }));

        expect(onClick).not.toHaveBeenCalled();
    });

    it('renders the child element as a link when asChild is set', () => {
        render(
            <Button asChild>
                <a href="/products">Products</a>
            </Button>,
        );

        const link = screen.getByRole('link', { name: 'Products' });

        expect(link).toHaveAttribute('href', '/products');
        expect(link).toHaveClass('bg-primary');
    });
});
