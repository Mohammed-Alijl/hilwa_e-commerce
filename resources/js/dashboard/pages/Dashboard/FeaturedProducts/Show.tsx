import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { FeaturedProductsShowProps } from '@/types/featured-products';

/** Renders the featured product show page. */
const FeaturedProductsShow = Object.assign(
    function FeaturedProductsShowContent(props: FeaturedProductsShowProps) {
        const { t } = useTranslation();
        const featured = props.featuredProduct;

        return (
            <>
                <Head title={t('featuredProducts.show.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold leading-tight text-foreground">
                                {t('featuredProducts.show.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('featuredProducts.show.description')}
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            <a
                                href={route('featured-products.edit', featured.id)}
                                className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {t('featuredProducts.show.editFeatured')}
                            </a>
                            <a
                                href={route('featured-products.index')}
                                className="text-sm text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {t('featuredProducts.index.back')}
                            </a>
                        </div>
                    </header>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('featuredProducts.show.product')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                {featured.productName}
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('featuredProducts.show.startAt')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                {featured.startAt}
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('featuredProducts.show.endAt')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                {featured.endAt}
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('featuredProducts.show.displayOrder')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                {featured.displayOrder}
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('featuredProducts.show.status')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                <Badge tone={featured.status ? 'success' : 'neutral'}>
                                    {featured.status
                                        ? t('featuredProducts.status.active')
                                        : t('featuredProducts.status.inactive')}
                                </Badge>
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

export default FeaturedProductsShow;
