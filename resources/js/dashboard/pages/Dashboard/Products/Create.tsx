import { Head } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ProductForm } from '@/components/products/ProductForm';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { ProductFormProps } from '@/types/products';

/** Create page; the shared product form owns every field and the mutation. */
const ProductsCreate = Object.assign(
    function ProductsCreateContent(props: ProductFormProps): ReactElement {
        const { t } = useTranslation();

        return (
            <>
                <Head title={t('products.create.title')} />
                <div className="mx-auto max-w-6xl space-y-6">
                    <header>
                        <h1 className="text-2xl font-semibold text-foreground">
                            {t('products.create.title')}
                        </h1>
                        <p className="mt-1 text-sm text-muted">
                            {t('products.create.description')}
                        </p>
                    </header>
                    <ProductForm {...props} />
                </div>
            </>
        );
    },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default ProductsCreate;
