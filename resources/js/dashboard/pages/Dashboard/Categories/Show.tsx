import { Head, Link } from '@inertiajs/react';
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
import type { CategoryDetail } from '@/types/categories';

type CategoryShowProps = {
    category: CategoryDetail;
    children: CategoryDetail[];
};

/** Read-only category detail: info, translations and child categories. */
const CategoriesShow = Object.assign(
    function CategoriesShowContent({ category, children }: CategoryShowProps): ReactElement {
        const { t } = useTranslation();
        const { can } = usePermissions();

        return (
            <>
                <Head title={t('categories.show.title')} />
                <div className="mx-auto max-w-6xl space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <Link
                                href={route('categories.index')}
                                className="text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {t('categories.actions.backToCategories')}
                            </Link>
                            <h1 className="mt-2 text-2xl font-semibold leading-tight text-foreground">
                                {category.name}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                #{category.id} · {t('categories.show.displayOrder')}:{' '}
                                {category.display_order}
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <span
                                className="inline-block h-9 w-9 rounded-lg"
                                style={{ backgroundColor: category.color_code }}
                                aria-label={category.color_code}
                            />
                            <Badge tone={category.status ? 'success' : 'neutral'}>
                                {category.status
                                    ? t('categories.status.active')
                                    : t('categories.status.inactive')}
                            </Badge>
                            {can('edit_category') ? (
                                <Button asChild variant="outline">
                                    <Link href={route('categories.edit', category.id)}>
                                        {t('categories.show.edit')}
                                    </Link>
                                </Button>
                            ) : null}
                        </div>
                    </header>

                    <div className="grid gap-4 lg:grid-cols-3">
                        <Card>
                            <CardHeader>
                                <CardTitle>{t('categories.show.summary')}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {category.image_url ? (
                                    <img
                                        src={category.image_url}
                                        alt={category.name}
                                        className="h-40 w-full rounded-lg border border-subtle object-cover"
                                    />
                                ) : null}
                                <dl className="space-y-2 text-sm">
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted">
                                            {t('categories.show.colorCode')}
                                        </dt>
                                        <dd className="tabular-nums">{category.color_code}</dd>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted">
                                            {t('categories.show.status')}
                                        </dt>
                                        <dd>
                                            {category.status
                                                ? t('categories.status.active')
                                                : t('categories.status.inactive')}
                                        </dd>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted">
                                            {t('categories.show.parentCategory')}
                                        </dt>
                                        <dd>
                                            {category.parent_category_id !== null
                                                ? String(category.parent_category_id)
                                                : t('categories.show.noParent')}
                                        </dd>
                                    </div>
                                </dl>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>{t('categories.show.translations')}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 text-sm">
                                {Object.entries(category.name_translations).map(([code, name]) => (
                                    <div key={code} className="flex justify-between gap-3">
                                        <span className="text-muted">{code.toUpperCase()}</span>
                                        <dd>{name}</dd>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>{t('categories.show.children')}</CardTitle>
                                <CardDescription>
                                    {t('categories.show.childCount', { count: children.length })}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {children.length > 0 ? (
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>{t('categories.table.name')}</TableHead>
                                                <TableHead>
                                                    {t('categories.table.displayOrder')}
                                                </TableHead>
                                                <TableHead>
                                                    {t('categories.table.status')}
                                                </TableHead>
                                                <TableHead>
                                                    {t('categories.table.action')}
                                                </TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {children.map((child) => (
                                                <TableRow key={child.id}>
                                                    <TableCell>
                                                        <Link
                                                            href={route(
                                                                'categories.show',
                                                                child.id,
                                                            )}
                                                            className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                                        >
                                                            {child.name}
                                                        </Link>
                                                    </TableCell>
                                                    <TableCell className="tabular-nums">
                                                        {child.display_order}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge
                                                            tone={
                                                                child.status ? 'success' : 'neutral'
                                                            }
                                                        >
                                                            {child.status
                                                                ? t('categories.status.active')
                                                                : t('categories.status.inactive')}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        {can('edit_category') ? (
                                                            <Link
                                                                href={route(
                                                                    'categories.edit',
                                                                    child.id,
                                                                )}
                                                                className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                                            >
                                                                {t('categories.actions.edit')}
                                                            </Link>
                                                        ) : null}
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                ) : (
                                    <p className="text-sm text-muted">
                                        {t('categories.show.noChildren')}
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </>
        );
    },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default CategoriesShow;
