import { type ReactElement } from 'react';
import { FieldError } from './field-error';
import { Button } from './button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from './dialog';

export type ConfirmDialogProps = {
    open: boolean;
    title: string;
    description: string;
    confirmLabel: string;
    cancelLabel: string;
    /** Styles the confirm action as destructive and sets no extra behaviour. */
    destructive?: boolean;
    /** Optional server validation message shown inside the open dialog. */
    error?: string;
    onConfirm: () => void;
    onOpenChange: (open: boolean) => void;
};

/** Accessible replacement for window.confirm; the caller owns the open state. */
export function ConfirmDialog({
    open,
    title,
    description,
    confirmLabel,
    cancelLabel,
    destructive = false,
    error,
    onConfirm,
    onOpenChange,
}: ConfirmDialogProps): ReactElement {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{description}</DialogDescription>
                </DialogHeader>
                <FieldError>{error}</FieldError>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        {cancelLabel}
                    </Button>
                    <Button variant={destructive ? 'danger' : 'primary'} onClick={onConfirm}>
                        {confirmLabel}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
