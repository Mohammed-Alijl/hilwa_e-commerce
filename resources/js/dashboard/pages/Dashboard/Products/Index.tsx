import { Head, Link, router } from '@inertiajs/react';
import { useState, type ReactElement, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ProductFilters } from '@/components/products/ProductFilters';
import { ProductTable } from '@/components/products/ProductTable';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Pagination } from '@/components/ui/pagination';
import { usePermissions } from '@/hooks/use-permissions';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { ProductsIndexProps, ProductSummary } from '@/types/products';

/** Product catalog list with server-owned search, pagination and permission-gated actions. */
const ProductsIndex = Object.assign(
    function ProductsIndexContent({ products, filters }: ProductsIndexProps): ReactElement {
        const { t, i18n } = useTranslation();
        const { can } = usePermissions();
        const number = new Intl.NumberFormat(i18n.language);
        const [productToDelete, setProductToDelete] = useState<ProductSummary | null>(null);
        const canCreate = can('add_product');
        const canEdit = can('edit_product');

        function confirmDelete(): void {
            if (!productToDelete) {
                return;
            }

            router.delete(route('products.destroy', productToDelete.id), {
                preserveScroll: true,
                onFinish: () => setProductToDelete(null),
            });
        }

        return (
            <>
                <Head title={t('products.index.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <h1 className="text-2xl font-semibold text-foreground">
                                {t('products.index.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('products.index.description')}
                            </p>
                        </div>
                        {canCreate ? (
                            <Button asChild>
                                <Link href={route('products.create')}>
                                    {t('products.index.create')}
                                </Link>
                            </Button>
                        ) : null}
                    </header>
                    <ProductFilters filters={filters} />

                    <Card className="overflow-hidden">
                        {products.data.length > 0 ? (
                            <div className="border-b border-subtle px-4 py-3 text-sm text-muted sm:px-5">
                                {t('products.index.results', {
                                    from: number.format(products.from ?? 0),
                                    to: number.format(products.to ?? 0),
                                    total: number.format(products.total),
                                })}
                            </div>
                        ) : null}
                        <ProductTable
                            products={products.data}
                            canEdit={canEdit}
                            onDelete={can('delete_product') ? setProductToDelete : undefined}
                            emptyAction={
                                canCreate ? (
                                    <Button asChild size="sm">
                                        <Link href={route('products.create')}>
                                            {t('products.index.create')}
                                        </Link>
                                    </Button>
                                ) : undefined
                            }
                        />
                        {products.last_page > 1 ? (
                            <div className="border-t border-subtle p-4 sm:px-5">
                                <Pagination links={products.links} />
                            </div>
                        ) : null}
                    </Card>
                </div>

                <ConfirmDialog
                    open={productToDelete !== null}
                    title={t('products.index.delete.title')}
                    description={t('products.index.delete.description', {
                        name: productToDelete?.name ?? '',
                    })}
                    confirmLabel={t('products.actions.delete')}
                    cancelLabel={t('products.actions.cancel')}
                    destructive
                    onConfirm={confirmDelete}
                    onOpenChange={(open) => {
                        if (!open) {
                            setProductToDelete(null);
                        }
                    }}
                />
            </>
        );
    },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default ProductsIndex;
