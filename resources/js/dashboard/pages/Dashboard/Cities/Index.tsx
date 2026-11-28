import { Head, router, useForm } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { CityTable } from '@/components/cities/CityTable';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { CitiesIndexProps } from '@/types/cities';

/** Renders the cities index page with delete confirmation. */
const CitiesIndex = Object.assign(
    function CitiesIndexContent(props: CitiesIndexProps) {
        const { t } = useTranslation();
        const deleteForm = useForm<{ cityId: number | null }>({
            cityId: null,
        });

        function handleDelete(city: { id: number; name: string }): void {
            deleteForm.setData('cityId', city.id);
        }

        function confirmDelete(): void {
            router.delete(
                route('cities.destroy', deleteForm.data.cityId ?? 0),
                { preserveState: true, onSuccess: () => deleteForm.reset() },
            );
        }

        return (
            <>
                <Head title={t('cities.index.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold leading-tight text-foreground">
                                {t('cities.index.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('cities.index.description')}
                            </p>
                        </div>
                        <a
                            href={route('cities.create')}
                            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t('cities.index.createCity')}
                        </a>
                    </header>
                    <CityTable cities={props.cities} onDelete={handleDelete} canEdit />
                    <ConfirmDialog
                        open={deleteForm.data.cityId !== null}
                        onOpenChange={(open) => {
                            if (!open) deleteForm.reset();
                        }}
                        onConfirm={confirmDelete}
                        title={t('cities.dialog.delete.title')}
                        description={t('cities.dialog.delete.description')}
                        confirmLabel={t('cities.dialog.delete.confirm')}
                        cancelLabel={t('common.cancel')}
                    />
                </div>
            </>
        );
    },
    { __scope: true },
    {
        layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout>,
    },
);

export default CitiesIndex;
