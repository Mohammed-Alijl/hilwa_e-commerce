import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FieldError } from './field-error';
import { Input } from './input';
import { Label } from './label';

describe('Field', () => {
    it('associates the error message with the input', () => {
        render(
            <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" aria-invalid aria-describedby="email-error" />
                <FieldError id="email-error">Enter a valid email address.</FieldError>
            </div>,
        );

        const input = screen.getByRole('textbox', { name: 'Email' });

        expect(input).toHaveAttribute('aria-invalid', 'true');
        expect(input).toHaveAccessibleDescription('Enter a valid email address.');
    });
});
