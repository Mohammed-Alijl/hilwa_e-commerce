import { usePage } from '@inertiajs/react';
import { useEffect, useRef } from 'react';

export type FlashNotice = { message: string; error: boolean };

/** Emits one transient notification per Inertia page object, not per component render. */
export function useFlash(onFlash: (notice: FlashNotice) => void): void {
    const page = usePage();
    const seen = useRef<typeof page>();

    useEffect(() => {
        if (seen.current === page) return;
        seen.current = page;
        const flash = page.props.flash;
        const message = flash?.error ?? flash?.success;
        if (message) onFlash({ message, error: !!flash.error });
    }, [page, onFlash]);
}
