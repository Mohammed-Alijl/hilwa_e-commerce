import { Head, Link } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { CustomerOverview } from '@/components/customers/CustomerOverview';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { usePermissions } from '@/hooks/use-permissions';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { CustomerDetail } from '@/types/customers';

type CustomerShowProps = {
    customer: CustomerDetail;
};

/** Read-only customer detail page; shares its body with the index view modal. */
const CustomersShow = Object.assign(
    function CustomersShowContent({ customer }: CustomerShowProps): ReactElement {
        const { t } = useTranslation();
        const { can } = usePermissions();

        return (
            <>
                <Head title={t('customers.show.title')} />
                <div className="mx-auto max-w-6xl space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <Link
                                href={route('customers.index')}
                                className="text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {t('customers.actions.backToCustomers')}
                            </Link>
                            <h1 className="mt-2 text-2xl font-semibold leading-tight text-foreground">
                                {customer.name}
                            </h1>
                            <p className="mt-1 text-sm text-muted">#{customer.id}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge tone={customer.status ? 'success' : 'neutral'}>
                                {customer.status
                                    ? t('customers.status.active')
                                    : t('customers.status.inactive')}
                            </Badge>
                            {can('edit_customer') ? (
                                <Button asChild variant="outline">
                                    <Link href={route('customers.edit', customer.id)}>
                                        {t('customers.show.edit')}
                                    </Link>
                                </Button>
                            ) : null}
                        </div>
                    </header>

                    <CustomerOverview customer={customer} />
                </div>
            </>
        );
    },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default CustomersShow;
