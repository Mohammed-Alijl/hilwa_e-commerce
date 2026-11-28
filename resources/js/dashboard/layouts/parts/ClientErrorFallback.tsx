import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';

/** Safe recovery screen outside Inertia's context when rendering the app fails. */
export function ClientErrorFallback() {
    const { t } = useTranslation();
    return (
        <main
            role="alert"
            className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-6 text-center text-foreground"
        >
            <h1 className="text-2xl font-semibold">{t('errors.500.title')}</h1>
            <p className="max-w-md text-sm text-muted">{t('errors.clientDescription')}</p>
            <Button onClick={() => window.location.reload()}>{t('errors.reload')}</Button>
        </main>
    );
}
