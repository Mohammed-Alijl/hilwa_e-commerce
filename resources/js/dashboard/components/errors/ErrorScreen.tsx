import { Head, Link } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';

/** A status-specific recovery page; never renders raw exception details. */
export function ErrorScreen({ status }: { status: 403 | 404 | 500 }) {
    const { t } = useTranslation();
    const title = t(`errors.${status}.title`);
    return (
        <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-6 text-center text-foreground">
            <Head title={title} />
            <p className="text-sm text-muted">{t('errors.code', { status })}</p>
            <h1 className="text-2xl font-semibold">{title}</h1>
            <p className="max-w-md text-sm text-muted">{t(`errors.${status}.description`)}</p>
            <Button asChild>
                <Link href={route('dashboard')}>{t('errors.backToDashboard')}</Link>
            </Button>
        </main>
    );
}
