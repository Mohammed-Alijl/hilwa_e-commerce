import { Head, Link, usePage } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { usePermissions } from '@/hooks/use-permissions';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { formatDateRange, formatMoney, formatNumber } from '@/lib/format';
import type { SharedData } from '@/types/inertia';
import type { ProductDetail } from '@/types/products';

type ProductShowProps = {
    product: ProductDetail;
    isComplex: boolean;
};

const STOCK_KEYS: Record<string, string> = {
    '0': 'inStock',
    '1': 'outOfStock',
    '2': 'twoToThreeDays',
    '3': 'fourToSevenDays',
};

/** Read-only product detail: catalog fields, relations and generated variants. */
const ProductsShow = Object.assign(
    function ProductsShowContent({ product, isComplex }: ProductShowProps): ReactElement {
        const { t, i18n } = useTranslation();
        const { currency } = usePage<SharedData>().props;
        const { can } = usePermissions();
        const money = (value: number) => formatMoney(value, i18n.language, currency);
        const stockKey = STOCK_KEYS[product.stock_status] ?? 'inStock';

        return (
            <>
                <Head title={t('products.show.title')} />
                <div className="mx-auto max-w-6xl space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <Link
                                href={route('products.index')}
                                className="text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {t('products.actions.backToProducts')}
                            </Link>
                            <h1 className="mt-2 text-2xl font-semibold leading-tight text-foreground">
                                {product.name}
                            </h1>
                            <p className="mt-1 text-sm text-muted">{product.sku}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge tone={product.status ? 'success' : 'neutral'}>
                                {product.status
                                    ? t('products.status.active')
                                    : t('products.status.inactive')}
                            </Badge>
                            <Badge tone={product.stock_status === '0' ? 'success' : 'warning'}>
                                {t(`products.stock.${stockKey}`)}
                            </Badge>
                            <Badge tone="info">
                                {isComplex ? t('products.show.complex') : t('products.show.simple')}
                            </Badge>
                            {can('edit_product') ? (
                                <Button asChild variant="outline">
                                    <Link href={route('products.edit', product.id)}>
                                        {t('products.show.edit')}
                                    </Link>
                                </Button>
                            ) : null}
                        </div>
                    </header>

                    <div className="grid gap-4 lg:grid-cols-3">
                        <Card>
                            <CardHeader>
                                <CardTitle>{t('products.show.summary')}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {product.image_url ? (
                                    <img
                                        src={product.image_url}
                                        alt={product.name}
                                        className="h-40 w-full rounded-lg border border-subtle object-cover"
                                    />
                                ) : null}
                                <div>
                                    <p className="text-sm text-muted">
                                        {t('products.show.effectivePrice')}
                                    </p>
                                    <p className="text-2xl font-semibold tabular-nums text-foreground">
                                        {money(product.effective_price)}
                                    </p>
                                    <p className="text-xs text-muted">
                                        {t('products.show.price')}: {money(product.price)}
                                        {product.special_price > 0
                                            ? ` · ${t('products.show.specialPrice')}: ${money(product.special_price)}`
                                            : ''}
                                    </p>
                                </div>
                                <dl className="space-y-2 text-sm">
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted">
                                            {t('products.show.stockQuantity')}
                                        </dt>
                                        <dd className="tabular-nums">
                                            {formatNumber(product.stock_quantity, i18n.language)}
                                        </dd>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted">
                                            {t('products.show.stockStatus')}
                                        </dt>
                                        <dd>{t(`products.stock.${stockKey}`)}</dd>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted">{t('products.show.weight')}</dt>
                                        <dd className="tabular-nums">
                                            {formatNumber(product.weight_in_points, i18n.language)}
                                        </dd>
                                    </div>
                                </dl>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>{t('products.show.details')}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 text-sm">
                                <div className="flex justify-between gap-3">
                                    <span className="text-muted">
                                        {t('products.show.category')}
                                    </span>
                                    <span>{product.category ?? '—'}</span>
                                </div>
                                <div className="flex justify-between gap-3">
                                    <span className="text-muted">{t('products.show.unit')}</span>
                                    <span>{product.unit ?? '—'}</span>
                                </div>
                                <div className="flex justify-between gap-3">
                                    <span className="text-muted">
                                        {t('products.show.minQuantity')}
                                    </span>
                                    <span className="tabular-nums">{product.min_quantity}</span>
                                </div>
                                <div className="flex justify-between gap-3">
                                    <span className="text-muted">
                                        {t('products.show.maxQuantity')}
                                    </span>
                                    <span className="tabular-nums">{product.max_quantity}</span>
                                </div>
                                <div className="flex justify-between gap-3">
                                    <span className="text-muted">
                                        {t('products.show.showInApp')}
                                    </span>
                                    <span>
                                        {product.show_customer_app
                                            ? t('products.status.active')
                                            : t('products.status.inactive')}
                                    </span>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>{t('products.show.descriptions')}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4 text-sm">
                                <div>
                                    <p className="text-muted">{t('products.show.descriptionEn')}</p>
                                    <p className="mt-1 whitespace-pre-wrap">
                                        {product.description_en || '—'}
                                    </p>
                                </div>
                                <div dir="rtl">
                                    <p className="text-muted">{t('products.show.descriptionAr')}</p>
                                    <p className="mt-1 whitespace-pre-wrap">
                                        {product.description_ar || '—'}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="grid gap-4 lg:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>{t('products.show.images')}</CardTitle>
                                <CardDescription>
                                    {t('products.show.imageCount', {
                                        count: product.images.length,
                                    })}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {product.images.length > 0 ? (
                                    <ul className="flex flex-wrap gap-3">
                                        {product.images.map((image) => (
                                            <li key={image.id}>
                                                <img
                                                    src={image.url}
                                                    alt={image.name}
                                                    className="h-20 w-20 rounded-lg border border-subtle object-cover"
                                                />
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-sm text-muted">
                                        {t('products.show.noImages')}
                                    </p>
                                )}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>{t('products.show.discounts')}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                {product.discounts.length > 0 ? (
                                    <ul className="space-y-3 text-sm">
                                        {product.discounts.map((discount) => (
                                            <li
                                                key={discount.id}
                                                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-subtle p-3"
                                            >
                                                <Badge tone="info">
                                                    {discount.discount_type === 'percent'
                                                        ? `${formatNumber(discount.discount_value, i18n.language)}%`
                                                        : money(discount.discount_value)}
                                                </Badge>
                                                <span className="text-muted">
                                                    {formatDateRange(
                                                        discount.start_date,
                                                        discount.end_date,
                                                        i18n.language,
                                                    )}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-sm text-muted">
                                        {t('products.show.noDiscounts')}
                                    </p>
                                )}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>{t('products.show.featured')}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 text-sm">
                                {product.featured ? (
                                    <>
                                        <div className="flex justify-between gap-3">
                                            <span className="text-muted">
                                                {t('products.show.dateRange')}
                                            </span>
                                            <span>
                                                {formatDateRange(
                                                    product.featured.start_date,
                                                    product.featured.end_date,
                                                    i18n.language,
                                                )}
                                            </span>
                                        </div>
                                        <div className="flex justify-between gap-3">
                                            <span className="text-muted">
                                                {t('products.show.displayOrder')}
                                            </span>
                                            <span className="tabular-nums">
                                                {product.featured.display_order}
                                            </span>
                                        </div>
                                        <div className="flex justify-between gap-3">
                                            <span className="text-muted">
                                                {t('products.show.status')}
                                            </span>
                                            <Badge
                                                tone={
                                                    product.featured.status ? 'success' : 'neutral'
                                                }
                                            >
                                                {product.featured.status
                                                    ? t('products.status.active')
                                                    : t('products.status.inactive')}
                                            </Badge>
                                        </div>
                                    </>
                                ) : (
                                    <p className="text-muted">{t('products.show.noFeatured')}</p>
                                )}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>{t('products.show.cities')}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                {product.cities.length > 0 ? (
                                    <ul className="flex flex-wrap gap-2">
                                        {product.cities.map((city) => (
                                            <li key={city.id}>
                                                <Badge>{city.name}</Badge>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-sm text-muted">
                                        {t('products.show.noCities')}
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle>{t('products.show.related')}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {product.related_products.length > 0 ? (
                                <ul className="flex flex-wrap gap-2">
                                    {product.related_products.map((related) => (
                                        <li key={related.id}>
                                            <Link
                                                href={route('products.show', related.id)}
                                                className="rounded-md border border-subtle px-2 py-1 text-sm text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                            >
                                                {related.name}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-sm text-muted">{t('products.show.noRelated')}</p>
                            )}
                        </CardContent>
                    </Card>

                    {isComplex ? (
                        <Card>
                            <CardHeader>
                                <CardTitle>{t('products.show.variants')}</CardTitle>
                                <CardDescription>
                                    {t('products.show.attributes')}:{' '}
                                    {product.attributes
                                        .map((attribute) => attribute.name)
                                        .join(', ') || '—'}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {product.variants.length > 0 ? (
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>{t('products.show.values')}</TableHead>
                                                <TableHead>{t('products.show.price')}</TableHead>
                                                <TableHead>
                                                    {t('products.show.stockQuantity')}
                                                </TableHead>
                                                <TableHead>{t('products.show.image')}</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {product.variants.map((variant) => (
                                                <TableRow key={variant.id}>
                                                    <TableCell>
                                                        {variant.values
                                                            .map((value) => value.name)
                                                            .join(', ')}
                                                    </TableCell>
                                                    <TableCell className="tabular-nums">
                                                        {money(variant.price)}
                                                    </TableCell>
                                                    <TableCell className="tabular-nums">
                                                        {formatNumber(
                                                            variant.quantity,
                                                            i18n.language,
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        {variant.image_url ? (
                                                            <img
                                                                src={variant.image_url}
                                                                alt=""
                                                                className="h-9 w-9 rounded-md border border-subtle object-cover"
                                                            />
                                                        ) : (
                                                            '—'
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                ) : (
                                    <p className="text-sm text-muted">
                                        {t('products.show.noVariants')}
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                    ) : null}
                </div>
            </>
        );
    },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default ProductsShow;
