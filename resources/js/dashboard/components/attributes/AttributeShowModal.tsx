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
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { usePermissions } from '@/hooks/use-permissions';
import type { AttributeRow } from '@/types/attributes';

export type AttributeShowModalProps = {
    attribute: AttributeRow | null;
    onClose: () => void;
};

/** Modal view of an attribute: summary, translations and values, no page change. */
export function AttributeShowModal({
    attribute,
    onClose,
}: AttributeShowModalProps): ReactElement | null {
    const { t } = useTranslation();
    const { can } = usePermissions();

    if (!attribute) {
        return null;
    }

    return (
        <Dialog
            open={attribute !== null}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            <DialogContent
                closeLabel={t('common.close')}
                className="max-h-[calc(100vh-3rem)] max-w-3xl overflow-y-auto"
            >
                <DialogHeader>
                    <DialogTitle>{t('attributes.show.title')}</DialogTitle>
                    <DialogDescription>#{attribute.id}</DialogDescription>
                </DialogHeader>

                <div className="mt-4 flex items-center gap-4 border-b border-subtle pb-5">
                    <div className="space-y-2">
                        <p className="text-xl font-semibold text-foreground">{attribute.name}</p>
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge tone={attribute.status ? 'success' : 'neutral'}>
                                {attribute.status
                                    ? t('attributes.status.active')
                                    : t('attributes.status.inactive')}
                            </Badge>
                            <Badge tone="info">{attribute.frontend_type}</Badge>
                        </div>
                    </div>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <dl className="space-y-2 text-sm">
                        <div className="flex justify-between gap-3">
                            <dt className="text-muted">{t('attributes.show.displayOrder')}</dt>
                            <dd className="tabular-nums">{attribute.display_order}</dd>
                        </div>
                        <div className="flex justify-between gap-3">
                            <dt className="text-muted">{t('attributes.show.frontendType')}</dt>
                            <dd>{attribute.frontend_type}</dd>
                        </div>
                        <div className="flex justify-between gap-3">
                            <dt className="text-muted">{t('attributes.show.status')}</dt>
                            <dd>
                                {attribute.status
                                    ? t('attributes.status.active')
                                    : t('attributes.status.inactive')}
                            </dd>
                        </div>
                    </dl>

                    <div className="space-y-2 text-sm">
                        <p className="text-xs font-medium text-muted">
                            {t('attributes.show.translations')}
                        </p>
                        {Object.entries(attribute.name_translations).map(([code, name]) => (
                            <div key={code} className="flex justify-between gap-3">
                                <span className="text-muted">{code.toUpperCase()}</span>
                                <dd>{name}</dd>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="mt-5 space-y-2">
                    <div className="flex items-baseline justify-between gap-3">
                        <p className="text-xs font-medium text-muted">
                            {t('attributes.show.values')}
                        </p>
                        <p className="text-xs text-muted">
                            {t('attributes.show.valueCount', { count: attribute.values.length })}
                        </p>
                    </div>
                    {attribute.values.length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>{t('attributes.table.name')}</TableHead>
                                    <TableHead>{t('attributes.table.frontendTypeValue')}</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {attribute.values.map((value) => (
                                    <TableRow key={value.id}>
                                        <TableCell>{value.name}</TableCell>
                                        <TableCell>{value.frontend_type_value}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : (
                        <p className="text-sm text-muted">{t('attributes.show.noValues')}</p>
                    )}
                </div>

                <DialogFooter>
                    <Button type="button" variant="outline" onClick={onClose}>
                        {t('common.close')}
                    </Button>
                    {can('edit_attribute') ? (
                        <Button asChild>
                            <Link href={route('attributes.edit', attribute.id)}>
                                {t('attributes.show.edit')}
                            </Link>
                        </Button>
                    ) : null}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
