import { Head, Link, router } from '@inertiajs/react';
import { useState, type ReactElement, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { AttributeFilters } from '@/components/attributes/AttributeFilters';
import { AttributeShowModal } from '@/components/attributes/AttributeShowModal';
import { AttributeTable } from '@/components/attributes/AttributeTable';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Pagination } from '@/components/ui/pagination';
import { usePermissions } from '@/hooks/use-permissions';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { AttributesIndexProps, AttributeRow, AttributeSummary } from '@/types/attributes';

/** Attribute catalog list with server-owned search, pagination and permission-gated actions. */
const AttributesIndex = Object.assign(
    function AttributesIndexContent({ attributes, filters }: AttributesIndexProps): ReactElement {
        const { t, i18n } = useTranslation();
        const { can } = usePermissions();
        const number = new Intl.NumberFormat(i18n.language);
        const [attributeToDelete, setAttributeToDelete] = useState<AttributeSummary | null>(null);
        const [attributeToShow, setAttributeToShow] = useState<AttributeRow | null>(null);
        const canCreate = can('add_attribute');
        const canEdit = can('edit_attribute');

        function confirmDelete(): void {
            if (!attributeToDelete) {
                return;
            }

            router.delete(route('attributes.destroy', attributeToDelete.id), {
                preserveScroll: true,
                onFinish: () => setAttributeToDelete(null),
            });
        }

        return (
            <>
                <Head title={t('attributes.index.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <h1 className="text-2xl font-semibold text-foreground">
                                {t('attributes.index.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('attributes.index.description')}
                            </p>
                        </div>
                        {canCreate ? (
                            <Button asChild>
                                <Link href={route('attributes.create')}>
                                    {t('attributes.index.create')}
                                </Link>
                            </Button>
                        ) : null}
                    </header>

                    <AttributeFilters filters={filters} />

                    <Card className="overflow-hidden">
                        {attributes.data.length > 0 ? (
                            <div className="border-b border-subtle px-4 py-3 text-sm text-muted sm:px-5">
                                {t('attributes.index.results', {
                                    from: number.format(attributes.from ?? 0),
                                    to: number.format(attributes.to ?? 0),
                                    total: number.format(attributes.total),
                                })}
                            </div>
                        ) : null}
                        <AttributeTable
                            attributes={attributes.data}
                            canEdit={canEdit}
                            onView={setAttributeToShow}
                            onDelete={can('delete_attribute') ? setAttributeToDelete : undefined}
                            emptyAction={
                                canCreate ? (
                                    <Button asChild size="sm">
                                        <Link href={route('attributes.create')}>
                                            {t('attributes.index.create')}
                                        </Link>
                                    </Button>
                                ) : undefined
                            }
                        />
                        {attributes.last_page > 1 ? (
                            <div className="border-t border-subtle p-4 sm:px-5">
                                <Pagination links={attributes.links} />
                            </div>
                        ) : null}
                    </Card>

                    <AttributeShowModal
                        attribute={attributeToShow}
                        onClose={() => setAttributeToShow(null)}
                    />

                    <ConfirmDialog
                        open={attributeToDelete !== null}
                        title={t('attributes.index.delete.title')}
                        description={t('attributes.index.delete.description', {
                            name: attributeToDelete?.name ?? '',
                        })}
                        confirmLabel={t('attributes.actions.delete')}
                        cancelLabel={t('attributes.actions.cancel')}
                        destructive
                        onConfirm={confirmDelete}
                        onOpenChange={(open) => {
                            if (!open) {
                                setAttributeToDelete(null);
                            }
                        }}
                    />
                </div>
            </>
        );
    },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default AttributesIndex;
