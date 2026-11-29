import { Head, Link } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { AttributeForm } from '@/components/attributes/AttributeForm';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { AttributeFormProps } from '@/types/attributes';

/** Edit page; the shared attribute form is seeded from the server detail props. */
const AttributesEdit = Object.assign(
    function AttributesEditContent(props: AttributeFormProps): ReactElement {
        const { t } = useTranslation();

        return (
            <>
                <Head title={t('attributes.edit.title')} />
                <div className="mx-auto max-w-2xl space-y-6">
                    <header>
                        <Link
                            href={route('attributes.show', props.attribute?.id)}
                            className="text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t('attributes.actions.backToAttribute')}
                        </Link>
                        <h1 className="mt-2 text-2xl font-semibold text-foreground">
                            {t('attributes.edit.title')}
                        </h1>
                        <p className="mt-1 text-sm text-muted">
                            {props.attribute?.name ?? t('attributes.edit.missing')}
                        </p>
                    </header>
                    <AttributeForm {...props} />
                </div>
            </>
        );
    },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default AttributesEdit;
