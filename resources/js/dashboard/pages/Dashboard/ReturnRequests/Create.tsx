import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ReturnRequestForm } from '@/components/return-requests/ReturnRequestForm';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { ReturnRequestsFormProps } from '@/types/return-requests';

/** Renders the return request create page. */
const ReturnRequestsCreate = Object.assign(
    function ReturnRequestsCreateContent(props: ReturnRequestsFormProps) {
        const { t } = useTranslation();

        return (
            <>
                <Head title={t('returnRequests.form.create.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold leading-tight text-foreground">
                                {t('returnRequests.form.create.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('returnRequests.form.create.description')}
                            </p>
                        </div>
                        <a
                            href={route('return-requests.index')}
                            className="text-sm text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t('returnRequests.index.back')}
                        </a>
                    </header>
                    <ReturnRequestForm orders={props.orders} />
                </div>
            </>
        );
    },
    { __scope: true },
    {
        layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout>,
    },
);

export default ReturnRequestsCreate;
