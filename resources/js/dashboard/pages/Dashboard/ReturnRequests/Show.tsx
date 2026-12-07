import { Head, Link } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { formatDate } from '@/lib/format';
import type { ReturnRequestsShowProps } from '@/types/return-requests';

const STATUS_TONE = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger',
    completed: 'neutral',
} as const;

const ReturnRequestsShow = Object.assign(
    function ReturnRequestsShowContent({ returnRequest }: ReturnRequestsShowProps): ReactElement {
        const { t, i18n } = useTranslation();
        const rows = [
            [t('returnRequests.show.order'), returnRequest.order_number ?? '—'],
            [t('returnRequests.show.customer'), returnRequest.customer_name ?? '—'],
            [
                t('returnRequests.show.requestedAt'),
                formatDate(returnRequest.requested_at, i18n.language),
            ],
            [
                t('returnRequests.show.resolvedAt'),
                returnRequest.resolved_at
                    ? formatDate(returnRequest.resolved_at, i18n.language)
                    : '—',
            ],
        ];
        return (
            <>
                <Head title={t('returnRequests.show.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <div className="flex items-center gap-3">
                                <h1 className="text-2xl font-semibold leading-tight text-foreground">
                                    {returnRequest.order_number ?? `#${returnRequest.id}`}
                                </h1>
                                <Badge tone={STATUS_TONE[returnRequest.status]}>
                                    {t(`returnRequests.status.${returnRequest.status}`)}
                                </Badge>
                            </div>
                            <p className="mt-1 text-sm text-muted">
                                {returnRequest.customer_name ?? '—'}
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button asChild>
                                <Link href={route('return-requests.edit', returnRequest.id)}>
                                    {t('returnRequests.show.editReturnRequest')}
                                </Link>
                            </Button>
                            <Button variant="outline" asChild>
                                <Link href={route('return-requests.index')}>
                                    {t('returnRequests.index.back')}
                                </Link>
                            </Button>
                        </div>
                    </header>
                    <Card>
                        <CardHeader>
                            <CardTitle>{t('returnRequests.show.title')}</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                                {rows.map(([label, value]) => (
                                    <div key={label}>
                                        <p className="text-xs font-medium uppercase tracking-wider text-muted">
                                            {label}
                                        </p>
                                        <p className="mt-1 text-sm text-foreground">{value}</p>
                                    </div>
                                ))}
                            </div>
                            <div>
                                <p className="text-xs font-medium uppercase tracking-wider text-muted">
                                    {t('returnRequests.show.reason')}
                                </p>
                                <p className="mt-1 text-sm text-foreground">
                                    {returnRequest.reason}
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </>
        );
    },
    { __scope: true },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default ReturnRequestsShow;
