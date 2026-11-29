import { Head, Link } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { CategoryForm } from '@/components/categories/CategoryForm';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { CategoryFormProps } from '@/types/categories';

/** Edit page; the shared category form is seeded from the server detail props. */
const CategoriesEdit = Object.assign(
    function CategoriesEditContent(props: CategoryFormProps): ReactElement {
        const { t } = useTranslation();

        return (
            <>
                <Head title={t('categories.edit.title')} />
                <div className="mx-auto max-w-2xl space-y-6">
                    <header>
                        <Link
                            href={route('categories.show', props.category?.id)}
                            className="text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t('categories.actions.backToCategory')}
                        </Link>
                        <h1 className="mt-2 text-2xl font-semibold text-foreground">
                            {t('categories.edit.title')}
                        </h1>
                        <p className="mt-1 text-sm text-muted">
                            {props.category?.name ?? t('categories.edit.missing')}
                        </p>
                    </header>
                    <CategoryForm {...props} />
                </div>
            </>
        );
    },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default CategoriesEdit;
