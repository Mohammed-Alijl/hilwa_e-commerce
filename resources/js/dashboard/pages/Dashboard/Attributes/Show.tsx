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
import type { AttributeDetail } from '@/types/attributes';
import type { AttributeValueSummary } from '@/types/attributes';

type AttributeShowProps = {
    attribute: AttributeDetail;
    values: AttributeValueSummary[];
};

/** Read-only attribute detail: info, translations and values. */
const AttributesShow = Object.assign(
    function AttributesShowContent({ attribute, values }: AttributeShowProps): ReactElement {
        const { t } = useTranslation();
        const { can } = usePermissions();

        return (
            <>
                <Head title={t('attributes.show.title')} />
                <div className="mx-auto max-w-6xl space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <Link
                                href={route('attributes.index')}
                                className="text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {t('attributes.actions.backToAttributes')}
                            </Link>
                            <h1 className="mt-2 text-2xl font-semibold leading-tight text-foreground">
                                {attribute.name}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                #{attribute.id} · {t('attributes.show.displayOrder')}:{' '}
                                {attribute.display_order}
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge tone={attribute.status ? 'success' : 'neutral'}>
                                {attribute.status
                                    ? t('attributes.status.active')
                                    : t('attributes.status.inactive')}
                            </Badge>
                            <Badge tone="info">{attribute.frontend_type}</Badge>
                            {can('edit_attribute') ? (
                                <Button asChild variant="outline">
                                    <Link href={route('attributes.edit', attribute.id)}>
                                        {t('attributes.show.edit')}
                                    </Link>
                                </Button>
                            ) : null}
                        </div>
                    </header>

                    <div className="grid gap-4 lg:grid-cols-3">
                        <Card>
                            <CardHeader>
                                <CardTitle>{t('attributes.show.summary')}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 text-sm">
                                <dl className="space-y-2">
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted">
                                            {t('attributes.show.frontendType')}
                                        </dt>
                                        <dd>{attribute.frontend_type}</dd>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted">
                                            {t('attributes.show.status')}
                                        </dt>
                                        <dd>
                                            {attribute.status
                                                ? t('attributes.status.active')
                                                : t('attributes.status.inactive')}
                                        </dd>
                                    </div>
                                </dl>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>{t('attributes.show.translations')}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 text-sm">
                                {Object.entries(attribute.name_translations).map(([code, name]) => (
                                    <div key={code} className="flex justify-between gap-3">
                                        <span className="text-muted">{code.toUpperCase()}</span>
                                        <dd>{name}</dd>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>{t('attributes.show.values')}</CardTitle>
                                <CardDescription>
                                    {t('attributes.show.valueCount', { count: values.length })}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {values.length > 0 ? (
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>{t('attributes.table.name')}</TableHead>
                                                <TableHead>
                                                    {t('attributes.table.frontendTypeValue')}
                                                </TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {values.map((value) => (
                                                <TableRow key={value.id}>
                                                    <TableCell>{value.name}</TableCell>
                                                    <TableCell>
                                                        {value.frontend_type_value}
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                ) : (
                                    <p className="text-sm text-muted">
                                        {t('attributes.show.noValues')}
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

export default AttributesShow;
