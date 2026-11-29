import { Head, Link, router } from '@inertiajs/react';
import { useState, type ReactElement, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { CustomerTable } from '@/components/customers/CustomerTable';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { usePermissions } from '@/hooks/use-permissions';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { CustomerSummary } from '@/types/customers';

type CustomersIndexProps = {
    customers: CustomerSummary[];
};

/** Customer catalog list with permission-gated create, edit and delete actions. */
const CustomersIndex = Object.assign(
    function CustomersIndexContent({ customers }: CustomersIndexProps): ReactElement {
        const { t } = useTranslation();
        const { can } = usePermissions();
        const [customerToDelete, setCustomerToDelete] = useState<CustomerSummary | null>(null);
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
                    <Card className="overflow-hidden">
                        <CardContent className="p-0">
                            <CustomerTable
                                customers={customers}
                                canEdit={canEdit}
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
                        </CardContent>
                    </Card>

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
