import { Head, router, useForm } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { FeaturedProductTable } from '@/components/featured-products/FeaturedProductTable';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { FeaturedProductsIndexProps } from '@/types/featured-products';

/** Renders the featured products index page with delete confirmation. */
const FeaturedProductsIndex = Object.assign(
    function FeaturedProductsIndexContent(props: FeaturedProductsIndexProps) {
        const { t } = useTranslation();
        const deleteForm = useForm<{ featuredProductId: number | null }>({
            featuredProductId: null,
        });

        function handleDelete(featuredProduct: { id: number; productName: string }): void {
            deleteForm.setData('featuredProductId', featuredProduct.id);
        }

        function confirmDelete(): void {
            router.delete(
                route('featured-products.destroy', deleteForm.data.featuredProductId ?? 0),
                { preserveState: true, onSuccess: () => deleteForm.reset() },
            );
        }

        return (
            <>
                <Head title={t('featuredProducts.index.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold leading-tight text-foreground">
                                {t('featuredProducts.index.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('featuredProducts.index.description')}
                            </p>
                        </div>
                        <a
                            href={route('featured-products.create')}
                            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t('featuredProducts.index.createFeatured')}
                        </a>
                    </header>
                    <FeaturedProductTable
                        featuredProducts={props.featuredProducts}
                        onDelete={handleDelete}
                        canEdit
                    />
                    <ConfirmDialog
                        open={deleteForm.data.featuredProductId !== null}
                        onOpenChange={(open) => {
                            if (!open) deleteForm.reset();
                        }}
                        onConfirm={confirmDelete}
                        title={t('featuredProducts.dialog.delete.title')}
                        description={t('featuredProducts.dialog.delete.description')}
                        confirmLabel={t('featuredProducts.dialog.delete.confirm')}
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

export default FeaturedProductsIndex;
