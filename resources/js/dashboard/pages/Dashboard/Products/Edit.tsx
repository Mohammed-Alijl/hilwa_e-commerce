import { Head, Link } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ProductForm } from '@/components/products/ProductForm';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { ProductFormProps } from '@/types/products';

/** Edit page; the shared product form is seeded from the server detail props. */
const ProductsEdit = Object.assign(
    function ProductsEditContent(props: ProductFormProps): ReactElement {
        const { t } = useTranslation();

        return (
            <>
                <Head title={t('products.edit.title')} />
                <div className="mx-auto max-w-6xl space-y-6">
                    <header>
                        <Link
                            href={route('products.show', props.product?.id)}
                            className="text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t('products.actions.backToProduct')}
                        </Link>
                        <h1 className="mt-2 text-2xl font-semibold text-foreground">
                            {t('products.edit.title')}
                        </h1>
                        <p className="mt-1 text-sm text-muted">
                            {props.product?.name ?? t('products.edit.missing')}
                        </p>
                    </header>
                    <ProductForm {...props} />
                </div>
            </>
        );
    },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default ProductsEdit;
