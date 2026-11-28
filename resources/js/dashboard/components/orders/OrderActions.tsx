import { Link, useForm } from '@inertiajs/react';
import { useState, type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { FieldError } from '@/components/ui/field-error';
import { Select } from '@/components/ui/select';
import { usePermissions } from '@/hooks/use-permissions';
import type { OrderDetail, OrderPerson, OrderStatus } from '@/types/models';

/** Permission-gated assignment and lifecycle actions backed by OrderService. */
export function OrderActions({
    order,
    drivers,
    availableStatuses,
}: {
    order: OrderDetail;
    drivers: OrderPerson[];
    availableStatuses: OrderStatus[];
}): ReactElement {
    const { t } = useTranslation();
    const { can } = usePermissions();
    const [cancelOpen, setCancelOpen] = useState(false);
    const statusForm = useForm<{ status: OrderStatus }>({
        status: availableStatuses[0] ?? order.status,
    });
    const driverForm = useForm<{ driver_id: number | null }>({ driver_id: order.driver_id });
    const cancelForm = useForm<Record<string, never>>({});
    const editableStatuses: OrderStatus[] = ['pending', 'confirmed', 'assigned'];
    const canEdit = can('edit_order');
    const canAssign = canEdit && editableStatuses.includes(order.status);
    const statusOptions = availableStatuses
        .filter((status) => status !== 'cancelled')
        .map((status) => ({ value: status, label: t(`orders.status.${status}`) }));
    const driverOptions = [
        ...(order.status === 'assigned'
            ? []
            : [{ value: 'none', label: t('orders.show.noDriver') }]),
        ...drivers.map((driver) => ({ value: String(driver.id), label: driver.name })),
    ];

    function submitStatus(): void {
        statusForm.post(route('orders.status.update', order.id));
    }

    function submitDriver(): void {
        driverForm.put(route('orders.driver.update', order.id));
    }

    function submitCancel(): void {
        cancelForm.post(route('orders.cancel', order.id), {
            onSuccess: () => setCancelOpen(false),
        });
    }

    return (
        <>
            <div className="flex flex-wrap items-end gap-3 rounded-xl border border-subtle bg-surface p-4">
                {canEdit && editableStatuses.includes(order.status) ? (
                    <Button asChild variant="outline">
                        <Link href={route('orders.edit', order.id)}>{t('orders.show.edit')}</Link>
                    </Button>
                ) : null}
                {statusOptions.length > 0 && canEdit ? (
                    <div className="flex min-w-56 items-end gap-2">
                        <div className="min-w-0 flex-1 space-y-1.5">
                            <label
                                htmlFor="order-next-status"
                                className="text-sm font-medium text-foreground"
                            >
                                {t('orders.show.nextStatus')}
                            </label>
                            <Select
                                id="order-next-status"
                                aria-label={t('orders.show.nextStatus')}
                                value={statusForm.data.status}
                                options={statusOptions}
                                placeholder={t('orders.show.nextStatus')}
                                onValueChange={(value) => {
                                    const selected = availableStatuses.find(
                                        (status) => status === value,
                                    );
                                    if (selected) statusForm.setData('status', selected);
                                }}
                            />
                        </div>
                        <Button
                            type="button"
                            disabled={statusForm.processing}
                            onClick={submitStatus}
                        >
                            {t('orders.show.updateStatus')}
                        </Button>
                    </div>
                ) : null}
                {canAssign ? (
                    <div className="flex min-w-56 items-end gap-2">
                        <div className="min-w-0 flex-1 space-y-1.5">
                            <label
                                htmlFor="order-assign-driver"
                                className="text-sm font-medium text-foreground"
                            >
                                {t('orders.show.assignDriver')}
                            </label>
                            <Select
                                id="order-assign-driver"
                                aria-label={t('orders.show.assignDriver')}
                                value={
                                    driverForm.data.driver_id === null
                                        ? 'none'
                                        : String(driverForm.data.driver_id)
                                }
                                options={driverOptions}
                                placeholder={t('orders.show.noDriver')}
                                onValueChange={(value) =>
                                    driverForm.setData(
                                        'driver_id',
                                        value === 'none' ? null : Number(value),
                                    )
                                }
                            />
                        </div>
                        <Button
                            type="button"
                            variant="outline"
                            disabled={
                                driverForm.processing ||
                                driverForm.data.driver_id === order.driver_id
                            }
                            onClick={submitDriver}
                        >
                            {t('orders.show.saveDriver')}
                        </Button>
                    </div>
                ) : null}
                {availableStatuses.includes('cancelled') && canEdit ? (
                    <Button type="button" variant="danger" onClick={() => setCancelOpen(true)}>
                        {t('orders.show.cancelOrder')}
                    </Button>
                ) : null}
                {statusForm.errors.status || driverForm.errors.driver_id ? (
                    <FieldError className="basis-full">
                        {statusForm.errors.status ?? driverForm.errors.driver_id}
                    </FieldError>
                ) : null}
            </div>
            <ConfirmDialog
                open={cancelOpen}
                title={t('orders.show.cancelTitle')}
                description={t('orders.show.cancelDescription')}
                confirmLabel={t('orders.show.confirmCancel')}
                cancelLabel={t('common.cancel')}
                destructive
                error={cancelForm.errors.status}
                onConfirm={submitCancel}
                onOpenChange={setCancelOpen}
            />
        </>
    );
}
