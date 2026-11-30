import { Plus, Trash2 } from 'lucide-react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form/FormField';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';

export type DiscountRow = {
    discount_type: 'fixed' | 'percent';
    discount_value: string;
    discount_date: string;
};

export type DiscountEditorProps = {
    rows: DiscountRow[];
    errors: Record<string, string | undefined>;
    onChange: (rows: DiscountRow[]) => void;
};

/** Repeatable discount rows; the server still owns validation of every value. */
export function DiscountEditor({ rows, errors, onChange }: DiscountEditorProps): ReactElement {
    const { t } = useTranslation();

    function update(index: number, changes: Partial<DiscountRow>): void {
        onChange(rows.map((row, position) => (position === index ? { ...row, ...changes } : row)));
    }

    return (
        <div className="space-y-4">
            {rows.map((row, index) => (
                <div
                    key={index}
                    className="grid gap-3 rounded-lg border border-subtle p-4 sm:grid-cols-2 lg:grid-cols-4"
                >
                    <FormField
                        name={`discount_type_${index}`}
                        label={t('products.form.discounts.type')}
                        error={errors[`discount_type.${index}`]}
                        required
                    >
                        <Select
                            id={`discount_type_${index}`}
                            value={row.discount_type}
                            options={[
                                { value: 'fixed', label: t('products.form.discounts.fixed') },
                                { value: 'percent', label: t('products.form.discounts.percent') },
                            ]}
                            placeholder={t('products.form.discounts.type')}
                            onValueChange={(value) =>
                                update(index, {
                                    discount_type: value === 'percent' ? 'percent' : 'fixed',
                                })
                            }
                        />
                    </FormField>
                    <FormField
                        name={`discount_value_${index}`}
                        label={t('products.form.discounts.value')}
                        error={errors[`discount_value.${index}`]}
                        required
                    >
                        <Input
                            id={`discount_value_${index}`}
                            inputMode="decimal"
                            value={row.discount_value}
                            aria-invalid={Boolean(errors[`discount_value.${index}`])}
                            aria-describedby={`discount_value_${index}-error`}
                            onChange={(event) =>
                                update(index, { discount_value: event.currentTarget.value })
                            }
                        />
                    </FormField>
                    <div className="sm:col-span-2">
                        <FormField
                            name={`discount_date_${index}`}
                            label={t('products.form.discounts.date')}
                            description={t('products.form.dateRangeHint')}
                            error={errors[`discount_date.${index}`]}
                            required
                        >
                            <Input
                                id={`discount_date_${index}`}
                                value={row.discount_date}
                                placeholder={t('products.form.dateRangePlaceholder')}
                                aria-invalid={Boolean(errors[`discount_date.${index}`])}
                                aria-describedby={`discount_date_${index}-error discount_date_${index}-description`}
                                onChange={(event) =>
                                    update(index, { discount_date: event.currentTarget.value })
                                }
                            />
                        </FormField>
                    </div>
                    <div className="flex items-end sm:col-span-2 lg:col-span-4">
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                                onChange(rows.filter((_, position) => position !== index))
                            }
                        >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                            {t('products.form.remove')}
                        </Button>
                    </div>
                </div>
            ))}

            <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                    onChange([
                        ...rows,
                        { discount_type: 'fixed', discount_value: '', discount_date: '' },
                    ])
                }
            >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {t('products.form.discounts.add')}
            </Button>
        </div>
    );
}
