import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Toast, ToastClose, ToastProvider, ToastTitle, ToastViewport } from '@/components/ui/toast';
import { useFlash, type FlashNotice } from '@/hooks/use-flash';

/** Server flash messages, deduplicated by visit and announced with the appropriate urgency. */
export function FlashToasts() {
    const { t } = useTranslation();
    const [notice, setNotice] = useState<(FlashNotice & { id: number }) | null>(null);
    const notify = useCallback((next: FlashNotice) => {
        setNotice((previous) => ({ ...next, id: (previous?.id ?? 0) + 1 }));
    }, []);
    useFlash(notify);

    return (
        <ToastProvider label={t('shell.notification')}>
            {notice ? (
                <Toast key={notice.id} type={notice.error ? 'foreground' : 'background'}>
                    <ToastTitle className={notice.error ? 'text-danger' : undefined}>
                        {notice.message}
                    </ToastTitle>
                    <ToastClose closeLabel={t('common.close')} />
                </Toast>
            ) : null}
            <ToastViewport
                label={t('shell.notifications')}
                className="max-w-[calc(100vw-2rem)] sm:max-w-sm"
            />
        </ToastProvider>
    );
}
