import { Head } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { OrderForm } from '@/components/orders/OrderForm';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { OrderFormProps } from '@/types/orders';

/** Order creation page using the shared server validated editor. */
const CreateOrder = Object.assign(
    function CreateOrderContent(props: OrderFormProps): ReactElement {
        const { t } = useTranslation();

        return (
            <>
                <Head title={t('orders.form.createTitle')} />
                <div className="mx-auto max-w-5xl space-y-6">
                    <header>
                        <h1 className="text-2xl font-semibold leading-tight text-foreground">
                            {t('orders.form.createTitle')}
                        </h1>
                        <p className="mt-1 text-sm text-muted">{t('orders.form.description')}</p>
                    </header>
                    <OrderForm {...props} />
                </div>
            </>
        );
    },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default CreateOrder;
