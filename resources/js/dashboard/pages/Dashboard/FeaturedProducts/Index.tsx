import { Head, Link, router } from '@inertiajs/react';
import { useState, type ReactElement, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { FeaturedProductFilters } from '@/components/featured-products/FeaturedProductFilters';
import { FeaturedProductTable } from '@/components/featured-products/FeaturedProductTable';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Pagination } from '@/components/ui/pagination';
import { usePermissions } from '@/hooks/use-permissions';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { FeaturedProductRow, FeaturedProductsIndexProps } from '@/types/featured-products';

/** Featured product list with server-owned search, pagination and permission-gated actions. */
const FeaturedProductsIndex = Object.assign(
    function FeaturedProductsIndexContent({
        featuredProducts,
        filters,
    }: FeaturedProductsIndexProps): ReactElement {
        const { t, i18n } = useTranslation();
        const { can } = usePermissions();
        const number = new Intl.NumberFormat(i18n.language);
        const [featuredToDelete, setFeaturedToDelete] = useState<FeaturedProductRow | null>(null);
        const canCreate = can('add_marketing');
        const canEdit = can('edit_marketing');

        function confirmDelete(): void {
            if (!featuredToDelete) {
                return;
            }

            router.delete(route('featured-products.destroy', featuredToDelete.id), {
                preserveScroll: true,
                onFinish: () => setFeaturedToDelete(null),
            });
        }

        return (
            <>
                <Head title={t('featuredProducts.index.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <h1 className="text-2xl font-semibold text-foreground">
                                {t('featuredProducts.index.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('featuredProducts.index.description')}
                            </p>
                        </div>
                        {canCreate ? (
                            <Button asChild>
                                <Link href={route('featured-products.create')}>
                                    {t('featuredProducts.index.createFeatured')}
                                </Link>
                            </Button>
                        ) : null}
                    </header>

                    <FeaturedProductFilters filters={filters} />

                    <Card className="overflow-hidden">
                        {featuredProducts.data.length > 0 ? (
                            <div className="border-b border-subtle px-4 py-3 text-sm text-muted sm:px-5">
                                {t('featuredProducts.index.results', {
                                    from: number.format(featuredProducts.from ?? 0),
                                    to: number.format(featuredProducts.to ?? 0),
                                    total: number.format(featuredProducts.total),
                                })}
                            </div>
                        ) : null}
                        <FeaturedProductTable
                            featuredProducts={featuredProducts.data}
                            canEdit={canEdit}
                            onDelete={can('delete_marketing') ? setFeaturedToDelete : undefined}
                            emptyAction={
                                canCreate ? (
                                    <Button asChild size="sm">
                                        <Link href={route('featured-products.create')}>
                                            {t('featuredProducts.index.createFeatured')}
                                        </Link>
                                    </Button>
                                ) : undefined
                            }
                        />
                        {featuredProducts.last_page > 1 ? (
                            <div className="border-t border-subtle p-4 sm:px-5">
                                <Pagination links={featuredProducts.links} />
                            </div>
                        ) : null}
                    </Card>

                    <ConfirmDialog
                        open={featuredToDelete !== null}
                        title={t('featuredProducts.dialog.delete.title')}
                        description={t('featuredProducts.dialog.delete.description', {
                            name: featuredToDelete?.product_name ?? '',
                        })}
                        confirmLabel={t('featuredProducts.dialog.delete.confirm')}
                        cancelLabel={t('common.cancel')}
                        destructive
                        onConfirm={confirmDelete}
                        onOpenChange={(open) => {
                            if (!open) {
                                setFeaturedToDelete(null);
                            }
                        }}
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
