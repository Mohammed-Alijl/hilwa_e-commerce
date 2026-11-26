import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { AddressTable } from '@/components/addresses/AddressTable';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { AddressesIndexProps } from '@/types/addresses';

/** Renders the addresses index page. */
const AddressesIndex = Object.assign(
    function AddressesIndexContent(props: AddressesIndexProps) {
        const { t } = useTranslation();

        return (
            <>
                <Head title={t('addresses.index.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold leading-tight text-foreground">
                                {t('addresses.index.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('addresses.index.description')}
                            </p>
                        </div>
                    </header>
                    <AddressTable addresses={props.addresses} />
                </div>
            </>
        );
    },
    { __scope: true },
    {
        layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout>,
    },
);

export default AddressesIndex;
