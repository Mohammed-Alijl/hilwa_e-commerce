import { Head, Link } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { CustomerForm } from '@/components/customers/CustomerForm';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { CustomerFormProps } from '@/types/customers';

/** Edit page; the shared customer form is seeded from the server detail props. */
const CustomersEdit = Object.assign(
    function CustomersEditContent(props: CustomerFormProps): ReactElement {
        const { t } = useTranslation();

        return (
            <>
                <Head title={t('customers.edit.title')} />
                <div className="mx-auto max-w-4xl space-y-6">
                    <header>
                        <Link
                            href={route('customers.show', props.customer?.id)}
                            className="text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t('customers.actions.backToCustomer')}
                        </Link>
                        <h1 className="mt-2 text-2xl font-semibold text-foreground">
                            {t('customers.edit.title')}
                        </h1>
                        <p className="mt-1 text-sm text-muted">
                            {props.customer?.name ?? t('customers.edit.missing')}
                        </p>
                    </header>
                    <CustomerForm {...props} />
                </div>
            </>
        );
    },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default CustomersEdit;
