import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { DashboardLayout } from './DashboardLayout';

const STORAGE_KEY = 'hilwa.dashboard.sidebar';

describe('DashboardLayout', () => {
    beforeEach(() => {
        window.localStorage.clear();
    });

    it('renders its children inside the main area of the shell', () => {
        render(
            <DashboardLayout>
                <p>Page content</p>
            </DashboardLayout>,
        );

        expect(screen.getByRole('main')).toHaveTextContent('Page content');
        expect(screen.getByRole('banner')).toBeInTheDocument();
    });

    it('toggles the sidebar and persists the collapsed value', () => {
        render(
            <DashboardLayout>
                <p>Page content</p>
            </DashboardLayout>,
        );

        const sidebar = screen.getByRole('complementary', { name: 'Sidebar' });
        expect(sidebar).toHaveAttribute('data-collapsed', 'false');

        fireEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }));

        expect(sidebar).toHaveAttribute('data-collapsed', 'true');
        expect(window.localStorage.getItem(STORAGE_KEY)).toBe('true');
    });

    it('restores the collapsed value on remount', () => {
        window.localStorage.setItem(STORAGE_KEY, 'true');

        render(
            <DashboardLayout>
                <p>Page content</p>
            </DashboardLayout>,
        );

        expect(screen.getByRole('complementary', { name: 'Sidebar' })).toHaveAttribute(
            'data-collapsed',
            'true',
        );
        expect(screen.getByRole('button', { name: 'Expand sidebar' })).toBeInTheDocument();
    });
});
