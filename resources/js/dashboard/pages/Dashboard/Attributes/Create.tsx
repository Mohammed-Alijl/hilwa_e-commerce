import { Head } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { AttributeForm } from '@/components/attributes/AttributeForm';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { AttributeFormProps } from '@/types/attributes';

/** Create page; the shared attribute form owns every field and the mutation. */
const AttributesCreate = Object.assign(
    function AttributesCreateContent(props: AttributeFormProps): ReactElement {
        const { t } = useTranslation();

        return (
            <>
                <Head title={t('attributes.create.title')} />
                <div className="mx-auto max-w-2xl space-y-6">
                    <header>
                        <h1 className="text-2xl font-semibold text-foreground">
                            {t('attributes.create.title')}
                        </h1>
                        <p className="mt-1 text-sm text-muted">
                            {t('attributes.create.description')}
                        </p>
                    </header>
                    <AttributeForm {...props} />
                </div>
            </>
        );
    },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default AttributesCreate;
