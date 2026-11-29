import { Head, Link, router } from '@inertiajs/react';
import { useState, type ReactElement, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { CategoryTable } from '@/components/categories/CategoryTable';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { usePermissions } from '@/hooks/use-permissions';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { CategorySummary } from '@/types/categories';

type CategoriesIndexProps = {
    categories: CategorySummary[];
};

/** Category catalog list with permission-gated create, edit and delete actions. */
const CategoriesIndex = Object.assign(
    function CategoriesIndexContent({ categories }: CategoriesIndexProps): ReactElement {
        const { t } = useTranslation();
        const { can } = usePermissions();
        const [categoryToDelete, setCategoryToDelete] = useState<CategorySummary | null>(null);
        const canCreate = can('add_category');
        const canEdit = can('edit_category');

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
                            <h1 className="text-2xl font-semibold text-foreground">
                                {t('categories.index.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('categories.index.description')}
                            </p>
                        </div>
                        {canCreate ? (
                            <Button asChild>
                                <Link href={route('categories.create')}>
                                    {t('categories.index.create')}
                                </Link>
                            </Button>
                        ) : null}
                    </header>
                    <Card className="overflow-hidden">
                        <CardContent className="p-0">
                            <CategoryTable
                                categories={categories}
                                canEdit={canEdit}
                                onDelete={can('delete_category') ? setCategoryToDelete : undefined}
                                emptyAction={
                                    canCreate ? (
                                        <Button asChild size="sm">
                                            <Link href={route('categories.create')}>
                                                {t('categories.index.create')}
                                            </Link>
                                        </Button>
                                    ) : undefined
                                }
                            />
                        </CardContent>
                    </Card>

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
