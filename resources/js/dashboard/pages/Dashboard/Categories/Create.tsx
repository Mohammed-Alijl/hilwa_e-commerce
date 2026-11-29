import { Head } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { CategoryForm } from '@/components/categories/CategoryForm';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { CategoryFormProps } from '@/types/categories';

/** Create page; the shared category form owns every field and the mutation. */
const CategoriesCreate = Object.assign(
    function CategoriesCreateContent(props: CategoryFormProps): ReactElement {
        const { t } = useTranslation();

        return (
            <>
                <Head title={t('categories.create.title')} />
                <div className="mx-auto max-w-2xl space-y-6">
                    <header>
                        <h1 className="text-2xl font-semibold text-foreground">
                            {t('categories.create.title')}
                        </h1>
                        <p className="mt-1 text-sm text-muted">
                            {t('categories.create.description')}
                        </p>
                    </header>
                    <CategoryForm {...props} />
                </div>
            </>
        );
    },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default CategoriesCreate;
