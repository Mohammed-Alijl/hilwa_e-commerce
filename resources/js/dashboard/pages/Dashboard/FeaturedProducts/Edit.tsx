import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { FeaturedProductForm } from '@/components/featured-products/FeaturedProductForm';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { FeaturedProductsFormProps } from '@/types/featured-products';

/** Renders the featured product edit page. */
const FeaturedProductsEdit = Object.assign(
    function FeaturedProductsEditContent(props: FeaturedProductsFormProps) {
        const { t } = useTranslation();

        return (
            <>
                <Head title={t('featuredProducts.form.edit.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold leading-tight text-foreground">
                                {t('featuredProducts.form.edit.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('featuredProducts.form.edit.description', {
                                    name: props.featuredProduct?.product_name ?? '',
                                })}
                            </p>
                        </div>
                        <a
                            href={route('featured-products.index')}
                            className="text-sm text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t('featuredProducts.index.back')}
                        </a>
                    </header>
                    <FeaturedProductForm
                        products={props.products}
                        featuredProduct={props.featuredProduct}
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

export default FeaturedProductsEdit;
