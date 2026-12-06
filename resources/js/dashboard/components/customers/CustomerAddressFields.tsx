import { MapPin, Trash2 } from 'lucide-react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField } from '@/components/ui/form/FormField';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import type { CustomerAddressType } from '@/types/customers';

/** Editable address row; display fields are filled by the location lookup. */
export type CustomerAddressRow = {
    /** Existing address id, or 0 for a row that has not been saved yet. */
    id: number;
    latitude: string;
    longitude: string;
    state: string;
    city: string;
    district: string;
    street: string;
    addressOne: string;
    addressTwo: string;
    postalCode: string;
    isDefault: boolean;
    addressType: number;
    useFor: string;
    status: boolean;
};

export type CustomerAddressFieldsProps = {
    index: number;
    row: CustomerAddressRow;
    country: string;
    addressTypes: CustomerAddressType[];
    useForTypes: string[];
    lookingUp: boolean;
    lookupError?: string;
    onChange: (index: number, patch: Partial<CustomerAddressRow>) => void;
    onLookup: (index: number) => void;
    onRemove: (index: number) => void;
};

/** One customer address card: coordinates, geocoded display fields and address flags. */
export function CustomerAddressFields({
    index,
    row,
    country,
    addressTypes,
    useForTypes,
    lookingUp,
    lookupError,
    onChange,
    onLookup,
    onRemove,
}: CustomerAddressFieldsProps): ReactElement {
    const { t } = useTranslation();
    const prefix = `customer-address-${index}`;

    return (
        <Card>
            <CardHeader className="flex-row items-start justify-between gap-3">
                <div className="space-y-1">
                    <CardTitle>{t('customers.form.address.title', { index: index + 1 })}</CardTitle>
                    <CardDescription>{t('customers.form.address.description')}</CardDescription>
                </div>
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="text-muted hover:text-destructive"
                    aria-label={t('customers.form.address.remove', { index: index + 1 })}
                    onClick={() => onRemove(index)}
                >
                    <Trash2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </Button>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-3">
                    <FormField
                        name={`${prefix}-latitude`}
                        label={t('customers.form.address.latitude')}
                        required
                    >
                        <Input
                            id={`${prefix}-latitude`}
                            value={row.latitude}
                            inputMode="decimal"
                            autoComplete="off"
                            required
                            onChange={(event) =>
                                onChange(index, { latitude: event.currentTarget.value })
                            }
                        />
                    </FormField>
                    <FormField
                        name={`${prefix}-longitude`}
                        label={t('customers.form.address.longitude')}
                        required
                    >
                        <Input
                            id={`${prefix}-longitude`}
                            value={row.longitude}
                            inputMode="decimal"
                            autoComplete="off"
                            required
                            onChange={(event) =>
                                onChange(index, { longitude: event.currentTarget.value })
                            }
                        />
                    </FormField>
                    <div className="flex flex-col justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={
                                lookingUp ||
                                row.latitude.trim() === '' ||
                                row.longitude.trim() === ''
                            }
                            onClick={() => onLookup(index)}
                        >
                            <MapPin className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                            {lookingUp
                                ? t('customers.form.address.lookingUp')
                                : t('customers.form.address.lookUp')}
                        </Button>
                        <p className="text-xs text-muted">
                            {t('customers.form.address.lookupHint')}
                        </p>
                    </div>
                </div>

                {lookupError ? (
                    <p role="alert" className="text-sm text-danger">
                        {lookupError}
                    </p>
                ) : null}

                <div className="grid gap-4 sm:grid-cols-3">
                    <FormField
                        name={`${prefix}-country`}
                        label={t('customers.form.address.country')}
                    >
                        <Input
                            id={`${prefix}-country`}
                            value={country}
                            readOnly
                            className="bg-surface-muted"
                        />
                    </FormField>
                    <FormField name={`${prefix}-state`} label={t('customers.form.address.state')}>
                        <Input
                            id={`${prefix}-state`}
                            value={row.state}
                            readOnly
                            className="bg-surface-muted"
                        />
                    </FormField>
                    <FormField name={`${prefix}-city`} label={t('customers.form.address.city')}>
                        <Input
                            id={`${prefix}-city`}
                            value={row.city}
                            readOnly
                            className="bg-surface-muted"
                        />
                    </FormField>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <FormField
                        name={`${prefix}-district`}
                        label={t('customers.form.address.district')}
                    >
                        <Input
                            id={`${prefix}-district`}
                            value={row.district}
                            readOnly
                            className="bg-surface-muted"
                        />
                    </FormField>
                    <FormField name={`${prefix}-street`} label={t('customers.form.address.street')}>
                        <Input
                            id={`${prefix}-street`}
                            value={row.street}
                            readOnly
                            className="bg-surface-muted"
                        />
                    </FormField>
                    <FormField
                        name={`${prefix}-address-one`}
                        label={t('customers.form.address.addressOne')}
                    >
                        <Input
                            id={`${prefix}-address-one`}
                            value={row.addressOne}
                            readOnly
                            className="bg-surface-muted"
                        />
                    </FormField>
                    <FormField
                        name={`${prefix}-address-two`}
                        label={t('customers.form.address.addressTwo')}
                    >
                        <Input
                            id={`${prefix}-address-two`}
                            value={row.addressTwo}
                            autoComplete="off"
                            onChange={(event) =>
                                onChange(index, { addressTwo: event.currentTarget.value })
                            }
                        />
                    </FormField>
                    <FormField
                        name={`${prefix}-postal-code`}
                        label={t('customers.form.address.postalCode')}
                    >
                        <Input
                            id={`${prefix}-postal-code`}
                            value={row.postalCode}
                            readOnly
                            className="bg-surface-muted"
                        />
                    </FormField>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <FormField
                        name={`${prefix}-address-type`}
                        label={t('customers.form.address.addressType')}
                        required
                    >
                        <Select
                            id={`${prefix}-address-type`}
                            value={String(row.addressType)}
                            options={addressTypes.map((type) => ({
                                value: String(type.id),
                                label: t(`customers.address.types.${type.name.toLowerCase()}`, {
                                    defaultValue: type.name,
                                }),
                            }))}
                            placeholder={t('customers.form.address.choose')}
                            onValueChange={(value) =>
                                onChange(index, { addressType: Number(value) })
                            }
                        />
                    </FormField>
                    <FormField
                        name={`${prefix}-use-for`}
                        label={t('customers.form.address.useFor')}
                        required
                    >
                        <Select
                            id={`${prefix}-use-for`}
                            value={row.useFor}
                            options={useForTypes.map((type) => ({
                                value: type,
                                label: t(`customers.address.useFor.${type}`, {
                                    defaultValue: type,
                                }),
                            }))}
                            placeholder={t('customers.form.address.choose')}
                            onValueChange={(value) => onChange(index, { useFor: value })}
                        />
                    </FormField>
                    <FormField
                        name={`${prefix}-default`}
                        label={t('customers.form.address.isDefault')}
                    >
                        <div className="flex h-10 items-center">
                            <Switch
                                id={`${prefix}-default`}
                                checked={row.isDefault}
                                onCheckedChange={(checked) =>
                                    onChange(index, { isDefault: checked })
                                }
                            />
                        </div>
                    </FormField>
                    <FormField name={`${prefix}-status`} label={t('customers.form.address.status')}>
                        <div className="flex h-10 items-center">
                            <Switch
                                id={`${prefix}-status`}
                                checked={row.status}
                                onCheckedChange={(checked) => onChange(index, { status: checked })}
                            />
                        </div>
                    </FormField>
                </div>
            </CardContent>
        </Card>
    );
}
