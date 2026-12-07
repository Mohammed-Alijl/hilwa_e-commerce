import { Head, Link } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ReturnRequestForm } from '@/components/return-requests/ReturnRequestForm';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { ReturnRequestsFormProps } from '@/types/return-requests';

const ReturnRequestsEdit = Object.assign(
    function ReturnRequestsEditContent(props: ReturnRequestsFormProps): ReactElement {
        const { t } = useTranslation();
        const name = props.returnRequest?.order_number ?? `#${props.returnRequest?.id ?? ''}`;
        return (
            <>
                <Head title={t('returnRequests.edit.title', { name })} />
                <div className="space-y-6">
                    <header>
                        <h1 className="text-2xl font-semibold leading-tight text-foreground">
                            {t('returnRequests.edit.title', { name })}
                        </h1>
                        <p className="mt-1 text-sm text-muted">
                            <Link
                                href={route('return-requests.index')}
                                className="text-primary underline-offset-4 hover:underline"
                            >
                                {t('returnRequests.index.back')}
                            </Link>
                        </p>
                    </header>
                    <ReturnRequestForm {...props} />
                </div>
            </>
        );
    },
    { __scope: true },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default ReturnRequestsEdit;
