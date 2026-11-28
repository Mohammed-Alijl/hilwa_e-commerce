import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { AddressesShowProps } from '@/types/addresses';

/** Renders the addresses show page. */
const AddressesShow = Object.assign(
    function AddressesShowContent(props: AddressesShowProps) {
        const { t } = useTranslation();
        const address = props.address;

        return (
            <>
                <Head title={t('addresses.show.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold leading-tight text-foreground">
                                {t('addresses.show.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('addresses.show.description')}
                            </p>
                        </div>
                        <a
                            href={route('addresses.index')}
                            className="text-sm text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t('addresses.index.back')}
                        </a>
                    </header>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('addresses.show.addressOne')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                {address.address_one}
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('addresses.show.addressTwo')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                {address.address_two}
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('addresses.show.street')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                {address.street}
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('addresses.show.district')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                {address.district}
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('addresses.show.city')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                {address.city_name}
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('addresses.show.postalCode')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                {address.postal_code}
                            </p>
                        </div>
                    </div>
                </div>
            </>
        );
    },
    { __scope: true },
    {
        layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout>,
    },
);

export default AddressesShow;
