import { Head, Link, router } from '@inertiajs/react';
import { useState, type ReactElement, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ProductTable } from '@/components/products/ProductTable';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { usePermissions } from '@/hooks/use-permissions';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { ProductSummary } from '@/types/products';

type ProductsIndexProps = {
    products: ProductSummary[];
};

/** Product catalog list with permission-gated create, edit and delete actions. */
const ProductsIndex = Object.assign(
    function ProductsIndexContent({ products }: ProductsIndexProps): ReactElement {
        const { t } = useTranslation();
        const { can } = usePermissions();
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
                    <Card className="overflow-hidden">
                        <CardContent className="p-0">
                            <ProductTable
                                products={products}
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
                        </CardContent>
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
