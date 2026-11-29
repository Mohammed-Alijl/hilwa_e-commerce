import { Head } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { CustomerForm } from '@/components/customers/CustomerForm';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { CustomerFormProps } from '@/types/customers';

/** Create page; the shared customer form owns every field and the mutation. */
const CustomersCreate = Object.assign(
    function CustomersCreateContent(props: CustomerFormProps): ReactElement {
        const { t } = useTranslation();

        return (
            <>
                <Head title={t('customers.create.title')} />
                <div className="mx-auto max-w-2xl space-y-6">
                    <header>
                        <h1 className="text-2xl font-semibold text-foreground">
                            {t('customers.create.title')}
                        </h1>
                        <p className="mt-1 text-sm text-muted">
                            {t('customers.create.description')}
                        </p>
                    </header>
                    <CustomerForm {...props} />
                </div>
            </>
        );
    },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default CustomersCreate;
