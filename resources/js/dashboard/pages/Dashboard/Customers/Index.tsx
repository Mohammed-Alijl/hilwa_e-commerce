import { Head, Link, router } from '@inertiajs/react';
import { useState, type ReactElement, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { CustomerFilters } from '@/components/customers/CustomerFilters';
import { CustomerShowModal } from '@/components/customers/CustomerShowModal';
import { CustomerTable } from '@/components/customers/CustomerTable';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Pagination } from '@/components/ui/pagination';
import { usePermissions } from '@/hooks/use-permissions';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { CustomerSummary, CustomersIndexProps } from '@/types/customers';

/** Customer list with server-owned search, pagination and permission-gated actions. */
const CustomersIndex = Object.assign(
    function CustomersIndexContent({ customers, filters }: CustomersIndexProps): ReactElement {
        const { t, i18n } = useTranslation();
        const { can } = usePermissions();
        const number = new Intl.NumberFormat(i18n.language);
        const [customerToDelete, setCustomerToDelete] = useState<CustomerSummary | null>(null);
        const [customerToShow, setCustomerToShow] = useState<CustomerSummary | null>(null);
        const canCreate = can('add_customer');
        const canEdit = can('edit_customer');

        function confirmDelete(): void {
            if (!customerToDelete) {
                return;
            }

            router.delete(route('customers.destroy', customerToDelete.id), {
                preserveScroll: true,
                onFinish: () => setCustomerToDelete(null),
            });
        }

        return (
            <>
                <Head title={t('customers.index.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <h1 className="text-2xl font-semibold text-foreground">
                                {t('customers.index.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('customers.index.description')}
                            </p>
                        </div>
                        {canCreate ? (
                            <Button asChild>
                                <Link href={route('customers.create')}>
                                    {t('customers.index.create')}
                                </Link>
                            </Button>
                        ) : null}
                    </header>

                    <CustomerFilters filters={filters} />

                    <Card className="overflow-hidden">
                        {customers.data.length > 0 ? (
                            <div className="border-b border-subtle px-4 py-3 text-sm text-muted sm:px-5">
                                {t('customers.index.results', {
                                    from: number.format(customers.from ?? 0),
                                    to: number.format(customers.to ?? 0),
                                    total: number.format(customers.total),
                                })}
                            </div>
                        ) : null}
                        <CustomerTable
                            customers={customers.data}
                            canEdit={canEdit}
                            onView={setCustomerToShow}
                            onDelete={can('delete_customer') ? setCustomerToDelete : undefined}
                            emptyAction={
                                canCreate ? (
                                    <Button asChild size="sm">
                                        <Link href={route('customers.create')}>
                                            {t('customers.index.create')}
                                        </Link>
                                    </Button>
                                ) : undefined
                            }
                        />
                        {customers.last_page > 1 ? (
                            <div className="border-t border-subtle p-4 sm:px-5">
                                <Pagination links={customers.links} />
                            </div>
                        ) : null}
                    </Card>

                    <CustomerShowModal
                        customer={customerToShow}
                        onClose={() => setCustomerToShow(null)}
                    />

                    <ConfirmDialog
                        open={customerToDelete !== null}
                        title={t('customers.index.delete.title')}
                        description={t('customers.index.delete.description', {
                            name: customerToDelete?.name ?? '',
                        })}
                        confirmLabel={t('customers.actions.delete')}
                        cancelLabel={t('customers.actions.cancel')}
                        destructive
                        onConfirm={confirmDelete}
                        onOpenChange={(open) => {
                            if (!open) {
                                setCustomerToDelete(null);
                            }
                        }}
                    />
                </div>
            </>
        );
    },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default CustomersIndex;
