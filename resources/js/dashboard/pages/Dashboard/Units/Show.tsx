import { Head, Link } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { usePermissions } from '@/hooks/use-permissions';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { UnitDetail } from '@/types/units';

type UnitShowProps = {
    unit: UnitDetail;
};

/** Read-only unit detail: name and translations. */
const UnitsShow = Object.assign(
    function UnitsShowContent({ unit }: UnitShowProps): ReactElement {
        const { t } = useTranslation();
        const { can } = usePermissions();

        return (
            <>
                <Head title={t('units.show.title')} />
                <div className="mx-auto max-w-6xl space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <Link
                                href={route('units.index')}
                                className="text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {t('units.actions.backToUnits')}
                            </Link>
                            <h1 className="mt-2 text-2xl font-semibold leading-tight text-foreground">
                                {unit.name}
                            </h1>
                            <p className="mt-1 text-sm text-muted">#{unit.id}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge tone={unit.name_translations ? 'success' : 'neutral'}>
                                {t('units.status.active')}
                            </Badge>
                            {can('edit_unit') ? (
                                <Button asChild variant="outline">
                                    <Link href={route('units.edit', unit.id)}>
                                        {t('units.show.edit')}
                                    </Link>
                                </Button>
                            ) : null}
                        </div>
                    </header>

                    <div className="grid gap-4 lg:grid-cols-3">
                        <Card>
                            <CardHeader>
                                <CardTitle>{t('units.show.summary')}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 text-sm">
                                <dl className="space-y-2">
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted">{t('units.show.name')}</dt>
                                        <dd>{unit.name}</dd>
                                    </div>
                                </dl>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>{t('units.show.translations')}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 text-sm">
                                {Object.entries(unit.name_translations ?? {}).map(
                                    ([code, name]) => (
                                        <div key={code} className="flex justify-between gap-3">
                                            <span className="text-muted">{code.toUpperCase()}</span>
                                            <dd>{name}</dd>
                                        </div>
                                    ),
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

export default UnitsShow;
