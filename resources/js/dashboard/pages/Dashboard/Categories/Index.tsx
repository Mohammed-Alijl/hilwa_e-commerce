import { Head, Link, router } from '@inertiajs/react';
import { useState, type ReactElement, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { CategoryFilters } from '@/components/categories/CategoryFilters';
import { CategoryShowModal } from '@/components/categories/CategoryShowModal';
import { CategoryTable } from '@/components/categories/CategoryTable';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Pagination } from '@/components/ui/pagination';
import { usePermissions } from '@/hooks/use-permissions';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { CategoriesIndexProps, CategorySummary } from '@/types/categories';

/** Category catalog list with server-owned search, pagination and permission-gated actions. */
const CategoriesIndex = Object.assign(
    function CategoriesIndexContent({
        categories,
        filters,
        parent,
    }: CategoriesIndexProps): ReactElement {
        const { t, i18n } = useTranslation();
        const { can } = usePermissions();
        const number = new Intl.NumberFormat(i18n.language);
        const [categoryToDelete, setCategoryToDelete] = useState<CategorySummary | null>(null);
        const [categoryToShow, setCategoryToShow] = useState<CategorySummary | null>(null);
        const canCreate = can('add_category');
        const canEdit = can('edit_category');
        const createHref = parent
            ? route('categories.child.create', parent.id)
            : route('categories.create');

        function confirmDelete(): void {
            if (!categoryToDelete) {
                return;
            }

            router.delete(route('categories.destroy', categoryToDelete.id), {
                preserveScroll: true,
                onFinish: () => setCategoryToDelete(null),
            });
        }

        return (
            <>
                <Head title={t('categories.index.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            {parent ? (
                                <p className="mb-2 flex items-center gap-1 text-sm text-muted">
                                    <Link
                                        href={route('categories.index')}
                                        className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                        {t('categories.index.title')}
                                    </Link>
                                    <span aria-hidden="true">/</span>
                                    <span aria-current="page">{parent.name}</span>
                                </p>
                            ) : null}
                            <h1 className="text-2xl font-semibold text-foreground">
                                {t('categories.index.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('categories.index.description')}
                            </p>
                        </div>
                        {canCreate ? (
                            <Button asChild>
                                <Link href={createHref}>{t('categories.index.create')}</Link>
                            </Button>
                        ) : null}
                    </header>

                    <CategoryFilters filters={filters} />

                    <Card className="overflow-hidden">
                        {categories.data.length > 0 ? (
                            <div className="border-b border-subtle px-4 py-3 text-sm text-muted sm:px-5">
                                {t('categories.index.results', {
                                    from: number.format(categories.from ?? 0),
                                    to: number.format(categories.to ?? 0),
                                    total: number.format(categories.total),
                                })}
                            </div>
                        ) : null}
                        <CategoryTable
                            categories={categories.data}
                            canEdit={canEdit}
                            onView={setCategoryToShow}
                            onDelete={can('delete_category') ? setCategoryToDelete : undefined}
                            emptyAction={
                                canCreate ? (
                                    <Button asChild size="sm">
                                        <Link href={createHref}>
                                            {t('categories.index.create')}
                                        </Link>
                                    </Button>
                                ) : undefined
                            }
                        />
                        {categories.last_page > 1 ? (
                            <div className="border-t border-subtle p-4 sm:px-5">
                                <Pagination links={categories.links} />
                            </div>
                        ) : null}
                    </Card>

                    <CategoryShowModal
                        category={categoryToShow}
                        onClose={() => setCategoryToShow(null)}
                    />

                    <ConfirmDialog
                        open={categoryToDelete !== null}
                        title={t('categories.index.delete.title')}
                        description={t('categories.index.delete.description', {
                            name: categoryToDelete?.name ?? '',
                        })}
                        confirmLabel={t('categories.actions.delete')}
                        cancelLabel={t('categories.actions.cancel')}
                        destructive
                        onConfirm={confirmDelete}
                        onOpenChange={(open) => {
                            if (!open) {
                                setCategoryToDelete(null);
                            }
                        }}
                    />
                </div>
            </>
        );
    },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default CategoriesIndex;
