import { Head, Link } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { UnitForm } from '@/components/units/UnitForm';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { UnitFormProps } from '@/types/units';

/** Edit page; the shared unit form is seeded from the server detail props. */
const UnitsEdit = Object.assign(
    function UnitsEditContent(props: UnitFormProps): ReactElement {
        const { t } = useTranslation();

        return (
            <>
                <Head title={t('units.edit.title')} />
                <div className="mx-auto max-w-2xl space-y-6">
                    <header>
                        <Link
                            href={route('units.show', props.unit?.id)}
                            className="text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t('units.actions.backToUnit')}
                        </Link>
                        <h1 className="mt-2 text-2xl font-semibold text-foreground">
                            {t('units.edit.title')}
                        </h1>
                        <p className="mt-1 text-sm text-muted">
                            {props.unit?.name ?? t('units.edit.missing')}
                        </p>
                    </header>
                    <UnitForm {...props} />
                </div>
            </>
        );
    },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default UnitsEdit;
