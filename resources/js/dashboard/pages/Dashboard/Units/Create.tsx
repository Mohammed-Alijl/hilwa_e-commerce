import { Head } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { UnitForm } from '@/components/units/UnitForm';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { UnitFormProps } from '@/types/units';

/** Create page; the shared unit form owns every field and the mutation. */
const UnitsCreate = Object.assign(
    function UnitsCreateContent(props: UnitFormProps): ReactElement {
        const { t } = useTranslation();

        return (
            <>
                <Head title={t('units.create.title')} />
                <div className="mx-auto max-w-2xl space-y-6">
                    <header>
                        <h1 className="text-2xl font-semibold text-foreground">
                            {t('units.create.title')}
                        </h1>
                        <p className="mt-1 text-sm text-muted">
                            {t('units.create.description')}
                        </p>
                    </header>
                    <UnitForm {...props} />
                </div>
            </>
        );
    },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default UnitsCreate;