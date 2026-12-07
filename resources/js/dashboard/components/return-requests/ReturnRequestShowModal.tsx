import { Link } from '@inertiajs/react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { usePermissions } from '@/hooks/use-permissions';
import { formatDate } from '@/lib/format';
import type { ReturnRequestRow } from '@/types/return-requests';

type Props = { request: ReturnRequestRow | null; onClose: () => void };

const STATUS_TONE = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger',
    completed: 'neutral',
} as const;

/** Modal view of a return request. */
export function ReturnRequestShowModal({ request, onClose }: Props): ReactElement | null {
    const { t, i18n } = useTranslation();
    const { can } = usePermissions();
    if (!request) return null;

    const rows = [
        [t('returnRequests.show.order'), request.order_number ?? '—'],
        [t('returnRequests.show.customer'), request.customer_name ?? '—'],
        [t('returnRequests.show.requestedAt'), formatDate(request.requested_at, i18n.language)],
        [
            t('returnRequests.show.resolvedAt'),
            request.resolved_at ? formatDate(request.resolved_at, i18n.language) : '—',
        ],
    ];

    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            <DialogContent
                closeLabel={t('common.close')}
                className="max-h-[calc(100vh-3rem)] overflow-y-auto"
            >
                <DialogHeader>
                    <DialogTitle>{t('returnRequests.show.title')}</DialogTitle>
                    <DialogDescription>#{request.id}</DialogDescription>
                </DialogHeader>

                <div className="mt-4 flex flex-wrap items-center gap-3 border-b border-subtle pb-5">
                    <p className="text-2xl font-semibold text-foreground">
                        {request.order_number ?? `#${request.id}`}
                    </p>
                    <Badge tone={STATUS_TONE[request.status]}>
                        {t(`returnRequests.status.${request.status}`)}
                    </Badge>
                </div>

                <dl className="mt-5 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                    {rows.map(([label, value]) => (
                        <div key={label} className="flex justify-between gap-3">
                            <dt className="text-muted">{label}</dt>
                            <dd className="font-medium text-foreground">{value}</dd>
                        </div>
                    ))}
                </dl>
                <div className="mt-4">
                    <p className="text-xs font-medium uppercase tracking-wider text-muted">
                        {t('returnRequests.show.reason')}
                    </p>
                    <p className="mt-1 text-sm text-foreground">{request.reason}</p>
                </div>

                <DialogFooter>
                    <Button type="button" variant="outline" onClick={onClose}>
                        {t('common.close')}
                    </Button>
                    {can('edit_return') ? (
                        <Button asChild>
                            <Link href={route('return-requests.edit', request.id)}>
                                {t('returnRequests.show.editReturnRequest')}
                            </Link>
                        </Button>
                    ) : null}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
