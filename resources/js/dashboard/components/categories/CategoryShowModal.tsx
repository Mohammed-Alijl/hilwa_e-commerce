import { Link } from '@inertiajs/react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { usePermissions } from '@/hooks/use-permissions';
import type { CategorySummary } from '@/types/categories';

export type CategoryShowModalProps = {
    category: CategorySummary | null;
    onClose: () => void;
};

/** Modal view of a category: identity, order, color and translations, no page change. */
export function CategoryShowModal({
    category,
    onClose,
}: CategoryShowModalProps): ReactElement | null {
    const { t } = useTranslation();
    const { can } = usePermissions();

    if (!category) {
        return null;
    }

    return (
        <Dialog
            open={category !== null}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            <DialogContent
                closeLabel={t('common.close')}
                className="max-h-[calc(100vh-3rem)] max-w-3xl overflow-y-auto"
            >
                <DialogHeader>
                    <DialogTitle>{t('categories.show.title')}</DialogTitle>
                    <DialogDescription>#{category.id}</DialogDescription>
                </DialogHeader>

                <div className="mt-4 flex items-center gap-4 border-b border-subtle pb-5">
                    {category.image_url ? (
                        <img
                            src={category.image_url}
                            alt=""
                            className="h-16 w-16 rounded-xl object-cover"
                        />
                    ) : (
                        <span
                            className="block h-16 w-16 rounded-xl"
                            aria-hidden="true"
                            style={{ backgroundColor: category.color_code }}
                        />
                    )}
                    <div className="space-y-2">
                        <p className="text-xl font-semibold text-foreground">{category.name}</p>
                        <Badge tone={category.status ? 'success' : 'neutral'}>
                            {category.status
                                ? t('categories.status.active')
                                : t('categories.status.inactive')}
                        </Badge>
                    </div>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <dl className="space-y-2 text-sm">
                        <div className="flex justify-between gap-3">
                            <dt className="text-muted">{t('categories.show.displayOrder')}</dt>
                            <dd className="tabular-nums">{category.display_order}</dd>
                        </div>
                        <div className="flex justify-between gap-3">
                            <dt className="text-muted">{t('categories.show.colorCode')}</dt>
                            <dd className="tabular-nums">{category.color_code}</dd>
                        </div>
                        <div className="flex justify-between gap-3">
                            <dt className="text-muted">{t('categories.show.parentCategory')}</dt>
                            <dd>
                                {category.parent_category_id !== null
                                    ? String(category.parent_category_id)
                                    : t('categories.show.noParent')}
                            </dd>
                        </div>
                    </dl>

                    <div className="space-y-2 text-sm">
                        <p className="text-xs font-medium text-muted">
                            {t('categories.show.translations')}
                        </p>
                        {Object.entries(category.name_translations).map(([code, name]) => (
                            <div key={code} className="flex justify-between gap-3">
                                <span className="text-muted">{code.toUpperCase()}</span>
                                <dd>{name}</dd>
                            </div>
                        ))}
                    </div>
                </div>

                <DialogFooter>
                    <Button type="button" variant="outline" onClick={onClose}>
                        {t('common.close')}
                    </Button>
                    {can('edit_category') ? (
                        <Button asChild>
                            <Link href={route('categories.edit', category.id)}>
                                {t('categories.show.edit')}
                            </Link>
                        </Button>
                    ) : null}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
